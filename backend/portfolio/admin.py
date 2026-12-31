from django import forms
from django.contrib import admin
from django.utils.html import format_html

from . import media, models

admin.site.site_header = "Hans Dossou · Admin"
admin.site.site_title = "Admin portfolio"
admin.site.index_title = "Contenu du portfolio"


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


class ProjectForm(upload_form(models.Project, "image", "Nouvelle image de couverture", media.prepare_image, required=True)):
    new_document = forms.FileField(
        label="Nouveau document PDF (charte graphique, 4 Mo maximum)", required=False,
    )
    remove_document = forms.BooleanField(label="Retirer le PDF actuel", required=False)

    def clean_new_document(self):
        upload = self.cleaned_data.get("new_document")
        return media.prepare_pdf(upload) if upload else None

    def save(self, commit=True):
        prepared = self.cleaned_data.get("new_document")
        if prepared:
            content, content_type = prepared
            self.instance.document = models.Media.objects.create(content=content, content_type=content_type)
        elif self.cleaned_data.get("remove_document"):
            self.instance.document = None
        return super().save(commit)


class ProjectImageInline(admin.TabularInline):
    model = models.ProjectImage
    form = upload_form(models.ProjectImage, "image", "Fichier image", media.prepare_artwork, required=True)
    fields = ["preview", "new_image", "order"]
    readonly_fields = ["preview"]
    extra = 3
    verbose_name_plural = "Galerie (facultatif) : ajoutez 3 images à la fois, puis enregistrez"

    @admin.display(description="image actuelle")
    def preview(self, obj):
        return format_html('<img src="{}" style="max-height:80px">', obj.image.url) if obj and obj.image else "—"


@admin.register(models.Project)
class ProjectAdmin(ImageAdmin):
    form = ProjectForm
    inlines = [ProjectImageInline]
    fields = [
        "title", "subtitle", "description", "category", "prototype_url",
        "new_image", "preview", "new_document", "current_document", "remove_document", "order", "published",
    ]
    readonly_fields = ["preview", "current_document"]

    @admin.display(description="PDF actuel")
    def current_document(self, obj):
        if obj and obj.document_id:
            return format_html('<a href="/api/media/{}" target="_blank">Ouvrir le PDF</a>', obj.document_id)
        return "—"


image_admin(models.Experience, "Nouveau logo")
image_admin(models.Testimonial, "Nouvelle photo")
# Vignette nette pour la salle en 3D (l'original est chargé quand on s'approche d'une œuvre).
THUMBNAIL_SIDE = 1024


@admin.register(models.Artwork)
class ArtworkAdmin(ImageAdmin):
    form = upload_form(models.Artwork, "image", "Nouvelle image", media.prepare_artwork, required=True)
    list_display = ["miniature", "__str__", "category", "featured", "order", "published"]
    list_display_links = ["miniature", "__str__"]
    list_editable = ["category", "featured", "order", "published"]
    list_filter = ["category", "featured", "published"]
    search_fields = ["title", "description"]
    list_per_page = 50
    save_on_top = True

    @admin.display(description="aperçu")
    def miniature(self, obj):
        return format_html('<img src="{}" style="max-height:52px">', obj.thumbnail.url) if obj.thumbnail else "—"

    def save_model(self, request, obj, form, change):
        if form.cleaned_data.get("new_image") or not obj.thumbnail_id:
            content, content_type = media.thumbnail_of(bytes(obj.image.content), THUMBNAIL_SIDE)
            obj.thumbnail = models.Media.objects.create(content=content, content_type=content_type)
        super().save_model(request, obj, form, change)


for model in (models.Service, models.Strength, models.Skill, models.Stat):
    admin.site.register(model, OrderedAdmin)


@admin.register(models.SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    form = upload_form(models.SiteSettings, "cv", "Nouveau CV (PDF)", media.prepare_pdf)

    def has_add_permission(self, request):
        return not models.SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(models.ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "subject", "email", "created", "read"]
    list_filter = ["read", "created"]
    search_fields = ["name", "email", "subject", "message"]
    date_hierarchy = "created"
    fields = ["name", "email", "phone", "subject", "message", "created", "read"]
    readonly_fields = ["name", "email", "phone", "subject", "message", "created"]
    actions = ["mark_read", "mark_unread"]

    def has_add_permission(self, request):
        return False

    def change_view(self, request, object_id, form_url="", extra_context=None):
        # Ouvrir un message le marque comme lu.
        if request.method == "GET" and str(object_id).isdigit():
            models.ContactMessage.objects.filter(pk=object_id, read=False).update(read=True)
        return super().change_view(request, object_id, form_url, extra_context)

    @admin.action(description="Marquer comme lus")
    def mark_read(self, request, queryset):
        queryset.update(read=True)

    @admin.action(description="Marquer comme non lus")
    def mark_unread(self, request, queryset):
        queryset.update(read=False)
