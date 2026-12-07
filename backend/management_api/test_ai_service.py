from io import BytesIO
import json
import urllib.error
from unittest.mock import patch, MagicMock

from cryptography.fernet import Fernet
from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .ai_service import API_BASE, NoRedirect, check_openai_connection, decrypt_api_key
from .models import AIServiceConfig, AuditLog
from .ai_service import check_ai778_connection, provider_profile, PROVIDERS

FAKE_KEY = "sk-test-nonfunctional-" + "a" * 36
PATH = "/api/v1/admin/ai-service/"
MASTER = Fernet.generate_key().decode()


@override_settings(AI_CONFIG_ENCRYPTION_KEY=MASTER)
class AIServiceTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.root = User.objects.create_superuser("ai-config-root")
        cls.staff = User.objects.create_user("ai-config-staff", is_staff=True)

    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.client.force_login(self.root)

    def save_key(self):
        return self.client.patch(PATH, {"revision": 0, "api_key": FAKE_KEY}, format="json")

    @patch('management_api.ai_service.check_ai778_connection')
    def test_dashboard_follows_active_provider_key_and_last_check(self, check):
        url = '/api/v1/admin/dashboard/'

        def expect(state, connected, provider):
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data['ai']['state'], state)
            self.assertEqual(response.data['ai']['provider_label'], provider)
            self.assertEqual(response.data['ai_connected'], connected)
            self.assertNotIn(FAKE_KEY, response.content.decode())
            return response.data['ai']['last_check_at']

        expect('unconfigured', False, 'OpenAI')
        self.save_key()
        expect('untested', True, 'OpenAI')
        self.client.patch(PATH, {'revision': 1, 'provider': 'ai778'}, format='json')
        expect('unconfigured', False, '七七八 AI')
        self.client.patch(PATH, {'revision': 2, 'api_key': FAKE_KEY}, format='json')
        for ok, state in [(True, 'ok'), (False, 'error')]:
            check.return_value = (ok, 'checked')
            self.client.post(PATH+'check/', {'revision': 3})
            self.assertIsNotNone(expect(state, ok, '七七八 AI'))
        with self.settings(AI_CONFIG_ENCRYPTION_KEY=Fernet.generate_key().decode()):
            expect('unreadable', False, '七七八 AI')
        self.assertEqual(check.call_count, 2)

    def test_provider_switch_preserves_encrypted_keys_and_models_separately(self):
        self.save_key()
        relay_key = 'test-relay-key-canary-5678'
        response = self.client.patch(PATH, {"revision": 1, "provider": "ai778", "api_key": relay_key,
                                           "model_name": "tt-image-2-token"}, format="json")
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data['base_url'], 'https://api.lk888.ai/v1')
        config = AIServiceConfig.objects.get()
        self.assertEqual(decrypt_api_key(config), relay_key)
        self.assertEqual(decrypt_api_key(provider_profile(config, 'openai')), FAKE_KEY)
        for response in (response, self.client.get(PATH), self.client.get('/api/v1/catalog/')):
            self.assertNotIn(relay_key, response.content.decode())
            self.assertNotIn(FAKE_KEY, response.content.decode())
            self.assertNotIn('provider_profiles', response.content.decode())
            self.assertNotIn(config.api_key_ciphertext, response.content.decode())
        self.assertNotIn(relay_key, str(list(AuditLog.objects.values())))
        self.assertNotIn(relay_key, json.dumps(config.provider_profiles))
        response = self.client.patch(PATH, {"revision": 2, "provider": "openai"}, format="json")
        self.assertEqual(response.data['model_name'], 'gpt-image-2')
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), FAKE_KEY)
        response = self.client.patch(PATH, {"revision": 3, "provider": "ai778", "api_key": ""}, format="json")
        self.assertEqual(response.data['model_name'], 'tt-image-2-token')
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), relay_key)
        response = self.client.patch(PATH, {"revision": 4, "clear_api_key": True}, format="json")
        self.assertFalse(response.data['has_api_key'])
        response = self.client.patch(PATH, {"revision": 5, "provider": "openai"}, format="json")
        self.assertTrue(response.data['has_api_key'])
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), FAKE_KEY)
        self.client.patch(PATH, {"revision": 6, "provider": "ai778"}, format="json")
        self.assertFalse(AIServiceConfig.objects.get().api_key_ciphertext)

    def test_switching_to_unconfigured_provider_never_reuses_openai_key(self):
        self.save_key()
        AIServiceConfig.objects.update(last_check_status='ok')
        result = self.client.patch(PATH, {"revision": 1, "provider": "ai778"}, format="json")
        self.assertEqual(result.status_code, 200)
        self.assertFalse(result.data['has_api_key'])
        self.assertFalse(result.data['generation_connected'])
        self.assertEqual(result.data['last_check_status'], 'untested')
        self.assertEqual(result.data['model_name'], 'tt-image-2')
        with patch('management_api.ai_service.urllib.request.build_opener') as build:
            self.assertEqual(self.client.post(PATH+'check/', {'revision': 2}).status_code, 400)
            build.assert_not_called()

    def test_provider_models_and_urls_cannot_be_mixed_or_overridden(self):
        self.save_key()
        for body in ({'provider': 'unknown'}, {'provider': 'ai778', 'model_name': 'gpt-image-1-mini'},
                     {'model_name': 'tt-image-2'}, {'provider_profiles': {}}, {'base_url': 'https://example.com'}):
            response = self.client.patch(PATH, {'revision': 1, **body}, format='json')
            self.assertEqual(response.status_code, 400, body)
        self.assertEqual(AIServiceConfig.objects.get().provider, 'openai')
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), FAKE_KEY)

    @patch('management_api.ai_service.check_ai778_connection', return_value=(True, 'ok'))
    @patch('management_api.ai_service.check_openai_connection')
    def test_relay_check_uses_only_its_saved_credentials(self, openai, relay):
        self.save_key()
        self.client.patch(PATH, {'revision': 1, 'provider': 'ai778', 'api_key': 'relay-only-key'}, format='json')
        result = self.client.post(PATH+'check/', {'revision': 2})
        self.assertEqual(result.data['last_check_status'], 'ok')
        relay.assert_called_once_with('relay-only-key', 'tt-image-2')
        openai.assert_not_called()

    @patch('management_api.ai_service.urllib.request.build_opener')
    def test_relay_check_reads_models_without_generating_or_redirecting(self, build):
        response = build.return_value.open.return_value.__enter__.return_value
        for model in ('tt-image-2', 'gpt-image-2'):
            response.read.return_value = json.dumps({'data': [{'id': model}]}).encode()
            self.assertTrue(check_ai778_connection('relay-only-key', 'tt-image-2')[0])
        request = build.return_value.open.call_args.args[0]
        self.assertEqual(request.full_url, PROVIDERS['ai778']['base_url']+'/models')
        self.assertEqual(request.get_method(), 'GET')
        self.assertIsNone(request.data)
        self.assertEqual(request.get_header('Authorization'), 'Bearer relay-only-key')
        self.assertIsInstance(build.call_args.args[0], NoRedirect)
        for body in ({'data': []}, {'data': {}}, [], {'error': 'private-canary'}, {'data': [{'id': 'other'}]}):
            response.read.return_value = json.dumps(body).encode()
            ok, message = check_ai778_connection('relay-only-key', 'tt-image-2')
            self.assertFalse(ok)
            self.assertNotIn('private-canary', message)
        for status in (401, 403, 429, 500, 302):
            build.return_value.open.side_effect = urllib.error.HTTPError('https://api.lk888.ai/v1/models', status,
                'private-canary', {}, BytesIO(b'private-canary'))
            ok, message = check_ai778_connection('relay-only-key', 'tt-image-2')
            self.assertFalse(ok)
            self.assertNotIn('private-canary', message)

    def test_superuser_only_including_reads_and_checks(self):
        for user in (None, self.staff):
            self.client.logout()
            if user:
                self.client.force_login(user)
            self.assertEqual(self.client.get(PATH).status_code, 403)
            self.assertEqual(self.client.patch(PATH, {"revision": 0, "api_key": FAKE_KEY}).status_code, 403)
            self.assertEqual(self.client.post(PATH+"check/", {"revision": 0}).status_code, 403)
        self.assertEqual(AIServiceConfig.objects.count(), 0)

    def test_initial_read_is_non_mutating_and_uncached(self):
        result = self.client.get(PATH)
        self.assertEqual(result.status_code, 200)
        self.assertFalse(result.json()["has_api_key"])
        self.assertFalse(result.json()["generation_connected"])
        self.assertTrue(result.json()["encryption_ready"])
        self.assertIn("no-store", result["Cache-Control"])
        self.assertEqual(AIServiceConfig.objects.count(), 0)

    def test_encrypted_persistence_and_no_secret_in_responses_or_audit(self):
        result = self.save_key()
        self.assertEqual(result.status_code, 200, result.data)
        config = AIServiceConfig.objects.get(pk=1)
        self.assertNotIn(FAKE_KEY, config.api_key_ciphertext)
        self.assertEqual(decrypt_api_key(config), FAKE_KEY)
        for result in (result, self.client.get(PATH), self.client.get("/api/v1/catalog/")):
            self.assertNotIn(FAKE_KEY, result.content.decode())
            self.assertNotIn(config.api_key_ciphertext, result.content.decode())
            self.assertNotIn("api_key_ciphertext", result.content.decode())
        self.assertEqual(self.client.get(PATH).json()["masked_api_key"], "••••aaaa")
        self.assertNotIn(FAKE_KEY, str(list(AuditLog.objects.values())))
        self.assertNotIn(MASTER, str(list(AuditLog.objects.values())))

    def test_blank_keeps_key_and_explicit_clear_removes_it(self):
        self.save_key()
        previous = AIServiceConfig.objects.get().api_key_ciphertext
        response = self.client.patch(PATH, {"revision": 1, "api_key": "", "model_name": "gpt-image-1.5"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(AIServiceConfig.objects.get().api_key_ciphertext, previous)
        self.assertEqual(response.json()["revision"], 2)
        response = self.client.patch(PATH, {"revision": 2, "clear_api_key": True}, format="json")
        self.assertFalse(response.json()["has_api_key"])
        config = AIServiceConfig.objects.get()
        self.assertEqual(config.api_key_ciphertext, "")
        self.assertEqual(config.key_last_four, "")
        self.assertEqual(config.last_check_status, "untested")

    def test_invalid_key_model_and_unknown_settings_cannot_be_saved(self):
        for body in (
            {"api_key": FAKE_KEY+"\x7f"}, {"api_key": "sk-"+"x"*1100},
            {"api_key": FAKE_KEY+"\nInjected: header"},
            {"api_key": FAKE_KEY, "clear_api_key": True},
            {"model_name": FAKE_KEY}, {"base_url": "https://example.com"},
        ):
            result = self.client.patch(PATH, {"revision": 0, **body}, format="json")
            self.assertEqual(result.status_code, 400)
            self.assertNotIn(FAKE_KEY, result.content.decode())
        self.assertFalse(AIServiceConfig.objects.exists())

    def test_concurrent_stale_updates_do_not_replace_key(self):
        self.save_key()
        result = self.client.patch(PATH, {"revision": 0, "api_key": "sk-test-other-"+"b"*36}, format="json")
        self.assertEqual(result.status_code, 409)
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), FAKE_KEY)

    def test_key_format_errors_identify_the_problem_without_echoing_input(self):
        for value, message in (
            ("Bearer " + FAKE_KEY, "不要包含 Bearer"),
            ("Authorization: Bearer " + FAKE_KEY, "不要包含 Bearer"),
            ('"' + FAKE_KEY + '"', "两侧包含引号"),
            (FAKE_KEY + "\nextra", "中间包含空格或换行"),
            (FAKE_KEY + "\x01", "不支持的字符"),
            (FAKE_KEY + "\u200b", "不支持的字符"),
            (FAKE_KEY + "…", "不支持的字符"),
        ):
            with self.subTest(problem=message):
                result = self.client.patch(PATH, {"revision": 0, "api_key": value}, format="json")
                self.assertEqual(result.status_code, 400)
                self.assertIn(message, str(result.data["api_key"]))
                self.assertNotIn(value, result.content.decode())
        self.assertFalse(AIServiceConfig.objects.exists())

    def test_pasted_outer_whitespace_is_trimmed_without_changing_the_key(self):
        result = self.client.patch(PATH, {"revision": 0, "api_key": " \r\n" + FAKE_KEY + "\n\t"}, format="json")
        self.assertEqual(result.status_code, 200)
        self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), FAKE_KEY)

    def test_credentials_are_opaque_and_not_restricted_to_sk_prefix_or_fixed_format(self):
        values = [prefix + "TestOnly_0123456789-" * 10 for prefix in ("sk-", "sk-proj-", "sk-svcacct-", "at-")]
        values.extend(("at_TestOnly.valid~-/+==", "short-test"))
        for revision, value in enumerate(values):
            with self.subTest(revision=revision):
                result = self.client.patch(PATH, {"revision": revision, "api_key": value}, format="json")
                self.assertEqual(result.status_code, 200)
                self.assertEqual(decrypt_api_key(AIServiceConfig.objects.get()), value)
                self.assertNotIn(value, result.content.decode())
                self.assertEqual(result.json()["last_check_status"], "untested")

    @override_settings(AI_CONFIG_ENCRYPTION_KEY="")
    def test_missing_master_key_fails_closed(self):
        self.assertFalse(self.client.get(PATH).json()["encryption_ready"])
        result = self.save_key()
        self.assertEqual(result.status_code, 503)
        self.assertNotIn(FAKE_KEY, result.content.decode())
        self.assertFalse(AIServiceConfig.objects.exists())

    def test_csrf_required_for_configuration_changes(self):
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(self.root)
        self.assertEqual(client.patch(PATH, {"revision": 0, "api_key": FAKE_KEY}).status_code, 403)
        self.assertEqual(client.post(PATH+"check/", {"revision": 0}).status_code, 403)

    @patch("management_api.ai_service.check_openai_connection")
    def test_connection_check_uses_saved_key_and_resets_after_edit(self, check):
        self.assertEqual(self.client.post(PATH+"check/", {"revision": 0}).status_code, 400)
        check.assert_not_called()
        self.save_key()
        check.return_value = (True, "连接检查通过")
        result = self.client.post(PATH+"check/", {"revision": 1})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["last_check_status"], "ok")
        self.assertEqual(result.json()["revision"], 1)
        check.assert_called_once_with(FAKE_KEY, "gpt-image-2")
        changed = self.client.patch(PATH, {"revision": 1, "model_name": "gpt-image-1.5"}, format="json")
        self.assertEqual(changed.json()["last_check_status"], "untested")
        self.assertIsNone(changed.json()["last_check_at"])

    @patch("management_api.ai_service.check_openai_connection")
    def test_check_cannot_publish_result_for_changed_credentials(self, check):
        self.save_key()
        def changed_during_request(*args):
            AIServiceConfig.objects.filter(pk=1).update(revision=2)
            return True, "stale result"
        check.side_effect = changed_during_request
        result = self.client.post(PATH+"check/", {"revision": 1})
        self.assertEqual(result.status_code, 409)
        self.assertEqual(AIServiceConfig.objects.get().last_check_status, "untested")

    @patch("management_api.ai_service.check_openai_connection")
    def test_tampered_ciphertext_does_not_send_any_key(self, check):
        self.save_key()
        AIServiceConfig.objects.update(api_key_ciphertext="invalid ciphertext")
        result = self.client.post(PATH+"check/", {"revision": 1})
        self.assertEqual(result.status_code, 503)
        check.assert_not_called()
        self.assertNotIn("invalid ciphertext", result.content.decode())

    @patch("management_api.ai_service.urllib.request.build_opener")
    def test_network_check_is_metadata_get_to_fixed_openai_host(self, build):
        reply = MagicMock()
        reply.__enter__.return_value.read.return_value = json.dumps({"id":"gpt-image-2", "object":"model"}).encode()
        build.return_value.open.return_value = reply
        ok, _ = check_openai_connection(FAKE_KEY, "gpt-image-2")
        self.assertTrue(ok)
        args, kwargs = build.return_value.open.call_args
        self.assertEqual(args[0].full_url, API_BASE+"/models/gpt-image-2")
        self.assertEqual(args[0].get_method(), "GET")
        self.assertIsNone(args[0].data)
        self.assertEqual(kwargs["timeout"], 15)
        self.assertIsInstance(build.call_args.args[0], NoRedirect)
        self.assertIsNone(NoRedirect().redirect_request(None,None,302,"",{},"https://example.com"))

    @patch("management_api.ai_service.urllib.request.build_opener")
    def test_upstream_error_bodies_never_echo_credentials(self, build):
        for code in (401,403,404,429,500,302):
            build.return_value.open.side_effect=urllib.error.HTTPError(API_BASE,code,FAKE_KEY,{},BytesIO(FAKE_KEY.encode()))
            ok, message=check_openai_connection(FAKE_KEY,"gpt-image-2")
            self.assertFalse(ok)
            self.assertNotIn(FAKE_KEY,message)
        build.return_value.open.side_effect=TimeoutError(FAKE_KEY)
        ok, message=check_openai_connection(FAKE_KEY,"gpt-image-2")
        self.assertFalse(ok)
        self.assertNotIn(FAKE_KEY,message)

    @patch("management_api.ai_service.check_openai_connection", return_value=(True,"ok"))
    def test_connection_checks_are_throttled(self, check):
        self.save_key()
        for _ in range(6):
            self.assertEqual(self.client.post(PATH+"check/",{"revision":1}).status_code,200)
        self.assertEqual(self.client.post(PATH+"check/",{"revision":1}).status_code,429)
        self.assertEqual(check.call_count,6)
