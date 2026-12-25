from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.db import connection
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.auth import get_user_model
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


def health(request):
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
    return JsonResponse({"status": "ok"})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    u = request.user
    return Response({
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "tenant": u.tenant_id,
        "role": u.role,
    })

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health),
    path("api/", include("patients.urls")),
    path("api/", include("treatments.urls")),
    path("api/", include("diagnostics.urls")),
    path("api/", include("hospitalization.urls")),
    path("api/", include("reporting.urls")),
    path("api/auth/token/", TokenObtainPairView.as_view()),
    path("api/auth/token/refresh/", TokenRefreshView.as_view()),
    path("api/auth/me/", me),
    path("api/", include("directories.urls")),
    path("api/", include("medications.urls")),
]