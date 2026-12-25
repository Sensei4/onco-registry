from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from core.views import TenantScopedModelViewSet
from .models import DrugGroup, Drug, MedicationPrescription, MedicationDispense
from .serializers import (
    DrugGroupSerializer, DrugSerializer,
    MedicationPrescriptionSerializer, MedicationDispenseSerializer,
)


class DrugGroupViewSet(viewsets.ModelViewSet):
    queryset = DrugGroup.objects.all()
    serializer_class = DrugGroupSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ["name"]
    ordering_fields = ["name"]


class DrugViewSet(viewsets.ModelViewSet):
    queryset = Drug.objects.select_related("group").all()
    serializer_class = DrugSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ["group", "is_active"]
    search_fields = ["name"]
    ordering_fields = ["name"]


class MedicationPrescriptionViewSet(TenantScopedModelViewSet):
    queryset = MedicationPrescription.objects.select_related("patient", "drug", "drug__group").prefetch_related("dispenses").all()
    serializer_class = MedicationPrescriptionSerializer
    filterset_fields = ["tenant", "patient", "drug", "is_active"]
    search_fields = ["patient__last_name", "patient__first_name", "drug__name", "regimen"]
    ordering_fields = ["start_date", "created_at"]

    def perform_create(self, serializer):
        # tenant подставляется из пользователя, если не передан
        tenant = getattr(self.request.user, "tenant", None)
        if tenant and "tenant" not in serializer.validated_data:
            serializer.save(tenant=tenant)
        else:
            serializer.save()


class MedicationDispenseViewSet(TenantScopedModelViewSet):
    queryset = MedicationDispense.objects.select_related("prescription", "prescription__patient", "prescription__drug").all()
    serializer_class = MedicationDispenseSerializer
    filterset_fields = ["prescription"]
    ordering_fields = ["dispense_date", "created_at"]
    tenant_field = "prescription__tenant"