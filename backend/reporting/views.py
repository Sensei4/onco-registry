from django.db.models import Count
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from patients.models import Patient, Diagnosis
from treatments.models import Treatment
from hospitalization.models import Hospitalization, WaitingListEntry
from diagnostics.models import HistologyReport
from .exporters import export_xlsx
from .exporters import export_xlsx, export_pdf


@api_view(["GET"])
@permission_classes([AllowAny])
def registry_summary(request):
    tenant_id = request.query_params.get("tenant")
    qs = Patient.objects.all()
    if tenant_id:
        qs = qs.filter(tenant_id=tenant_id)
    data = {
        "total_patients": qs.count(),
        "by_gender": list(qs.values("gender").annotate(count=Count("id"))),
        "deceased": qs.filter(is_deceased=True).count(),
    }
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def diagnoses_by_stage(request):
    qs = Diagnosis.objects.all()
    data = list(qs.values("stage").annotate(count=Count("id")).order_by("stage"))
    return Response({"by_stage": data})


@api_view(["GET"])
@permission_classes([AllowAny])
def treatments_summary(request):
    qs = Treatment.objects.all()
    data = {
        "total": qs.count(),
        "by_type": list(qs.values("treatment_type").annotate(count=Count("id"))),
        "by_intent": list(qs.values("intent").annotate(count=Count("id"))),
        "by_status": list(qs.values("status").annotate(count=Count("id"))),
    }
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def hospitalization_summary(request):
    return Response({
        "hospitalizations": list(
            Hospitalization.objects.values("status").annotate(count=Count("id"))
        ),
        "waiting_list": list(
            WaitingListEntry.objects.values("status", "priority").annotate(count=Count("id"))
        ),
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def histology_summary(request):
    return Response({
        "by_grade": list(HistologyReport.objects.values("grade").annotate(count=Count("id"))),
        "by_morphology": list(
            HistologyReport.objects.exclude(morphology_code="")
            .values("morphology_code")
            .annotate(count=Count("id"))
            .order_by("-count")[:20]
        ),
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def registry_summary_xlsx(request):
    qs = Patient.objects.all()
    rows = [
        [p.last_name, p.first_name, p.birth_date, p.gender, p.tenant_id, p.is_deceased]
        for p in qs
    ]
    return export_xlsx(
        "Registry",
        ["Last name", "First name", "Birth date", "Gender", "Tenant", "Deceased"],
        rows,
        filename="registry_summary.xlsx",
    )

@api_view(["GET"])
@permission_classes([AllowAny])
def registry_summary_pdf(request):
    qs = Patient.objects.all()
    rows = [
        [p.last_name, p.first_name, p.birth_date, p.gender, p.tenant_id, p.is_deceased]
        for p in qs
    ]
    return export_pdf(
        "Registry summary",
        ["Last name", "First name", "Birth date", "Gender", "Tenant", "Deceased"],
        rows,
        filename="registry_summary.pdf",
    )