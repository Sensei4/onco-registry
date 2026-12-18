from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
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


class DiagnosisViewSet(viewsets.ModelViewSet):
    queryset = Diagnosis.objects.all()
    serializer_class = DiagnosisSerializer
    filterset_fields = ["patient", "stage", "is_primary"]


class VisitViewSet(viewsets.ModelViewSet):
    queryset = Visit.objects.all()
    serializer_class = VisitSerializer
    filterset_fields = ["patient"]

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    filterset_fields = ["status", "doctor", "tenant", "patient"]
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