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
        cache.delete("cf-storefront-traffic:v1:account:site")
        self.addCleanup(cache.delete, "cf-storefront-traffic:v1:account:site")

    def get(self, superuser=True):
        request = APIRequestFactory().get("/api/v1/admin/dashboard/traffic/")
        force_authenticate(request, user=SimpleNamespace(is_staff=True, is_superuser=superuser))
        return storefront_traffic(request)

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_report_filters_before_aggregation_and_caches_counts(self, post):
        rows = [{"count": 12, "sum": {"visits": 4}}]
        post.return_value.json.return_value = {"data": {"viewer": {"accounts": [
            {"rumPageloadEventsAdaptiveGroups": rows}]}}}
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
            {"rumPageloadEventsAdaptiveGroups": []}]}}}
        data = self.get().data
        self.assertEqual((data["page_views"], data["visits"]), (0, 0))

    @patch("management_api.cloudflare_analytics.requests.post")
    def test_access_and_unconfigured(self, post):
        self.assertEqual(self.get(superuser=False).status_code, 403)
        with self.settings(CLOUDFLARE_ANALYTICS_TOKEN=""):
            self.assertEqual(self.get().data, {"configured": False})
        post.assert_not_called()
