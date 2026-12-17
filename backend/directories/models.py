from django.db import models


class Facility(models.Model):
    """ЛПУ / филиал внутри тенанта."""
    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="facilities")
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ("tenant", "code")
        ordering = ["name"]

    def __str__(self):
        return self.name


class Department(models.Model):
    facility = models.ForeignKey(Facility, on_delete=models.CASCADE, related_name="departments")
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Doctor(models.Model):
    tenant = models.ForeignKey("core.Tenant", on_delete=models.CASCADE, related_name="doctors")
    user = models.OneToOneField("accounts.User", null=True, blank=True, on_delete=models.SET_NULL)
    full_name = models.CharField(max_length=255)
    specialty = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["full_name"]

    def __str__(self):
        return self.full_name