import io

from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from PIL import Image

from portfolio.media import prepare_artwork, store_image
from portfolio.models import Artwork

from .test_content import png


class ArtworkQualityTests(TestCase):
    def test_a_png_keeps_every_pixel_and_very_large_images_are_capped(self):
        content, _ = prepare_artwork(png(2400, 1200))
        with Image.open(io.BytesIO(content)) as image:
            self.assertEqual(image.size, (2400, 1200))
            self.assertEqual(image.convert("RGB").getpixel((10, 10)), (255, 0, 0))
        content, _ = prepare_artwork(png(6000, 3000))
        with Image.open(io.BytesIO(content)) as image:
            self.assertEqual(image.size, (3200, 1600))


class GalleryApiTests(TestCase):
    def test_featured_then_order_then_newest_and_only_published(self):
        media = store_image(png())
        for title, extra in [("B", {"order": 2}), ("A", {"order": 1}), ("Une", {"order": 9, "featured": True}),
                             ("Cachée", {"published": False})]:
            Artwork.objects.create(title=title, image=media, **extra)
        Artwork.objects.create(title="Sans image")
        works = self.client.get("/api/galerie").json()["works"]
        self.assertEqual([w["title"] for w in works], ["Une", "A", "B"])
        self.assertEqual(works[0]["thumbnail"], f"/api/media/{media.pk}")

    def test_read_only(self):
        self.assertEqual(self.client.post("/api/galerie").status_code, 405)


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class GalleryAdminTests(TestCase):
    def setUp(self):
        from django_otp import DEVICE_ID_SESSION_KEY
        from django_otp.plugins.otp_totp.models import TOTPDevice

        user = User.objects.create_superuser("proprietaire", "p@example.test", "x" * 20)
        device = TOTPDevice.objects.create(user=user, name="telephone")
        self.client.force_login(user, backend="django.contrib.auth.backends.ModelBackend")
        session = self.client.session
        session[DEVICE_ID_SESSION_KEY] = device.persistent_id
        session.save()
        self.base = f"/{settings.ADMIN_PATH}/portfolio/artwork/"

    def test_upload_creates_the_image_and_a_smaller_thumbnail(self):
        response = self.client.post(f"{self.base}add/", {
            "title": "Affiche", "category": "Affiches et flyers", "order": 0, "published": "on",
            "new_image": png(2000, 1000)})
        self.assertEqual(response.status_code, 302)
        work = Artwork.objects.get()
        for media, size in ((work.image, (2000, 1000)), (work.thumbnail, (1024, 512))):
            with Image.open(io.BytesIO(bytes(media.content))) as image:
                self.assertEqual(image.size, size)
        self.assertEqual(self.client.get(self.base).status_code, 200)
