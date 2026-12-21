from django import forms
from django.contrib import admin
from django.utils.html import format_html

from . import media, models


def upload_form(model_class, attribute, label, prepare, required=False):
    """Formulaire avec un champ d'envoi qui remplace le fichier `attribute` du modèle."""

    class Form(forms.ModelForm):
        new_image = forms.FileField(label=label, required=False)

        class Meta:
            model = model_class
            fields = "__all__"

        def clean_new_image(self):
            upload = self.cleaned_data.get("new_image")
            if upload:
                return prepare(upload)
            if required and not getattr(self.instance, f"{attribute}_id"):
                raise forms.ValidationError("Ajoutez une image.")
            return None

        def save(self, commit=True):
            prepared = self.cleaned_data.get("new_image")
            if prepared:
                content, content_type = prepared
                stored = models.Media.objects.create(content=content, content_type=content_type)
                setattr(self.instance, attribute, stored)
            return super().save(commit)

    return Form


class OrderedAdmin(admin.ModelAdmin):
    list_display = ["__str__", "order", "published"]
    list_editable = ["order", "published"]


class ImageAdmin(OrderedAdmin):
    readonly_fields = ["preview"]

    @admin.display(description="image actuelle")
    def preview(self, obj):
        return format_html('<img src="{}" style="max-height:120px">', obj.image.url) if obj and obj.image else "—"


def image_admin(model_class, label):
    admin.site.register(model_class, ImageAdmin, form=upload_form(model_class, "image", label, media.prepare_image, required=True))


image_admin(models.Project, "Nouvelle image")
image_admin(models.Experience, "Nouveau logo")
image_admin(models.Testimonial, "Nouvelle photo")
for model in (models.Service, models.Strength, models.Skill, models.Stat):
    admin.site.register(model, OrderedAdmin)


@admin.register(models.SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    form = upload_form(models.SiteSettings, "cv", "Nouveau CV (PDF)", media.prepare_pdf)

    def has_add_permission(self, request):
        return not models.SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
