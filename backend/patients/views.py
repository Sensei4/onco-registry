from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from core.views import TenantScopedModelViewSet
from .icd_client import search_icd11
from .models import Patient, AmbulatoryCard, Diagnosis, Visit, Appointment
from .serializers import (
    PatientSerializer,
    AmbulatoryCardSerializer,
    DiagnosisSerializer,
    VisitSerializer,
    AppointmentSerializer,
)


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    search_fields = ["last_name", "first_name", "national_id"]
    filterset_fields = ["tenant", "gender", "is_deceased"]


class AmbulatoryCardViewSet(viewsets.ModelViewSet):
    queryset = AmbulatoryCard.objects.all()
    serializer_class = AmbulatoryCardSerializer


class DiagnosisViewSet(TenantScopedModelViewSet):
    queryset = Diagnosis.objects.all()
    serializer_class = DiagnosisSerializer
    filterset_fields = ["patient", "stage", "is_primary"]
    # у Diagnosis нет tenant напрямую — фильтруем через patient__tenant
    tenant_field = "patient__tenant"

class VisitViewSet(TenantScopedModelViewSet):
    queryset = Visit.objects.all()
    serializer_class = VisitSerializer
    filterset_fields = ["patient"]
    tenant_field = "patient__tenant"

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    filterset_fields = ["status", "doctor", "tenant", "patient", "department"]
    ordering_fields = ["scheduled_at"]

@api_view(["GET"])
@permission_classes([AllowAny])
def icd11_search(request):
    q = request.query_params.get("q", "").strip()
    if not q:
        return Response({"results": []})
    try:
        data = search_icd11(q)
    except Exception as e:
        return Response({"error": str(e)}, status=502)
    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def patient_data_export(request, pk):
    try:
        p = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)
    data = {
        "patient": PatientSerializer(p).data,
        "ambulatory_card": None,
        "diagnoses": DiagnosisSerializer(p.diagnoses.all(), many=True).data,
        "visits": VisitSerializer(p.visits.all(), many=True).data,
        "appointments": AppointmentSerializer(p.appointments.all(), many=True).data,
    }
    if hasattr(p, "ambulatory_card"):
        data["ambulatory_card"] = AmbulatoryCardSerializer(p.ambulatory_card).data
    return Response(data)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def patient_data_delete(request, pk):
    try:
        p = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)
    p.delete()
    return Response(status=204)