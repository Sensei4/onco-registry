from django.contrib import admin
from .models import Patient, AmbulatoryCard, Diagnosis, Visit, Appointment


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("last_name", "first_name", "birth_date", "gender", "tenant", "is_deceased")
    search_fields = ("last_name", "first_name", "national_id", "insurance_number")
    list_filter = ("tenant", "gender", "is_deceased")


@admin.register(AmbulatoryCard)
class AmbulatoryCardAdmin(admin.ModelAdmin):
    list_display = ("card_number", "patient", "registration_date", "facility", "is_active")
    search_fields = ("card_number", "patient__last_name", "patient__first_name")


@admin.register(Diagnosis)
class DiagnosisAdmin(admin.ModelAdmin):
    list_display = ("patient", "icd_code", "stage", "diagnosis_date", "is_primary")
    search_fields = ("icd_code", "icd_title", "patient__last_name")
    list_filter = ("stage", "is_primary")


@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "visit_date", "icd_code")
    search_fields = ("patient__last_name", "icd_code")

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "scheduled_at", "status", "tenant")
    list_filter = ("status", "tenant", "doctor")
    search_fields = ("patient__last_name", "patient__first_name")