from rest_framework import viewsets


class TenantScopedModelViewSet(viewsets.ModelViewSet):
    """
    ViewSet, который:
    - фильтрует queryset по tenant пользователя (если не суперпользователь);
    - при создании подставляет tenant, если поле есть.
    """
    tenant_field = "tenant"

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_superuser:
            return qs
        tenant = getattr(user, "tenant", None)
        if tenant is None:
            return qs.none()
        return qs.filter(**{self.tenant_field: tenant})

    def perform_create(self, serializer):
        user = self.request.user
        tenant = getattr(user, "tenant", None)
        if tenant and self.tenant_field in serializer.fields:
            serializer.save(**{self.tenant_field: tenant})
        else:
            serializer.save()