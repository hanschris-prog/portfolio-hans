import json
from pathlib import Path

from django.core.files import File
from django.core.management import BaseCommand, CommandError
from django.db import transaction

from portfolio import media, models

BACKEND = Path(__file__).resolve().parents[3]
REPOSITORY = BACKEND.parent


def stored(path, store):
    with open(REPOSITORY / path, "rb") as handle:
        return store(File(handle))


class Command(BaseCommand):
    help = "Copie le contenu actuel du site dans la base (une seule fois)."

    @transaction.atomic
    def handle(self, **options):
        if models.SiteSettings.objects.exists():
            raise CommandError("Le contenu a déjà été importé : rien n'a été modifié.")
        seed = json.loads((BACKEND / "portfolio" / "seed.json").read_text(encoding="utf-8"))

        for i, p in enumerate(seed["projects"], 1):
            models.Project.objects.create(
                order=i, title=p["title"], subtitle=p["subtitle"], category=p["category"],
                prototype_url=p.get("prototypeUrl", ""), image=stored(p["image"], media.store_image))
        for i, e in enumerate(seed["experiences"], 1):
            models.Experience.objects.create(
                order=i, role=e["role"], duration=e["duration"], period=e["period"],
                description=e["description"], company=e["logoAlt"], on_light_card=e.get("onLightCard", False),
                large_logo=e.get("largeLogo", False), image=stored(e["image"], media.store_image))
        for i, s in enumerate(seed["services"], 1):
            models.Service.objects.create(order=i, title=s["title"], tag=s["tag"], description=s["description"])
        for i, t in enumerate(seed["testimonials"], 1):
            models.Testimonial.objects.create(
                order=i, name=t["name"], role=t["role"], location=t["location"], quote=t["quote"],
                image=stored(t["image"], media.store_image))
        for i, s in enumerate(seed["strengths"], 1):
            models.Strength.objects.create(order=i, label=s["label"], icon=s["icon"])
        for i, label in enumerate(seed["skills"], 1):
            models.Skill.objects.create(order=i, label=label)
        for i, s in enumerate(seed["stats"], 1):
            models.Stat.objects.create(
                order=i, value=s["value"], suffix=s["suffix"], label=s["label"], label_mobile=s["labelMobile"])

        c = seed["settings"]
        models.SiteSettings.objects.create(
            hero_text=c["heroText"], typewriter_words="\n".join(c["typewriterWords"]), whatsapp=c["whatsapp"],
            email=c["email"], phone=c["phone"], address=c["address"], linkedin=c["linkedin"],
            instagram=c["instagram"], facebook=c["facebook"], cv=stored(c["cv"], media.store_pdf))
        self.stdout.write("Contenu importé.")
