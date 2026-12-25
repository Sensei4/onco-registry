from rest_framework.routers import DefaultRouter
from .views import (
    DrugGroupViewSet, DrugViewSet,
    MedicationPrescriptionViewSet, MedicationDispenseViewSet,
)

router = DefaultRouter()
router.register("drug-groups", DrugGroupViewSet)
router.register("drugs", DrugViewSet)
router.register("prescriptions", MedicationPrescriptionViewSet)
router.register("dispenses", MedicationDispenseViewSet)

urlpatterns = router.urls