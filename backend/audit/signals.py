from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.apps import apps
from .models import AuditLog

AUDITED_MODELS = [
    ("patients", "Patient"),
    ("patients", "Diagnosis"),
    ("patients", "Visit"),
    ("patients", "Appointment"),
    ("treatments", "Treatment"),
    ("treatments", "ChemotherapyCourse"),
    ("diagnostics", "HistologyReport"),
    ("diagnostics", "DiagnosticStudy"),
    ("hospitalization", "Hospitalization"),
    ("hospitalization", "WaitingListEntry"),
]


def _log(action, instance, user=None):
    tenant_id = getattr(instance, "tenant_id", None)
    if tenant_id is None and hasattr(instance, "patient"):
        tenant_id = getattr(instance.patient, "tenant_id", None)
    AuditLog.objects.create(
        tenant_id=tenant_id,
        user=user,
        action=action,
        entity=instance.__class__.__name__,
        entity_id=str(instance.pk),
    )


@receiver(post_save)
def on_save(sender, instance, created, **kwargs):
    for app_label, model_name in AUDITED_MODELS:
        if sender._meta.app_label == app_label and sender._meta.object_name == model_name:
            _log("create" if created else "update", instance)
            break


@receiver(post_delete)
def on_delete(sender, instance, **kwargs):
    for app_label, model_name in AUDITED_MODELS:
        if sender._meta.app_label == app_label and sender._meta.object_name == model_name:
            _log("delete", instance)
            break