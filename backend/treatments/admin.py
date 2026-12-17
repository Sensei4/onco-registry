from django.contrib import admin
from .models import Treatment, ChemotherapyCourse


class ChemotherapyCourseInline(admin.TabularInline):
    model = ChemotherapyCourse
    extra = 0


@admin.register(Treatment)
class TreatmentAdmin(admin.ModelAdmin):
    list_display = ("patient", "treatment_type", "intent", "status", "start_date", "facility")
    list_filter = ("treatment_type", "intent", "status", "tenant", "facility")
    search_fields = ("patient__last_name", "patient__first_name", "notes")
    inlines = [ChemotherapyCourseInline]


@admin.register(ChemotherapyCourse)
class ChemotherapyCourseAdmin(admin.ModelAdmin):
    list_display = ("treatment", "course_number", "regimen", "start_date", "end_date", "status")
    list_filter = ("status",)
    search_fields = ("regimen", "treatment__patient__last_name")