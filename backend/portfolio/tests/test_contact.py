import json

from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase

from portfolio import views
from portfolio.models import ContactMessage

VALID = {
    "nom_complet": "Awa Dossou",
    "email": "awa@example.test",
    "phone": "+229 01 00 00 00",
    "objet": "Devis",
    "message": "Bonjour, j'aimerais un devis.",
}


class ContactApiTests(TestCase):
    def send(self, data=VALID, **extra):
        body = data if isinstance(data, str) else json.dumps(data)
        return self.client.post("/api/contact", body, content_type="application/json", **extra)

    def test_a_valid_message_is_stored(self):
        self.assertEqual(self.send().status_code, 201)
        message = ContactMessage.objects.get()
        self.assertEqual((message.name, message.subject, message.read), ("Awa Dossou", "Devis", False))
        self.assertNotIn("127.0.0.1", message.sender_hash)

    def test_missing_or_invalid_fields_are_refused(self):
        for data in [{**VALID, "email": "pas-un-email"}, {**VALID, "message": ""}, {**VALID, "nom_complet": ""}, [1], "{"]:
            with self.subTest(data=data):
                self.assertEqual(self.send(data).status_code, 400)
        self.assertFalse(ContactMessage.objects.exists())

    def test_only_post_is_accepted(self):
        self.assertEqual(self.client.get("/api/contact").status_code, 405)

    def test_too_large_body_is_refused(self):
        self.assertEqual(self.send({**VALID, "message": "x" * 30_000}).status_code, 413)

    def test_one_sender_is_limited_per_hour(self):
        for _ in range(views.CONTACT_PER_SENDER_PER_HOUR):
            self.assertEqual(self.send().status_code, 201)
        self.assertEqual(self.send().status_code, 429)
        self.assertEqual(self.send(REMOTE_ADDR="10.0.0.9").status_code, 201)


class ContactAdminTests(TestCase):
    def test_messages_cannot_be_reached_without_signing_in(self):
        message = ContactMessage.objects.create(name="A", email="a@example.test", message="m", sender_hash="x")
        url = f"/{settings.ADMIN_PATH}/portfolio/contactmessage/{message.pk}/change/"
        self.assertEqual(self.client.get(url).status_code, 302)
        self.client.force_login(User.objects.create_user("visiteur"))
        self.assertNotEqual(self.client.get(url).status_code, 200)
