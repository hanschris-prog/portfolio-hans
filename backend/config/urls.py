from django.conf import settings
from django.contrib import admin
from django.urls import path

from portfolio import views

urlpatterns = [
    path("api/content", views.content),
    path("api/galerie", views.gallery),
    path("api/media/<uuid:pk>", views.media_file),
    path("api/contact", views.contact),
    path(f"{settings.ADMIN_PATH}/", admin.site.urls),
]
