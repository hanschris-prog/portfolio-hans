from django_otp.admin import OTPAdminSite

# Ordre et noms des sections : le contenu du portfolio d'abord, la sécurité ensuite.
APP_ORDER = ["portfolio", "auth", "axes", "otp_totp", "otp_static"]
APP_NAMES = {
    "axes": "Sécurité · connexions",
    "otp_totp": "Sécurité · téléphones",
    "otp_static": "Sécurité · codes de secours",
}


class PortfolioAdminSite(OTPAdminSite):
    """Admin qui exige le code à usage unique, avec le contenu du portfolio en tête."""

    def get_app_list(self, request, app_label=None):
        apps = super().get_app_list(request, app_label)
        for app in apps:
            app["name"] = APP_NAMES.get(app["app_label"], app["name"])
        rank = {label: i for i, label in enumerate(APP_ORDER)}
        return sorted(apps, key=lambda app: rank.get(app["app_label"], len(APP_ORDER)))
