from django.db import models


class DrugGroup(models.Model):
    """Группа препаратов (глобальный справочник)."""
    name = models.CharField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Drug(models.Model):
    """Препарат (глобальный справочник)."""
    group = models.ForeignKey(DrugGroup, on_delete=models.CASCADE, related_name="drugs")
    name = models.CharField(max_length=255)
    unit = models.CharField(max_length=50, default="мг")  # мг, таблетки, ампулы и т.п.
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        unique_together = ("group", "name")

    def __str__(self):
        return f"{self.name} ({self.unit})"


class MedicationPrescription(models.Model):
    """Назначение препарата пациенту."""
    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="medication_prescriptions")
    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="medication_prescriptions")
    drug = models.ForeignKey(Drug, on_delete=models.PROTECT, related_name="prescriptions")
    start_date = models.DateField()
    regimen = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-start_date"]
        indexes = [
            models.Index(fields=["start_date"]),
            models.Index(fields=["is_active"]),
        ]

    def __str__(self):
        return f"{self.patient} — {self.drug.name} ({self.start_date})"


class MedicationDispense(models.Model):
    """Выдача препарата в рамках назначения."""
    prescription = models.ForeignKey(MedicationPrescription, on_delete=models.CASCADE, related_name="dispenses")
    dispense_date = models.DateField()
    dosage = models.CharField(max_length=100, blank=True)  # свободный текст: "200 мг", "1 таблетка"
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-dispense_date"]

    def __str__(self):
        return f"Dispense {self.dispense_date} — {self.prescription.drug.name}"