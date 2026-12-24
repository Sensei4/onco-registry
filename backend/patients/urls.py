from rest_framework.routers import DefaultRouter
from django.urls import path
from .schedule import schedule_week, schedule_block, schedule_unblock
from .views import icd11_search
from .views import (
    icd11_search, patient_data_export, patient_data_delete,
    PatientViewSet, AmbulatoryCardViewSet, DiagnosisViewSet,
    VisitViewSet, AppointmentViewSet,
)

router = DefaultRouter()
router.register("patients", PatientViewSet)
router.register("ambulatory-cards", AmbulatoryCardViewSet)
router.register("diagnoses", DiagnosisViewSet)
router.register("visits", VisitViewSet)
router.register("appointments", AppointmentViewSet)

urlpatterns = [
    path("icd11/search/", icd11_search),
    path("patients/<int:pk>/export/", patient_data_export),
    path("patients/<int:pk>/delete/", patient_data_delete),
    path("schedule/", schedule_week),
    path("schedule/block/", schedule_block),
    path("schedule/block/<int:block_id>/", schedule_unblock),
] + router.urls