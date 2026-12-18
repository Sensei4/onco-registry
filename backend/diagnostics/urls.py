from rest_framework.routers import DefaultRouter
from .views import HistologyReportViewSet, DiagnosticStudyViewSet

router = DefaultRouter()
router.register("histology-reports", HistologyReportViewSet)
router.register("diagnostic-studies", DiagnosticStudyViewSet)

urlpatterns = router.urls