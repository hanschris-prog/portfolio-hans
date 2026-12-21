from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.env import load

PROD = {
    "DJANGO_SECRET_KEY": "k" * 50,
    "ADMIN_PATH": "a7Fq2-xY9mPz4Lr8Tn3Wd",
    "DATABASE_URL": "postgres://u:p@db.example.test/portfolio",
}


class ProductionRefusesUnsafeConfig(SimpleTestCase):
    def test_accepts_a_complete_configuration(self):
        config = load(PROD)
        self.assertFalse(config.debug)
        self.assertEqual(config.admin_path, PROD["ADMIN_PATH"])

    def test_refuses_to_start_without_each_required_variable(self):
        for name in PROD:
            with self.subTest(missing=name), self.assertRaises(ImproperlyConfigured):
                load({k: v for k, v in PROD.items() if k != name})

    def test_refuses_a_guessable_admin_path(self):
        for path in ["admin", "gestion", "hans-admin", "short-123", "a b" * 10, "x/y" * 10]:
            with self.subTest(path=path), self.assertRaises(ImproperlyConfigured):
                load({**PROD, "ADMIN_PATH": path})

    def test_refuses_a_short_secret_key(self):
        with self.assertRaises(ImproperlyConfigured):
            load({**PROD, "DJANGO_SECRET_KEY": "abc"})

    def test_refuses_debug_on_vercel(self):
        with self.assertRaises(ImproperlyConfigured):
            load({**PROD, "DJANGO_DEBUG": "1", "VERCEL": "1"})

    def test_local_debug_needs_no_variables(self):
        config = load({"DJANGO_DEBUG": "1"})
        self.assertTrue(config.debug)
        self.assertEqual(config.admin_path, "gestion-locale")
