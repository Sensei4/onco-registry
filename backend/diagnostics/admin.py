from django.contrib import admin
from .models import HistologyReport, DiagnosticStudy


@admin.register(HistologyReport)
class HistologyReportAdmin(admin.ModelAdmin):
    list_display = ("patient", "sample_date", "morphology_code", "grade", "pathologist")
    list_filter = ("grade", "tenant", "facility")
    search_fields = ("patient__last_name", "patient__first_name", "morphology_code", "conclusion")


@admin.register(DiagnosticStudy)
class DiagnosticStudyAdmin(admin.ModelAdmin):
    list_display = ("patient", "study_type", "status", "ordered_date", "performed_date", "facility")
    list_filter = ("study_type", "status", "tenant", "facility")
    search_fields = ("patient__last_name", "patient__first_name", "result")