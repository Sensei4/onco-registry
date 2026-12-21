from django.urls import path
from . import views

urlpatterns = [
    path("reports/registry-summary/", views.registry_summary),
    path("reports/diagnoses-by-stage/", views.diagnoses_by_stage),
    path("reports/treatments-summary/", views.treatments_summary),
    path("reports/hospitalization-summary/", views.hospitalization_summary),
    path("reports/histology-summary/", views.histology_summary),
    path("reports/registry-summary.xlsx", views.registry_summary_xlsx),
    path("reports/registry-summary.pdf", views.registry_summary_pdf),
]