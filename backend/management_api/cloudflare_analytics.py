from datetime import datetime, timedelta, timezone as dt_timezone

import requests
from django.conf import settings
from django.core.cache import cache
from django.utils import timezone
from django.views.decorators.cache import never_cache
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response


PERIOD_DAYS = {"24h": 1, "7d": 7, "30d": 30}
REPORT_QUERY = """
query StorefrontTraffic($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: {accountTag: $account}) {
      totals: rumPageloadEventsAdaptiveGroups(limit: 1, filter: $filter) { count sum { visits } }
      trend: rumPageloadEventsAdaptiveGroups(limit: 32, filter: $filter) {
        dimensions { bucket: BUCKET_FIELD }
        count sum { visits }
      }
      sources: rumPageloadEventsAdaptiveGroups(limit: 5, filter: $filter, orderBy: [sum_visits_DESC]) {
        dimensions { label: refererHost } sum { visits }
      }
      countries: rumPageloadEventsAdaptiveGroups(limit: 5, filter: $filter, orderBy: [count_DESC]) {
        dimensions { label: countryName } count
      }
      devices: rumPageloadEventsAdaptiveGroups(limit: 5, filter: $filter, orderBy: [count_DESC]) {
        dimensions { label: deviceType } count
      }
    }
  }
}
"""


def count(value):
    if type(value) is not int or value < 0:
        raise ValueError("Invalid traffic count")
    return value


def traffic_counts(row):
    return {"page_views": count(row["count"]), "visits": count(row["sum"]["visits"])}


def ranking(rows, metric):
    if not isinstance(rows, list):
        raise ValueError("Invalid breakdown")
    result = []
    for row in rows:
        label = row["dimensions"]["label"]
        if not isinstance(label, str):
            raise ValueError("Invalid dimension")
        value = count(row["sum"]["visits"] if metric == "visits" else row["count"])
        if value:
            result.append({"label": label, "value": value})
    return result


def trend_series(rows, start, end, hourly):
    if not isinstance(rows, list):
        raise ValueError("Invalid trend")
    # Preserve the rolling window, including both partially covered UTC buckets.
    cursor = start.replace(minute=0, second=0, microsecond=0)
    if not hourly:
        cursor = cursor.replace(hour=0)
    step = timedelta(hours=1) if hourly else timedelta(days=1)
    points = {}
    while cursor < end:
        points[cursor] = {"start": cursor.isoformat(), "page_views": 0, "visits": 0}
        cursor += step
    for row in rows:
        timestamp = datetime.fromisoformat(row["dimensions"]["bucket"].replace("Z", "+00:00"))
        if timestamp.tzinfo is None:
            timestamp = timestamp.replace(tzinfo=dt_timezone.utc)
        points[timestamp].update(traffic_counts(row))
    return list(points.values())


@never_cache
@api_view(["GET"])
@permission_classes([IsAdminUser])
def storefront_traffic(request):
    if not request.user.is_superuser:
        return Response(status=403)
    period = request.query_params.get("period", "24h")
    if period not in PERIOD_DAYS:
        return Response({"detail": "请选择最近 24 小时、7 天或 30 天。"}, status=400)
    account = settings.CLOUDFLARE_ACCOUNT_ID
    site = settings.CLOUDFLARE_WEB_ANALYTICS_SITE_TAG
    token = settings.CLOUDFLARE_ANALYTICS_TOKEN
    if not all((account, site, token)):
        return Response({"configured": False})

    key = f"cf-storefront-traffic:v2:{account}:{site}:{period}"
    report = cache.get(key)
    if report is not None:
        return Response(report)
    end = timezone.now().replace(microsecond=0)
    start = end - timedelta(days=PERIOD_DAYS[period])
    hourly = period == "24h"
    filters = {
        "siteTag": site, "requestHost": "popomoshop.com",
        "requestPath_neq": "/admin", "requestPath_notlike": "/admin/%",
        "datetime_geq": start.isoformat(), "datetime_lt": end.isoformat(),
    }
    query = REPORT_QUERY.replace("BUCKET_FIELD", "datetimeHour" if hourly else "date")
    try:
        response = requests.post(
            "https://api.cloudflare.com/client/v4/graphql",
            headers={"Authorization": f"Bearer {token}"},
            json={"query": query, "variables": {"account": account, "filter": filters}},
            timeout=(3, 10), allow_redirects=False,
        )
        response.raise_for_status()
        payload = response.json()
        if payload.get("errors"):
            raise ValueError("Cloudflare query failed")
        data, = payload["data"]["viewer"]["accounts"]
        totals = data["totals"]
        if not isinstance(totals, list) or len(totals) > 1:
            raise ValueError("Invalid totals")
        report = {
            "configured": True, "period": period, "from": start.isoformat(), "as_of": end.isoformat(),
            **(traffic_counts(totals[0]) if totals else {"page_views": 0, "visits": 0}),
            "trend": trend_series(data["trend"], start, end, hourly),
            "sources": ranking(data["sources"], "visits"),
            "countries": ranking(data["countries"], "page_views"),
            "devices": ranking(data["devices"], "page_views"),
        }
    except (requests.RequestException, ValueError, KeyError, TypeError, AttributeError):
        return Response({"detail": "Cloudflare 无法返回该时段的完整报表，请重试或选择较短时段，并核对令牌权限。"}, status=502)
    cache.set(key, report, 300)
    return Response(report)
