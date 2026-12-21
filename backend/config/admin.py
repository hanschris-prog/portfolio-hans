from django.contrib.admin.apps import AdminConfig


class HiddenAdminConfig(AdminConfig):
    # Admin qui exige le code à usage unique en plus du mot de passe.
    default_site = "django_otp.admin.OTPAdminSite"
