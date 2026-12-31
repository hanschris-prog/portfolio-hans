import io

from django.conf import settings
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image

from portfolio.media import store_image, store_pdf
from portfolio.models import Project, SiteSettings, Skill


def png(width=40, height=20):
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), "red").save(buffer, "PNG")
    return SimpleUploadedFile("photo.png", buffer.getvalue(), "image/png")


class UploadTests(TestCase):
    def test_image_is_shrunk_and_converted_to_webp(self):
        media = store_image(png(3000, 1500))
        with Image.open(io.BytesIO(bytes(media.content))) as image:
            self.assertEqual((image.format, image.size), ("WEBP", (1600, 800)))
        self.assertEqual(media.content_type, "image/webp")

    def test_a_disguised_file_is_refused(self):
        with self.assertRaises(ValidationError):
            store_image(SimpleUploadedFile("x.png", b"<script>alert(1)</script>", "image/png"))

    def test_svg_is_refused(self):
        with self.assertRaises(ValidationError):
            store_image(SimpleUploadedFile("x.svg", b"<svg xmlns='http://www.w3.org/2000/svg'/>", "image/svg+xml"))

    def test_only_real_pdf_files_are_accepted_as_cv(self):
        self.assertEqual(store_pdf(SimpleUploadedFile("cv.pdf", b"%PDF-1.7 test")).content_type, "application/pdf")
        with self.assertRaises(ValidationError):
            store_pdf(SimpleUploadedFile("cv.pdf", b"MZ executable"))

    @override_settings(MAX_UPLOAD_BYTES=10)
    def test_oversized_file_is_refused(self):
        with self.assertRaises(ValidationError):
            store_pdf(SimpleUploadedFile("cv.pdf", b"%PDF-" + b"0" * 20))


class PublicApiTests(TestCase):
    def test_reports_no_settings_before_any_content_exists(self):
        data = self.client.get("/api/content").json()
        self.assertIsNone(data["settings"])
        self.assertEqual(data["projects"], [])

    def test_returns_published_projects_in_order(self):
        media = store_image(png())
        Project.objects.create(title="Deux", order=2, image=media)
        Project.objects.create(title="Un", order=1, image=media, prototype_url="https://example.test/p")
        Project.objects.create(title="Brouillon", order=0, published=False)
        projects = self.client.get("/api/content").json()["projects"]
        self.assertEqual([p["title"] for p in projects], ["Un", "Deux"])
        self.assertEqual(projects[0]["thumbnail"], f"/api/media/{media.pk}")
        self.assertEqual(projects[0]["prototypeUrl"], "https://example.test/p")

    def test_returns_site_settings_and_skills(self):
        SiteSettings.objects.create(whatsapp="22900000000", typewriter_words="Un\n Deux \n\n")
        Skill.objects.create(label="Figma")
        data = self.client.get("/api/content").json()
        self.assertEqual(data["settings"]["whatsapp"], "22900000000")
        self.assertEqual(data["settings"]["typewriterWords"], ["Un", "Deux"])
        self.assertEqual(data["skills"], ["Figma"])

    def test_services_are_numbered_from_their_order(self):
        from portfolio.models import Service

        Service.objects.create(title="B", order=5)
        Service.objects.create(title="A", order=1)
        services = self.client.get("/api/content").json()["services"]
        self.assertEqual([(s["number"], s["title"]) for s in services], [("01", "A"), ("02", "B")])

    def test_api_is_read_only(self):
        for method in (self.client.post, self.client.put, self.client.delete):
            self.assertEqual(method("/api/content").status_code, 405)

    def test_api_never_exposes_the_admin_address(self):
        self.assertNotIn(settings.ADMIN_PATH.encode(), self.client.get("/api/content").content)

    def test_serves_an_uploaded_file_safely(self):
        media = store_image(png())
        response = self.client.get(f"/api/media/{media.pk}")
        self.assertEqual(response["Content-Type"], "image/webp")
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")
        self.assertIn("immutable", response["Cache-Control"])
        self.assertEqual(response.content, bytes(media.content))

    def test_cv_is_downloaded_not_displayed(self):
        media = store_pdf(SimpleUploadedFile("cv.pdf", b"%PDF-1.7 test"))
        response = self.client.get(f"/api/media/{media.pk}")
        self.assertEqual(response["Content-Disposition"], 'attachment; filename="CV-Hans-Dossou.pdf"')

    def test_unknown_file_is_404(self):
        self.assertEqual(self.client.get("/api/media/00000000-0000-0000-0000-000000000000").status_code, 404)


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class AdminEditingTests(TestCase):
    """Ajouter un projet avec son image depuis l'admin, comme le fera Hans."""

    def setUp(self):
        from django_otp import DEVICE_ID_SESSION_KEY
        from django_otp.plugins.otp_totp.models import TOTPDevice

        user = User.objects.create_superuser("proprietaire", "p@example.test", "x" * 20)
        device = TOTPDevice.objects.create(user=user, name="telephone")
        self.client.force_login(user, backend="django.contrib.auth.backends.ModelBackend")
        session = self.client.session
        session[DEVICE_ID_SESSION_KEY] = device.persistent_id
        session.save()
        self.base = f"/{settings.ADMIN_PATH}/portfolio/"

    def test_uploading_an_image_attaches_it_to_the_project(self):
        response = self.client.post(
            f"{self.base}project/add/",
            {"title": "Nouveau", "subtitle": "s", "category": "UI/UX", "order": 1, "published": "on", "new_image": png(),
             "gallery-TOTAL_FORMS": "0", "gallery-INITIAL_FORMS": "0"},
        )
        self.assertEqual(response.status_code, 302)
        self.assertEqual(Project.objects.get().image.content_type, "image/webp")

    def project_data(self, **extra):
        data = {
            "title": "Charte Alpha", "category": "Conception graphique", "order": 1, "published": "on",
            "new_image": png(), "gallery-TOTAL_FORMS": "2", "gallery-INITIAL_FORMS": "0",
            "gallery-0-order": "0", "gallery-1-order": "0",
        }
        data.update(extra)
        return data

    def test_a_pdf_and_gallery_images_reach_the_site(self):
        pdf = SimpleUploadedFile("c.pdf", b"%PDF-1.7 charte", "application/pdf")
        response = self.client.post(
            f"{self.base}project/add/", self.project_data(new_document=pdf, **{"gallery-0-new_image": png()}),
        )
        self.assertEqual(response.status_code, 302)
        project = self.client.get("/api/content").json()["projects"][0]
        self.assertEqual(len(project["gallery"]), 1)
        document = self.client.get(project["documentUrl"])
        self.assertEqual(document["Content-Disposition"], 'inline; filename="charte-alpha.pdf"')

    def test_only_the_title_is_required_among_the_texts(self):
        response = self.client.post(f"{self.base}project/add/", self.project_data(subtitle="", description=""))
        self.assertEqual(response.status_code, 302)

    def test_the_description_reaches_the_site(self):
        self.client.post(f"{self.base}project/add/", self.project_data(description="Ligne 1\nLigne 2"))
        project = self.client.get("/api/content").json()["projects"][0]
        self.assertEqual(project["description"].splitlines(), ["Ligne 1", "Ligne 2"])

    def test_a_fake_pdf_is_refused(self):
        fake = SimpleUploadedFile("c.pdf", b"MZ", "application/pdf")
        response = self.client.post(f"{self.base}project/add/", self.project_data(new_document=fake))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Project.objects.count(), 0)

    def test_the_pdf_can_be_removed(self):
        media = store_pdf(SimpleUploadedFile("c.pdf", b"%PDF-1.7 charte"))
        project = Project.objects.create(title="P", image=store_image(png()), document=media)
        data = self.project_data(remove_document="on", **{"gallery-TOTAL_FORMS": "0"})
        del data["new_image"]
        response = self.client.post(f"{self.base}project/{project.pk}/change/", data)
        self.assertEqual(response.status_code, 302)
        project.refresh_from_db()
        self.assertIsNone(project.document)

    def test_a_bad_file_shows_a_form_error(self):
        response = self.client.post(
            f"{self.base}project/add/",
            {"title": "N", "category": "UI/UX", "order": 1, "new_image": SimpleUploadedFile("a.png", b"nope"),
             "gallery-TOTAL_FORMS": "0", "gallery-INITIAL_FORMS": "0"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Project.objects.count(), 0)

    def test_every_content_page_opens(self):
        for name in ["project", "experience", "service", "testimonial", "strength", "skill", "stat", "sitesettings"]:
            with self.subTest(name=name):
                self.assertEqual(self.client.get(f"{self.base}{name}/add/").status_code, 200)

    def test_a_project_cannot_be_saved_without_an_image(self):
        response = self.client.post(f"{self.base}project/add/", {"title": "N", "category": "UI/UX", "order": 1,
                                                                 "gallery-TOTAL_FORMS": "0", "gallery-INITIAL_FORMS": "0"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Project.objects.count(), 0)

    def test_key_figures_must_be_digits(self):
        response = self.client.post(f"{self.base}stat/add/", {"value": "vingt", "label": "Projets", "order": 1})
        self.assertEqual(response.status_code, 200)
