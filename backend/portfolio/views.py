"""API publique en lecture seule : ne renvoie que ce qui est affiché sur le site."""

from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_safe

from . import models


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
                 "thumbnail": file_url(p.image_id), "prototypeUrl": p.prototype_url or None}
                for p in visible(models.Project)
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
def media_file(request, pk):
    media = get_object_or_404(models.Media, pk=pk)
    response = HttpResponse(bytes(media.content), content_type=media.content_type)
    # Un nouvel envoi crée une nouvelle adresse : ce fichier ne change donc jamais.
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    response["X-Content-Type-Options"] = "nosniff"
    if media.content_type == "application/pdf":
        response["Content-Disposition"] = 'attachment; filename="CV-Hans-Dossou.pdf"'
    return response
