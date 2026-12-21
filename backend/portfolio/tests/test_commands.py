import io

from django.contrib.auth.models import User
from django.core.management import CommandError, call_command
from django.test import TestCase, override_settings
from django_otp.plugins.otp_totp.models import TOTPDevice

from portfolio import models


def run(*args):
    output = io.StringIO()
    call_command(*args, stdout=output)
    return output.getvalue()


class ImportContentTests(TestCase):
    def test_imports_what_the_site_shows_today(self):
        run("importer_contenu")
        self.assertEqual(models.Project.objects.count(), 4)
        self.assertEqual(models.Experience.objects.count(), 3)
        self.assertEqual(models.Service.objects.count(), 5)
        self.assertEqual(models.Testimonial.objects.count(), 2)
        self.assertEqual(models.Strength.objects.count(), 9)
        self.assertEqual(models.Skill.objects.count(), 12)
        self.assertEqual(models.Stat.objects.count(), 3)
        self.assertTrue(all(p.image for p in models.Project.objects.all()))
        self.assertEqual(models.SiteSettings.objects.get().cv.content_type, "application/pdf")

    def test_never_overwrites_content_edited_in_the_admin(self):
        run("importer_contenu")
        models.Project.objects.all().delete()
        with self.assertRaises(CommandError):
            run("importer_contenu")
        self.assertEqual(models.Project.objects.count(), 0)


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class PhoneCodeSetupTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_superuser("proprietaire", "p@example.test", "x" * 20)

    def test_creates_a_phone_device_and_shows_the_setup_link(self):
        self.assertIn("otpauth://totp/", run("activer_2fa", "proprietaire"))
        self.assertEqual(TOTPDevice.objects.filter(user=self.user, confirmed=True).count(), 1)

    def test_does_not_replace_an_existing_device_by_accident(self):
        run("activer_2fa", "proprietaire")
        key = TOTPDevice.objects.get().key
        with self.assertRaises(CommandError):
            run("activer_2fa", "proprietaire")
        self.assertEqual(TOTPDevice.objects.get().key, key)
        run("activer_2fa", "proprietaire", "--remplacer")
        self.assertNotEqual(TOTPDevice.objects.get().key, key)

    def test_unknown_user_is_an_error(self):
        with self.assertRaises(CommandError):
            run("activer_2fa", "inconnu")
