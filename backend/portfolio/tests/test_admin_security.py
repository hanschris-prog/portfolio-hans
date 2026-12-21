from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from django_otp.oath import totp
from django_otp.plugins.otp_totp.models import TOTPDevice

ADMIN = f"/{settings.ADMIN_PATH}/"
PASSWORD = "un-mot-de-passe-de-test-long"


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class HiddenAdminTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_superuser("proprietaire", "p@example.test", PASSWORD)
        self.device = TOTPDevice.objects.create(user=self.user, name="telephone")

    def code(self):
        d = self.device
        return f"{totp(d.bin_key, d.step, d.t0, d.digits, d.drift):0{d.digits}d}"

    def sign_in(self, password=PASSWORD, token=None):
        return self.client.post(
            f"{ADMIN}login/?next={ADMIN}",
            {"username": "proprietaire", "password": password, "otp_token": token or "", "otp_device": self.device.persistent_id},
        )

    def test_default_admin_url_does_not_exist(self):
        for url in ["/admin/", "/admin/login/", "/"]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 404)

    def test_password_alone_does_not_open_the_admin(self):
        self.sign_in()
        self.assertEqual(self.client.get(ADMIN).status_code, 302)

    def test_password_and_phone_code_open_the_admin(self):
        response = self.sign_in(token=self.code())
        self.assertRedirects(response, ADMIN)

    def test_account_locks_after_five_wrong_passwords(self):
        for _ in range(5):
            self.sign_in(password="faux-mot-de-passe")
        self.sign_in(token=self.code())
        self.assertNotEqual(self.client.get(ADMIN).status_code, 200)

    def test_the_login_page_asks_for_the_phone_code_after_the_password(self):
        # Le parcours réel : identifiants d'abord, puis le formulaire réaffiché demande le code.
        page = self.client.post(
            f"{ADMIN}login/?next={ADMIN}", {"username": "proprietaire", "password": PASSWORD}
        )
        self.assertContains(page, 'name="otp_token"')
        self.assertContains(page, f'value="{self.device.persistent_id}"')
