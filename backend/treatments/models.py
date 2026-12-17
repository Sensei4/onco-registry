from django.db import models


class Treatment(models.Model):
    TYPE_CHOICES = [
        ("chemotherapy", "Chemotherapy"),
        ("radiotherapy", "Radiotherapy"),
        ("surgery", "Surgery"),
        ("hormone", "Hormone therapy"),
        ("targeted", "Targeted therapy"),
        ("immunotherapy", "Immunotherapy"),
        ("other", "Other"),
    ]
    INTENT_CHOICES = [
        ("curative", "Curative"),
        ("adjuvant", "Adjuvant"),
        ("neoadjuvant", "Neoadjuvant"),
        ("palliative", "Palliative"),
        ("diagnostic", "Diagnostic"),
        ("other", "Other"),
    ]
    STATUS_CHOICES = [
        ("planned", "Planned"),
        ("active", "Active"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="treatments")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="treatments")
    diagnosis = models.ForeignKey("patients.Diagnosis", null=True, blank=True, on_delete=models.SET_NULL, related_name="treatments")
    treatment_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    intent = models.CharField(max_length=30, choices=INTENT_CHOICES, default="curative")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="planned")
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    department = models.ForeignKey("directories.Department", null=True, blank=True, on_delete=models.SET_NULL)
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-start_date"]
        indexes = [
            models.Index(fields=["treatment_type"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"{self.treatment_type} ({self.intent}) - {self.patient}"


class ChemotherapyCourse(models.Model):
    treatment = models.ForeignKey(Treatment, on_delete=models.CASCADE, related_name="chemo_courses")
    course_number = models.PositiveIntegerField()
    regimen = models.CharField(max_length=255, blank=True)  # e.g. "FOLFOX"
    drugs = models.JSONField(default=list, blank=True)      # [{"name": "...", "dose": "...", "unit": "..."}]
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Treatment.STATUS_CHOICES, default="planned")
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["course_number"]
        unique_together = ("treatment", "course_number")

    def __str__(self):
        return f"Course {self.course_number} - {self.regimen}"