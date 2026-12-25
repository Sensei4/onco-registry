from django.contrib import admin
from .models import DrugGroup, Drug, MedicationPrescription, MedicationDispense


@admin.register(DrugGroup)
class DrugGroupAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active")
    search_fields = ("name",)


@admin.register(Drug)
class DrugAdmin(admin.ModelAdmin):
    list_display = ("name", "group", "unit", "is_active")
    list_filter = ("group", "is_active")
    search_fields = ("name",)


class MedicationDispenseInline(admin.TabularInline):
    model = MedicationDispense
    extra = 0


@admin.register(MedicationPrescription)
class MedicationPrescriptionAdmin(admin.ModelAdmin):
    list_display = ("patient", "drug", "start_date", "is_active", "tenant")
    list_filter = ("is_active", "drug__group", "tenant")
    search_fields = ("patient__last_name", "patient__first_name", "drug__name")
    inlines = [MedicationDispenseInline]


@admin.register(MedicationDispense)
class MedicationDispenseAdmin(admin.ModelAdmin):
    list_display = ("prescription", "dispense_date", "dosage", "quantity")
    list_filter = ("dispense_date",)
    search_fields = ("prescription__patient__last_name", "prescription__drug__name")