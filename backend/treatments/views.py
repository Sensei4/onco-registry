from rest_framework import viewsets
from .models import Treatment, ChemotherapyCourse
from .serializers import TreatmentSerializer, ChemotherapyCourseSerializer


class TreatmentViewSet(viewsets.ModelViewSet):
    queryset = Treatment.objects.prefetch_related("chemo_courses").all()
    serializer_class = TreatmentSerializer
    filterset_fields = ["treatment_type", "intent", "status", "tenant", "facility", "patient"]
    search_fields = ["patient__last_name", "patient__first_name", "notes"]
    ordering_fields = ["start_date", "created_at"]


class ChemotherapyCourseViewSet(viewsets.ModelViewSet):
    queryset = ChemotherapyCourse.objects.all()
    serializer_class = ChemotherapyCourseSerializer
    filterset_fields = ["status", "treatment"]
    ordering_fields = ["course_number", "start_date"]