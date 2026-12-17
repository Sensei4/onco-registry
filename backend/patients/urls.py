from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import icd11_search
from .views import PatientViewSet, AmbulatoryCardViewSet, DiagnosisViewSet, VisitViewSet, AppointmentViewSet

router = DefaultRouter()
router.register("patients", PatientViewSet)
router.register("ambulatory-cards", AmbulatoryCardViewSet)
router.register("diagnoses", DiagnosisViewSet)
router.register("visits", VisitViewSet)
router.register("appointments", AppointmentViewSet)

urlpatterns = [
    path("icd11/search/", icd11_search),
] + router.urls