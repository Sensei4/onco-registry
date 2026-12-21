from rest_framework.routers import DefaultRouter
from .views import DoctorViewSet, FacilityViewSet, DepartmentViewSet

router = DefaultRouter()
router.register("doctors", DoctorViewSet)
router.register("facilities", FacilityViewSet)
router.register("departments", DepartmentViewSet)

urlpatterns = router.urls