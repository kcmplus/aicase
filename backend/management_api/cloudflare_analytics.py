from datetime import timedelta

import requests
from django.conf import settings
from django.core.cache import cache
from django.utils import timezone
from django.views.decorators.cache import never_cache
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response


REPORT_QUERY = """
query StorefrontTraffic($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: {accountTag: $account}) {
      rumPageloadEventsAdaptiveGroups(limit: 1, filter: $filter) {
        count
        sum { visits }
      }
    }
  }
}
"""


@never_cache
@api_view(["GET"])
@permission_classes([IsAdminUser])
def storefront_traffic(request):
    if not request.user.is_superuser:
        return Response(status=403)
    account = settings.CLOUDFLARE_ACCOUNT_ID
    site = settings.CLOUDFLARE_WEB_ANALYTICS_SITE_TAG
    token = settings.CLOUDFLARE_ANALYTICS_TOKEN
    if not all((account, site, token)):
        return Response({"configured": False})

    key = f"cf-storefront-traffic:v1:{account}:{site}"
    report = cache.get(key)
    if report is not None:
        return Response(report)
    end = timezone.now().replace(microsecond=0)
    filters = {
        "siteTag": site, "requestHost": "popomoshop.com",
        "requestPath_neq": "/admin", "requestPath_notlike": "/admin/%",
        "datetime_geq": (end - timedelta(hours=24)).isoformat(), "datetime_lt": end.isoformat(),
    }
    try:
        response = requests.post(
            "https://api.cloudflare.com/client/v4/graphql",
            headers={"Authorization": f"Bearer {token}"},
            json={"query": REPORT_QUERY, "variables": {"account": account, "filter": filters}},
            timeout=(3, 6), allow_redirects=False,
        )
        response.raise_for_status()
        payload = response.json()
        if payload.get("errors"):
            raise ValueError("Cloudflare query failed")
        account_data, = payload["data"]["viewer"]["accounts"]
        groups = account_data["rumPageloadEventsAdaptiveGroups"]
        if not isinstance(groups, list) or len(groups) > 1:
            raise ValueError("Unexpected aggregation")
        views = groups[0]["count"] if groups else 0
        visits = groups[0]["sum"]["visits"] if groups else 0
        if any(type(value) is not int or value < 0 for value in (views, visits)):
            raise ValueError("Invalid traffic count")
    except (requests.RequestException, ValueError, KeyError, TypeError, AttributeError):
        return Response({"detail": "Cloudflare 流量读取失败，请检查账号、站点与令牌权限后重试。"}, status=502)
    report = {"configured": True, "page_views": views, "visits": visits, "as_of": end.isoformat()}
    cache.set(key, report, 300)
    return Response(report)
