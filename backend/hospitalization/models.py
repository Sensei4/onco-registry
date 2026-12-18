from django.db import models


class Hospitalization(models.Model):
    STATUS_CHOICES = [
        ("planned", "Planned"),
        ("admitted", "Admitted"),
        ("discharged", "Discharged"),
        ("cancelled", "Cancelled"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="hospitalizations")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="hospitalizations")
    department = models.ForeignKey("directories.Department", null=True, blank=True, on_delete=models.SET_NULL)
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL)
    admission_date = models.DateField()
    discharge_date = models.DateField(null=True, blank=True)
    bed_number = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="planned")
    reason = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-admission_date"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["admission_date"]),
        ]

    def __str__(self):
        return f"{self.patient} - {self.admission_date} ({self.status})"


class WaitingListEntry(models.Model):
    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("normal", "Normal"),
        ("high", "High"),
        ("urgent", "Urgent"),
    ]
    STATUS_CHOICES = [
        ("waiting", "Waiting"),
        ("scheduled", "Scheduled"),
        ("admitted", "Admitted"),
        ("cancelled", "Cancelled"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="waiting_list_entries")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="waiting_list_entries")
    department = models.ForeignKey("directories.Department", null=True, blank=True, on_delete=models.SET_NULL)
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default="normal")
    requested_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="waiting")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-requested_date"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["priority"]),
        ]

    def __str__(self):
        return f"{self.patient} - {self.priority} ({self.status})"