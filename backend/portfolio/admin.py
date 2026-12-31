from django import forms
from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.http import JsonResponse
from django.template.response import TemplateResponse
from django.urls import path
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


class BulkImageForm(forms.Form):
    project = forms.CharField(max_length=80, error_messages={"required": "Indiquez le nom du projet."})
    category = forms.ChoiceField(choices=models.Artwork.CATEGORIES)
    year = forms.IntegerField(required=False, min_value=1990, max_value=2100)
    number = forms.IntegerField(min_value=1, max_value=999)
    image = forms.FileField()

    def clean_image(self):
        return media.prepare_artwork(self.cleaned_data["image"])


class GroupForm(forms.Form):
    project = forms.CharField(label="Projet", max_length=80, required=False, help_text="Vide : ne change pas.")
    category = forms.ChoiceField(
        label="Type", required=False, choices=[("", "— ne pas changer —"), *models.Artwork.CATEGORIES],
    )

    def clean(self):
        data = super().clean()
        if not data.get("project") and not data.get("category"):
            raise forms.ValidationError("Indiquez un projet ou un type.")
        return data


@admin.register(models.Artwork)
class ArtworkAdmin(ImageAdmin):
    form = upload_form(models.Artwork, "image", "Nouvelle image", media.prepare_artwork, required=True)
    list_display = ["miniature", "__str__", "project", "category", "featured", "order", "published"]
    list_display_links = ["miniature", "__str__"]
    list_editable = ["category", "featured", "order", "published"]
    list_filter = ["project", "category", "featured", "published"]
    search_fields = ["title", "project", "description"]
    list_per_page = 50
    save_on_top = True
    actions = ["change_group"]

    @admin.action(description="Changer le projet ou le type des œuvres cochées", permissions=["change"])
    def change_group(self, request, queryset):
        applied = "apply" in request.POST
        form = GroupForm(request.POST if applied else None)
        if applied and form.is_valid():
            changes = {name: value for name, value in form.cleaned_data.items() if value}
            count = queryset.update(**changes)
            self.message_user(request, f"{count} œuvre(s) modifiée(s).")
            return None
        context = {
            **self.admin_site.each_context(request), "opts": self.opts, "title": "Changer le projet ou le type",
            "form": form, "works": queryset, "selected": request.POST.getlist("_selected_action"),
            "select_across": request.POST.get("select_across", "0"),
        }
        return TemplateResponse(request, "admin/portfolio/artwork/change_group.html", context)

    @admin.display(description="aperçu")
    def miniature(self, obj):
        return format_html('<img src="{}" style="max-height:52px">', obj.thumbnail.url) if obj.thumbnail else "—"

    def get_urls(self):
        bulk = path("lot/", self.admin_site.admin_view(self.bulk_view), name="portfolio_artwork_bulk")
        return [bulk, *super().get_urls()]

    def bulk_view(self, request):
        """Plusieurs images d'un même projet. La page les envoie une par une (limite de Vercel)."""
        if not self.has_add_permission(request):
            raise PermissionDenied
        if request.method == "POST":
            form = BulkImageForm(request.POST, request.FILES)
            if not form.is_valid():
                return JsonResponse({"ok": False, "error": " ".join(e for errors in form.errors.values() for e in errors)}, status=400)
            data = form.cleaned_data
            content, content_type = data["image"]
            work = models.Artwork(
                title=f"{data['project'][:110]} {data['number']}", project=data["project"],
                category=data["category"], year=data["year"],
                image=models.Media.objects.create(content=content, content_type=content_type),
            )
            self.make_thumbnail(work)
            work.save()
            self.log_addition(request, work, "Ajout par lot")
            return JsonResponse({"ok": True}, status=201)
        context = {
            **self.admin_site.each_context(request), "opts": self.opts, "title": "Ajouter plusieurs images",
            "categories": [c for c, _ in models.Artwork.CATEGORIES],
            "projects": models.Artwork.objects.exclude(project="").values_list("project", flat=True).distinct().order_by("project"),
        }
        return TemplateResponse(request, "admin/portfolio/artwork/bulk.html", context)

    def make_thumbnail(self, obj):
        content, content_type = media.thumbnail_of(bytes(obj.image.content), THUMBNAIL_SIDE)
        obj.thumbnail = models.Media.objects.create(content=content, content_type=content_type)

    def save_model(self, request, obj, form, change):
        if form.cleaned_data.get("new_image") or not obj.thumbnail_id:
            self.make_thumbnail(obj)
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
