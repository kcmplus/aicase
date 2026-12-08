from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import patch

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APIRequestFactory, force_authenticate

from .cloudflare_analytics import storefront_traffic


@override_settings(CLOUDFLARE_ACCOUNT_ID="account", CLOUDFLARE_WEB_ANALYTICS_SITE_TAG="site",
                   CLOUDFLARE_ANALYTICS_TOKEN="test-only")
class TrafficTests(SimpleTestCase):
    def setUp(self):
        for period in ("24h", "7d", "30d"):
            key = f"cf-storefront-traffic:v2:account:site:{period}"
            cache.delete(key)
            self.addCleanup(cache.delete, key)

    def get(self, superuser=True, period=None):
        request = APIRequestFactory().get("/api/v1/admin/dashboard/traffic/", {"period": period} if period else {})
        force_authenticate(request, user=SimpleNamespace(is_staff=True, is_superuser=superuser))
        return storefront_traffic(request)

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_report_filters_before_aggregation_and_caches_counts(self, post):
        rows = [{"count": 12, "sum": {"visits": 4}}]
        post.return_value.json.return_value = {"data": {"viewer": {"accounts": [
            {"totals": rows, "trend": [], "sources": [], "devices": [], "countries": []}]}}}
        data = self.get().data
        self.assertEqual((data["page_views"], data["visits"]), (12, 4))
        self.assertEqual(self.get().data, data)
        post.assert_called_once()
        filters = post.call_args.kwargs["json"]["variables"]["filter"]
        self.assertEqual(filters["requestPath_neq"], "/admin")
        self.assertEqual(filters["requestPath_notlike"], "/admin/%")
        self.assertEqual((filters["requestHost"], filters["siteTag"]), ("popomoshop.com", "site"))

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_cloudflare_error_is_distinct_from_zero_traffic(self, post):
        post.return_value.json.return_value = {"errors": [{"message": "invalid token"}]}
        self.assertEqual(self.get().status_code, 502)
        post.return_value.json.return_value = {"data": {"viewer": {"accounts": [
            {"totals": [], "trend": [], "sources": [], "devices": [], "countries": []}]}}}
        data = self.get().data
        self.assertEqual((data["page_views"], data["visits"]), (0, 0))

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_access_and_unconfigured(self, post):
        self.assertEqual(self.get(superuser=False).status_code, 403)
        with self.settings(CLOUDFLARE_ANALYTICS_TOKEN=""):
            self.assertEqual(self.get().data, {"configured": False})
        post.assert_not_called()

    @patch("management_api.cloudflare_analytics.timezone.now")
    @patch("management_api.cloudflare_analytics.requests.post")
    def test_ranges_and_breakdowns(self, post, now):
        end = datetime(2026, 12, 7, 8, 30, tzinfo=timezone.utc)
        now.return_value = end
        for period, days in (("24h", 1), ("7d", 7), ("30d", 30)):
            hourly = period == "24h"
            end_bucket = "2026-12-07T08:00:00Z" if hourly else "2026-12-07"
            result = {
                "totals": [{"count": 9, "sum": {"visits": 2}}],
                "trend": [{"dimensions": {"bucket": end_bucket}, "count": 9, "sum": {"visits": 2}}],
                "sources": [{"dimensions": {"label": ""}, "sum": {"visits": 2}}],
                "countries": [{"dimensions": {"label": "US"}, "count": 9}],
                "devices": [{"dimensions": {"label": "mobile"}, "count": 9}],
            }
            post.return_value.json.return_value = {"data": {"viewer": {"accounts": [result]}}}
            data = self.get(period=period).data
            self.assertEqual(data["period"], period)
            self.assertEqual(len(data["trend"]), 25 if hourly else days + 1)
            self.assertEqual(data["trend"][-1]["page_views"], 9)
            self.assertEqual(sum(p["visits"] for p in data["trend"]), 2)
            self.assertEqual(data["sources"], [{"label": "", "value": 2}])
            self.assertEqual(data["devices"], [{"label": "mobile", "value": 9}])
            self.assertEqual(data["countries"], [{"label": "US", "value": 9}])
            body = post.call_args.kwargs["json"]
            self.assertEqual(body["variables"]["filter"]["datetime_geq"], (end - timedelta(days=days)).isoformat())
            self.assertIn("bucket: " + ("datetimeHour" if hourly else "date"), body["query"])
            self.assertEqual(body["query"].count("filter: $filter"), 5)
        self.assertEqual(post.call_count, 3)
        self.assertEqual(self.get(period="90d").status_code, 400)
        self.assertEqual(post.call_count, 3)

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_partial_result_does_not_replace_missing_ranking_with_zero(self, post):
        post.return_value.json.return_value = {"data": {"viewer": {"accounts": [
            {"totals": [], "trend": [], "countries": [], "devices": []}]}}}
        self.assertEqual(self.get(period="7d").status_code, 502)
