#!/usr/bin/env python
import os
import sys

if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    # Confort local uniquement : sur Vercel ou face à une vraie base, rien n'est activé
    # implicitement et les variables d'environnement restent obligatoires.
    if not os.environ.get("VERCEL") and not os.environ.get("DATABASE_URL"):
        os.environ.setdefault("DJANGO_DEBUG", "1")
    from django.core.management import execute_from_command_line

    execute_from_command_line(sys.argv)
