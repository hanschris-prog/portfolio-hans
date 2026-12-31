"""API publique : lecture du contenu affiché sur le site, et réception des messages de contact."""

import hashlib
import json
import os
from datetime import timedelta

from django.conf import settings
from django.core.exceptions import ValidationError
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.text import slugify
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_safe

from . import models

# Limites anti-spam du formulaire de contact.
CONTACT_MAX_BODY = 20_000
CONTACT_PER_SENDER_PER_HOUR = 5
CONTACT_PER_DAY = 200


def visible(model):
    return model.objects.filter(published=True)


def file_url(media_id):
    return f"/api/media/{media_id}" if media_id else None


def site_settings():
    s = models.SiteSettings.objects.first()
    if s is None:
        return None
    return {
        "heroText": s.hero_text,
        "typewriterWords": [w.strip() for w in s.typewriter_words.splitlines() if w.strip()],
        "whatsapp": s.whatsapp,
        "email": s.email,
        "phone": s.phone,
        "address": s.address,
        "linkedin": s.linkedin,
        "instagram": s.instagram,
        "facebook": s.facebook,
        "cvUrl": file_url(s.cv_id),
    }


@require_safe
def content(request):
    response = JsonResponse(
        {
            "settings": site_settings(),
            "projects": [
                {"id": str(p.pk), "title": p.title, "subtitle": p.subtitle, "category": p.category,
                 "description": p.description,
                 "thumbnail": file_url(p.image_id), "prototypeUrl": p.prototype_url or None,
                 "documentUrl": file_url(p.document_id),
                 "gallery": [file_url(i.image_id) for i in p.gallery.all() if i.image_id]}
                for p in visible(models.Project).prefetch_related("gallery")
            ],
            "experiences": [
                {"role": e.role, "duration": e.duration, "period": e.period, "description": e.description,
                 "logo": file_url(e.image_id), "logoAlt": e.company, "onLightCard": e.on_light_card,
                 "largeLogo": e.large_logo}
                for e in visible(models.Experience)
            ],
            "services": [
                {"number": f"{i:02d}", "title": s.title, "tag": s.tag, "description": s.description}
                for i, s in enumerate(visible(models.Service), 1)
            ],
            "testimonials": [
                {"name": t.name, "role": t.role, "location": t.location, "quote": t.quote,
                 "avatar": file_url(t.image_id)}
                for t in visible(models.Testimonial)
            ],
            "strengths": [{"label": s.label, "icon": s.icon} for s in visible(models.Strength)],
            "skills": [s.label for s in visible(models.Skill)],
            "stats": [
                {"value": s.value, "suffix": s.suffix, "label": s.label, "labelMobile": s.label_mobile or s.label}
                for s in visible(models.Stat)
            ],
        }
    )
    # Une modification apparaît sur le site au bout d'une minute au plus.
    response["Cache-Control"] = "public, max-age=0, s-maxage=60"
    return response


@require_safe
def gallery(request):
    """Œuvres de la galerie. Séparé de /api/content pour ne pas alourdir la page d'accueil."""
    works = visible(models.Artwork).filter(image__isnull=False)
    response = JsonResponse({"works": [
        {"id": str(a.pk), "title": a.title, "category": a.category, "project": a.project, "description": a.description,
         "year": a.year, "image": file_url(a.image_id), "thumbnail": file_url(a.thumbnail_id or a.image_id)}
        for a in works
    ]})
    response["Cache-Control"] = "public, max-age=0, s-maxage=60"
    return response


@require_safe
def media_file(request, pk):
    media = get_object_or_404(models.Media, pk=pk)
    response = HttpResponse(bytes(media.content), content_type=media.content_type)
    # Un nouvel envoi crée une nouvelle adresse : ce fichier ne change donc jamais.
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    response["X-Content-Type-Options"] = "nosniff"
    if media.content_type == "application/pdf":
        project = models.Project.objects.filter(document_id=media.pk).first()
        if project:
            # Une charte se consulte dans le navigateur ; le CV, lui, se télécharge.
            response["Content-Disposition"] = f'inline; filename="{slugify(project.title) or "document"}.pdf"'
        else:
            response["Content-Disposition"] = 'attachment; filename="CV-Hans-Dossou.pdf"'
    return response


def sender_hash(request):
    if os.environ.get("VERCEL"):
        # Vercel réécrit cet en-tête avec l'adresse réelle du visiteur.
        address = request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")[0].strip()
    else:
        address = request.META.get("REMOTE_ADDR", "")
    return hashlib.sha256(f"{settings.SECRET_KEY}:{address}".encode()).hexdigest()


def text(data, key, limit):
    value = data.get(key, "")
    return value.strip()[:limit] if isinstance(value, str) else ""


# Pas de jeton CSRF : la vue n'utilise ni session ni cookie, elle ne fait qu'enregistrer un message.
@csrf_exempt
@require_POST
def contact(request):
    if len(request.body) > CONTACT_MAX_BODY:
        return JsonResponse({"ok": False}, status=413)
    try:
        data = json.loads(request.body)
    except ValueError:
        return JsonResponse({"ok": False}, status=400)
    if not isinstance(data, dict):
        return JsonResponse({"ok": False}, status=400)

    sender = sender_hash(request)
    now = timezone.now()
    recent = models.ContactMessage.objects.filter(created__gte=now - timedelta(hours=1), sender_hash=sender)
    today = models.ContactMessage.objects.filter(created__gte=now - timedelta(days=1))
    if recent.count() >= CONTACT_PER_SENDER_PER_HOUR or today.count() >= CONTACT_PER_DAY:
        return JsonResponse({"ok": False}, status=429)

    message = models.ContactMessage(
        name=text(data, "nom_complet", 120),
        email=text(data, "email", 200),
        phone=text(data, "phone", 40),
        subject=text(data, "objet", 200),
        message=text(data, "message", 5000),
        sender_hash=sender,
    )
    try:
        message.full_clean()
    except ValidationError:
        return JsonResponse({"ok": False}, status=400)
    message.save()
    return JsonResponse({"ok": True}, status=201)
