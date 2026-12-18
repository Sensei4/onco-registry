from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.db import connection


def health(request):
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health),
    path("api/", include("patients.urls")),
    path("api/", include("treatments.urls")),
    path("api/", include("diagnostics.urls")),
    path("api/", include("hospitalization.urls")),
    path("api/", include("reporting.urls")),
]