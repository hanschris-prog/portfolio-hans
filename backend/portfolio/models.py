import uuid

from django.core.validators import RegexValidator
from django.db import models


class Media(models.Model):
    """Fichier envoyé depuis l'admin, stocké en base : le disque de Vercel est éphémère."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    content = models.BinaryField()
    content_type = models.CharField(max_length=60)
    created = models.DateTimeField(auto_now_add=True)

    @property
    def url(self):
        return f"/api/media/{self.pk}"


def media_link(verbose_name):
    return models.ForeignKey(
        Media, verbose_name=verbose_name, null=True, blank=True, editable=False,
        on_delete=models.SET_NULL, related_name="+",
    )


class Ordered(models.Model):
    order = models.PositiveIntegerField("ordre", default=0, help_text="Les plus petits d'abord.")
    published = models.BooleanField("visible sur le site", default=True)

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class Project(Ordered):
    CATEGORIES = [(c, c) for c in ("UI/UX", "Conception d'applications", "Conception graphique")]

    title = models.CharField("titre", max_length=120)
    subtitle = models.CharField(
        "sous-titre", max_length=160, blank=True, help_text="Facultatif. Une phrase courte, affichée sur la carte.",
    )
    description = models.TextField(
        "description", max_length=2000, blank=True,
        help_text="Facultatif. Le contexte et vos choix, affichés quand on ouvre le projet.",
    )
    category = models.CharField("catégorie", max_length=40, choices=CATEGORIES, default="UI/UX")
    prototype_url = models.URLField(
        "lien du prototype", max_length=600, blank=True,
        help_text="Figma ou autre lien. Sert aussi pour un PDF trop lourd, hébergé ailleurs (ex. Google Drive).",
    )
    image = media_link("image de couverture")
    document = media_link("document PDF")

    class Meta(Ordered.Meta):
        verbose_name = "projet"

    def __str__(self):
        return self.title


class ProjectImage(models.Model):
    """Image supplémentaire d'un projet, affichée dans sa galerie."""

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="gallery")
    order = models.PositiveIntegerField("ordre", default=0)
    image = media_link("image")

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "image de la galerie"
        verbose_name_plural = "images de la galerie"

    def __str__(self):
        return f"Image {self.pk}"


class Artwork(Ordered):
    """Une œuvre de la galerie (page /galerie.html)."""

    CATEGORIES = [(c, c) for c in ("Affiches et flyers", "Logos et identités", "Mockups et packaging", "Réseaux sociaux")]

    title = models.CharField("titre", max_length=120)
    category = models.CharField("catégorie", max_length=40, choices=CATEGORIES, default=CATEGORIES[0][0])
    # Valeur par défaut en base : la version déjà en ligne peut continuer à ajouter des œuvres.
    project = models.CharField(
        "projet", max_length=80, blank=True, default="", db_default="",
        help_text="Exemple : Médias Sans Filtre. Regroupe les visuels d'un même client.",
    )
    description = models.CharField("description courte", max_length=200, blank=True)
    year = models.PositiveSmallIntegerField("année", null=True, blank=True)
    featured = models.BooleanField("à la une", default=False, help_text="Montrée en premier, dès l'entrée.")
    image = media_link("image")
    thumbnail = media_link("vignette")

    class Meta:
        verbose_name = "œuvre de la galerie"
        verbose_name_plural = "galerie"
        # À la une d'abord, puis l'ordre choisi, puis les plus récentes.
        ordering = ["-featured", "order", "-id"]

    def __str__(self):
        return self.title


class Experience(Ordered):
    role = models.CharField("poste", max_length=120)
    duration = models.CharField("durée", max_length=40, blank=True)
    period = models.CharField("période", max_length=60, blank=True)
    description = models.TextField(blank=True)
    company = models.CharField("entreprise", max_length=80)
    on_light_card = models.BooleanField("logo sur carte blanche", default=False)
    large_logo = models.BooleanField("logo agrandi sur mobile", default=False)
    image = media_link("logo")

    class Meta(Ordered.Meta):
        verbose_name = "expérience"

    def __str__(self):
        return f"{self.role} — {self.company}"


class Service(Ordered):
    title = models.CharField("titre", max_length=80)
    tag = models.CharField("étiquette", max_length=40, blank=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.title


class Testimonial(Ordered):
    name = models.CharField("nom", max_length=80)
    role = models.CharField("fonction", max_length=120, blank=True)
    location = models.CharField("lieu", max_length=60, blank=True)
    quote = models.TextField("témoignage")
    image = media_link("photo")

    class Meta(Ordered.Meta):
        verbose_name = "témoignage"

    def __str__(self):
        return self.name


class Strength(Ordered):
    ICONS = [(i, i) for i in ("users", "pen-tool", "star", "layout", "layers", "brush", "image", "ai-layout", "sparkles")]

    label = models.CharField("libellé", max_length=80)
    icon = models.CharField("icône", max_length=20, choices=ICONS, default="star")

    class Meta(Ordered.Meta):
        verbose_name = "point fort"
        verbose_name_plural = "points forts"

    def __str__(self):
        return self.label


class Skill(Ordered):
    label = models.CharField("libellé", max_length=40)

    class Meta(Ordered.Meta):
        verbose_name = "compétence (bandeau)"
        verbose_name_plural = "compétences (bandeau)"

    def __str__(self):
        return self.label


class Stat(Ordered):
    value = models.CharField(
        "nombre", max_length=6, help_text="Exemple : 02, 20, 95",
        validators=[RegexValidator(r"^[0-9]+$", "Uniquement des chiffres.")])
    suffix = models.CharField("suffixe", max_length=3, blank=True)
    label = models.CharField("libellé", max_length=60)
    label_mobile = models.CharField("libellé sur mobile", max_length=30, blank=True)

    class Meta(Ordered.Meta):
        verbose_name = "chiffre clé"
        verbose_name_plural = "chiffres clés"

    def __str__(self):
        return f"{self.value}{self.suffix} {self.label}"


class SiteSettings(models.Model):
    hero_text = models.TextField("texte de présentation", blank=True)
    typewriter_words = models.TextField("mots animés", blank=True, help_text="Un mot par ligne.")
    whatsapp = models.CharField("WhatsApp", max_length=20, blank=True, help_text="Chiffres seuls, avec l'indicatif.")
    email = models.EmailField(blank=True)
    phone = models.CharField("téléphone affiché", max_length=30, blank=True)
    address = models.CharField("adresse", max_length=80, blank=True)
    linkedin = models.URLField("LinkedIn", max_length=300, blank=True)
    instagram = models.URLField("Instagram", max_length=300, blank=True)
    facebook = models.URLField("Facebook", max_length=300, blank=True)
    cv = media_link("CV (PDF)")

    class Meta:
        verbose_name = verbose_name_plural = "informations générales"

    def save(self, *args, **kwargs):
        self.pk = 1  # une seule fiche
        super().save(*args, **kwargs)

    def __str__(self):
        return "Informations générales"


class ContactMessage(models.Model):
    """Message envoyé par le formulaire de contact du site (en plus de l'e-mail Web3Forms)."""

    name = models.CharField("nom", max_length=120)
    email = models.EmailField("e-mail", max_length=200)
    phone = models.CharField("téléphone", max_length=40, blank=True)
    subject = models.CharField("objet", max_length=200, blank=True)
    message = models.TextField("message", max_length=5000)
    created = models.DateTimeField("reçu le", auto_now_add=True, db_index=True)
    read = models.BooleanField("lu", default=False)
    # Empreinte de l'adresse IP (pas l'adresse elle-même) : sert seulement à limiter le spam.
    sender_hash = models.CharField(max_length=64, editable=False, db_index=True)

    class Meta:
        verbose_name = "message de contact"
        verbose_name_plural = "messages de contact"
        ordering = ["-created"]

    def __str__(self):
        return f"{self.name} — {self.subject or 'sans objet'}"
