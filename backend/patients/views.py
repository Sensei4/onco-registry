from rest_framework import viewsets
from .models import Patient, AmbulatoryCard, Diagnosis, Visit
from .serializers import (
    PatientSerializer,
    AmbulatoryCardSerializer,
    DiagnosisSerializer,
    VisitSerializer,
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


class VisitViewSet(viewsets.ModelViewSet):
    queryset = Visit.objects.all()
    serializer_class = VisitSerializer