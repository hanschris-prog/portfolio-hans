from django.contrib.admin.apps import AdminConfig


class HiddenAdminConfig(AdminConfig):
    # Admin qui exige le code à usage unique en plus du mot de passe (voir admin_site.py).
    default_site = "config.admin_site.PortfolioAdminSite"
