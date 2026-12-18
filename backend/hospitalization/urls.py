from rest_framework.routers import DefaultRouter
from .views import HospitalizationViewSet, WaitingListEntryViewSet

router = DefaultRouter()
router.register("hospitalizations", HospitalizationViewSet)
router.register("waiting-list", WaitingListEntryViewSet)

urlpatterns = router.urls