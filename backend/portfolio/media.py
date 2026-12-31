"""Contrôle des fichiers envoyés : on ne garde jamais l'original d'une image, elle est
redécodée puis réencodée, et le type est déduit du contenu, pas du nom."""

import io

from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image, ImageOps

from .models import Media

IMAGE_FORMATS = ["PNG", "JPEG", "WEBP"]
MAX_SIDE = 1600


def _read(upload):
    if upload.size > settings.MAX_UPLOAD_BYTES:
        raise ValidationError(f"Fichier trop lourd ({settings.MAX_UPLOAD_BYTES // (1024 * 1024)} Mo maximum).")
    upload.seek(0)
    return upload.read()


def prepare_image(upload, max_side=MAX_SIDE):
    data = _read(upload)
    try:
        with Image.open(io.BytesIO(data), formats=IMAGE_FORMATS) as source:
            image = ImageOps.exif_transpose(source)
            image.thumbnail((max_side, max_side))
            if image.mode not in ("RGB", "RGBA"):
                image = image.convert("RGBA")
            output = io.BytesIO()
            image.save(output, "WEBP", quality=85)
    except Exception as error:
        raise ValidationError("Image illisible. Formats acceptés : PNG, JPEG, WebP.") from error
    return output.getvalue(), "image/webp"


# Visuels de création (galerie, images de projet) : la netteté passe avant le poids.
ARTWORK_SIDE = 3200
# Vercel refuse aussi les réponses de plus de ~4,5 Mo.
ARTWORK_BYTES = 3_500_000


def _webp(image, **options):
    output = io.BytesIO()
    image.save(output, "WEBP", method=4, **options)
    return output.getvalue()


def prepare_artwork(upload):
    data = _read(upload)
    try:
        with Image.open(io.BytesIO(data), formats=IMAGE_FORMATS) as source:
            lossless = source.format == "PNG"
            image = ImageOps.exif_transpose(source)
            profile = source.info.get("icc_profile")  # garde les couleurs d'origine
            if image.mode not in ("RGB", "RGBA"):
                image = image.convert("RGBA")
                profile = None
            image.thumbnail((ARTWORK_SIDE, ARTWORK_SIDE), Image.Resampling.LANCZOS)
            extra = {"icc_profile": profile} if profile else {}
            # Un PNG (aplats, texte) reste sans perte tant qu'il n'est pas trop lourd.
            options = ([{"lossless": True}] if lossless else []) + [{"quality": q} for q in (95, 92, 88)]
            while True:
                for option in options:
                    content = _webp(image, **option, **extra)
                    if len(content) <= ARTWORK_BYTES:
                        return content, "image/webp"
                image = image.resize((image.width * 4 // 5, image.height * 4 // 5), Image.Resampling.LANCZOS)
    except Exception as error:
        raise ValidationError("Image illisible. Formats acceptés : PNG, JPEG, WebP.") from error


def thumbnail_of(content, side):
    """Copie réduite d'une image déjà contrôlée (contenu WebP)."""
    with Image.open(io.BytesIO(content), formats=["WEBP"]) as image:
        profile = image.info.get("icc_profile")
        image.thumbnail((side, side), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        image.save(output, "WEBP", quality=90, **({"icc_profile": profile} if profile else {}))
    return output.getvalue(), "image/webp"


def prepare_pdf(upload):
    data = _read(upload)
    if not data.startswith(b"%PDF-"):
        raise ValidationError("Ce fichier doit être un PDF.")
    return data, "application/pdf"


def _store(prepared):
    content, content_type = prepared
    return Media.objects.create(content=content, content_type=content_type)


def store_image(upload):
    return _store(prepare_image(upload))


def store_pdf(upload):
    return _store(prepare_pdf(upload))
