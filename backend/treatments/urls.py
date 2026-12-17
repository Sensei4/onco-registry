from rest_framework.routers import DefaultRouter
from .views import TreatmentViewSet, ChemotherapyCourseViewSet

router = DefaultRouter()
router.register("treatments", TreatmentViewSet)
router.register("chemo-courses", ChemotherapyCourseViewSet)

urlpatterns = router.urls