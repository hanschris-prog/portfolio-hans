import io

import qrcode
from django.contrib.auth.models import User
from django.core.management import BaseCommand, CommandError
from django_otp.plugins.otp_totp.models import TOTPDevice


class Command(BaseCommand):
    help = "Associe une application d'authentification (téléphone) à un compte administrateur."

    def add_arguments(self, parser):
        parser.add_argument("username")
        parser.add_argument("--remplacer", action="store_true", help="Téléphone perdu ou changé.")

    def handle(self, username, remplacer, **options):
        user = User.objects.filter(username=username).first()
        if user is None:
            raise CommandError(f"Aucun compte « {username} ». Créez-le avec : manage.py createsuperuser")
        devices = TOTPDevice.objects.filter(user=user)
        if devices.exists() and not remplacer:
            raise CommandError("Un téléphone est déjà associé. Ajoutez --remplacer pour le changer.")
        devices.delete()
        device = TOTPDevice.objects.create(user=user, name="telephone")

        qr = qrcode.QRCode()
        qr.add_data(device.config_url)
        drawing = io.StringIO()
        qr.print_ascii(out=drawing)
        try:
            self.stdout.write(drawing.getvalue())
        except UnicodeEncodeError:
            self.stdout.write("(QR code non affichable dans ce terminal, utilisez le lien ci-dessous)")
        self.stdout.write("Scannez avec Google Authenticator (ou équivalent), ou saisissez ce lien :")
        self.stdout.write(device.config_url)
        self.stdout.write("Ce lien est secret : ne le partagez pas et fermez ce terminal ensuite.")
