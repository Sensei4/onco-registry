from rest_framework import viewsets
from .models import Hospitalization, WaitingListEntry
from .serializers import HospitalizationSerializer, WaitingListEntrySerializer


class HospitalizationViewSet(viewsets.ModelViewSet):
    queryset = Hospitalization.objects.all()
    serializer_class = HospitalizationSerializer
    filterset_fields = ["tenant", "status", "department", "facility", "patient"]
    search_fields = ["patient__last_name", "patient__first_name", "bed_number"]
    ordering_fields = ["admission_date", "discharge_date"]


class WaitingListEntryViewSet(viewsets.ModelViewSet):
    queryset = WaitingListEntry.objects.all()
    serializer_class = WaitingListEntrySerializer
    filterset_fields = ["tenant", "status", "priority", "department", "facility", "patient"]
    search_fields = ["patient__last_name", "patient__first_name"]
    ordering_fields = ["requested_date", "priority"]