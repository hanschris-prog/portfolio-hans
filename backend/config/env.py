"""Lecture des variables d'environnement. En production, on refuse de démarrer plutôt que de
tourner avec une valeur par défaut devinable : le dépôt est public."""

import re
from collections import namedtuple

from django.core.exceptions import ImproperlyConfigured

Env = namedtuple("Env", "debug secret_key admin_path database_url")

# Au moins 20 caractères aléatoires (lettres, chiffres, - et _), sans "/".
ADMIN_PATH_FORMAT = re.compile(r"[A-Za-z0-9_-]{20,}")


def load(environ):
    debug = environ.get("DJANGO_DEBUG") == "1"
    database_url = environ.get("DATABASE_URL")

    if debug:
        if environ.get("VERCEL"):
            raise ImproperlyConfigured("DJANGO_DEBUG est interdit sur Vercel.")
        return Env(
            True,
            environ.get("DJANGO_SECRET_KEY") or "dev-only-insecure-key",
            environ.get("ADMIN_PATH") or "gestion-locale",
            database_url,
        )

    missing = [n for n in ("DJANGO_SECRET_KEY", "ADMIN_PATH", "DATABASE_URL") if not environ.get(n)]
    if missing:
        raise ImproperlyConfigured(f"Variables d'environnement manquantes : {', '.join(missing)}")
    if len(environ["DJANGO_SECRET_KEY"]) < 32:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY doit faire au moins 32 caractères.")
    if not ADMIN_PATH_FORMAT.fullmatch(environ["ADMIN_PATH"]):
        raise ImproperlyConfigured("ADMIN_PATH doit faire au moins 20 caractères : lettres, chiffres, - ou _.")
    return Env(False, environ["DJANGO_SECRET_KEY"], environ["ADMIN_PATH"], database_url)
