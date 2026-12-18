from django.contrib import admin
from .models import Hospitalization, WaitingListEntry


@admin.register(Hospitalization)
class HospitalizationAdmin(admin.ModelAdmin):
    list_display = ("patient", "admission_date", "discharge_date", "department", "status", "bed_number")
    list_filter = ("status", "tenant", "department", "facility")
    search_fields = ("patient__last_name", "patient__first_name", "bed_number")


@admin.register(WaitingListEntry)
class WaitingListEntryAdmin(admin.ModelAdmin):
    list_display = ("patient", "priority", "requested_date", "department", "status")
    list_filter = ("priority", "status", "tenant", "department")
    search_fields = ("patient__last_name", "patient__first_name")