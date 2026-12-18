from rest_framework import viewsets
from .models import HistologyReport, DiagnosticStudy
from .serializers import HistologyReportSerializer, DiagnosticStudySerializer


class HistologyReportViewSet(viewsets.ModelViewSet):
    queryset = HistologyReport.objects.all()
    serializer_class = HistologyReportSerializer
    filterset_fields = ["tenant", "grade", "patient", "facility"]
    search_fields = ["patient__last_name", "patient__first_name", "morphology_code", "conclusion"]
    ordering_fields = ["sample_date"]


class DiagnosticStudyViewSet(viewsets.ModelViewSet):
    queryset = DiagnosticStudy.objects.all()
    serializer_class = DiagnosticStudySerializer
    filterset_fields = ["tenant", "study_type", "status", "patient", "facility"]
    search_fields = ["patient__last_name", "patient__first_name", "result"]
    ordering_fields = ["ordered_date"]