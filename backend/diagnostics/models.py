from django.db import models


class HistologyReport(models.Model):
    GRADE_CHOICES = [
        ("G1", "G1 - Well differentiated"),
        ("G2", "G2 - Moderately differentiated"),
        ("G3", "G3 - Poorly differentiated"),
        ("G4", "G4 - Undifferentiated"),
        ("UNK", "Unknown"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="histology_reports")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="histology_reports")
    diagnosis = models.ForeignKey("patients.Diagnosis", null=True, blank=True, on_delete=models.SET_NULL, related_name="histology_reports")
    sample_date = models.DateField()
    report_date = models.DateField(null=True, blank=True)
    specimen = models.CharField(max_length=255, blank=True)  # biopsy, resection, etc.
    conclusion = models.TextField(blank=True)
    morphology_code = models.CharField(max_length=50, blank=True)  # ICD-O-3 morphology
    grade = models.CharField(max_length=10, choices=GRADE_CHOICES, default="UNK")
    pathologist = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL, related_name="histology_reports")
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-sample_date"]
        indexes = [
            models.Index(fields=["morphology_code"]),
            models.Index(fields=["sample_date"]),
        ]

    def __str__(self):
        return f"Histology {self.sample_date} - {self.patient}"


class DiagnosticStudy(models.Model):
    STUDY_TYPE_CHOICES = [
        ("ct", "CT"),
        ("mri", "MRI"),
        ("pet", "PET"),
        ("us", "Ultrasound"),
        ("xray", "X-ray"),
        ("lab", "Laboratory"),
        ("biopsy", "Biopsy"),
        ("endoscopy", "Endoscopy"),
        ("other", "Other"),
    ]
    STATUS_CHOICES = [
        ("ordered", "Ordered"),
        ("scheduled", "Scheduled"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="diagnostic_studies")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="diagnostic_studies")
    diagnosis = models.ForeignKey("patients.Diagnosis", null=True, blank=True, on_delete=models.SET_NULL, related_name="diagnostic_studies")
    study_type = models.CharField(max_length=20, choices=STUDY_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="ordered")
    ordered_date = models.DateField()
    performed_date = models.DateField(null=True, blank=True)
    result = models.TextField(blank=True)
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-ordered_date"]
        indexes = [
            models.Index(fields=["study_type"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"{self.get_study_type_display()} ({self.status}) - {self.patient}"