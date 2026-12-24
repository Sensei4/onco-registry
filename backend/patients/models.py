from django.db import models
from django.conf import settings


class Patient(models.Model):
    GENDER_CHOICES = [("M", "Male"), ("F", "Female"), ("O", "Other")]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="patients")
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True)
    birth_date = models.DateField()
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    national_id = models.CharField(max_length=50, blank=True)  # SSN/NHS/аналог
    insurance_number = models.CharField(max_length=50, blank=True)
    phone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    is_deceased = models.BooleanField(default=False)
    deceased_at = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["last_name", "first_name"]
        indexes = [
            models.Index(fields=["last_name", "first_name"]),
            models.Index(fields=["national_id"]),
        ]

    def __str__(self):
        return f"{self.last_name} {self.first_name} ({self.birth_date})"


class AmbulatoryCard(models.Model):
    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="ambulatory_cards")
    patient = models.OneToOneField(Patient, on_delete=models.CASCADE, related_name="ambulatory_card")
    card_number = models.CharField(max_length=50)
    registration_date = models.DateField()
    facility = models.ForeignKey("directories.Facility", null=True, blank=True, on_delete=models.SET_NULL)
    oncocenter = models.ForeignKey("core.Tenant", null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ("tenant", "card_number")
        ordering = ["-registration_date"]

    def __str__(self):
        return f"Card {self.card_number} - {self.patient}"


class Diagnosis(models.Model):
    STAGE_CHOICES = [
        ("0", "Stage 0"),
        ("I", "Stage I"),
        ("II", "Stage II"),
        ("III", "Stage III"),
        ("IV", "Stage IV"),
        ("UNK", "Unknown"),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="diagnoses")
    icd_code = models.CharField(max_length=20)  # ICD-11 / ICD-10 code
    icd_title = models.CharField(max_length=255, blank=True)
    stage = models.CharField(max_length=10, choices=STAGE_CHOICES, default="UNK")
    diagnosis_date = models.DateField()
    is_primary = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    icd11_entity_id = models.CharField(max_length=100, blank=True)
    localization = models.CharField(max_length=255, blank=True)
    tnm_t = models.CharField(max_length=10, blank=True)
    tnm_n = models.CharField(max_length=10, blank=True)
    tnm_m = models.CharField(max_length=10, blank=True)
    histology = models.CharField(max_length=255, blank=True)
    morphology_code = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["-diagnosis_date"]

    def __str__(self):
        return f"{self.icd_code} ({self.stage}) - {self.patient}"


class Visit(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="visits")
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL)
    appointment = models.ForeignKey("Appointment", null=True, blank=True, on_delete=models.SET_NULL, related_name="visits")
    visit_date = models.DateTimeField()
    icd_code = models.CharField(max_length=20, blank=True)
    result = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-visit_date"]

    def __str__(self):
        return f"{self.patient} - {self.visit_date}"

class Appointment(models.Model):
    STATUS_CHOICES = [
        ("scheduled", "Scheduled"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
        ("no_show", "No show"),
    ]

    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="appointments")
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="appointments")
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL)
    department = models.ForeignKey("directories.Department", null=True, blank=True, on_delete=models.SET_NULL, related_name="appointments")
    scheduled_at = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="scheduled")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["scheduled_at"]
        indexes = [
            models.Index(fields=["scheduled_at"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"{self.patient} @ {self.scheduled_at} ({self.status})"

class Consent(models.Model):
    CONSENT_TYPES = [
        ("data_processing", "Data processing"),
        ("research", "Research"),
        ("marketing", "Marketing"),
    ]
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="consents")
    consent_type = models.CharField(max_length=30, choices=CONSENT_TYPES)
    granted = models.BooleanField(default=False)
    granted_at = models.DateTimeField(null=True, blank=True)
    revoked_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-granted_at"]

    def __str__(self):
        return f"{self.consent_type} ({'granted' if self.granted else 'not granted'}) - {self.patient}"

class ScheduleBlock(models.Model):
    """Блокировка слота врачом/кабинетом (отпуск, больничный, обед и т.п.)."""
    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="schedule_blocks")
    doctor = models.ForeignKey("directories.Doctor", null=True, blank=True, on_delete=models.SET_NULL, related_name="schedule_blocks")
    department = models.ForeignKey("directories.Department", null=True, blank=True, on_delete=models.SET_NULL, related_name="schedule_blocks")
    block_date = models.DateField()
    block_time = models.TimeField()
    reason = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-block_date", "-block_time"]
        unique_together = ("doctor", "department", "block_date", "block_time")

    def __str__(self):
        return f"Block {self.block_date} {self.block_time}"