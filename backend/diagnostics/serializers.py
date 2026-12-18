from rest_framework import serializers
from .models import HistologyReport, DiagnosticStudy


class HistologyReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = HistologyReport
        fields = "__all__"


class DiagnosticStudySerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosticStudy
        fields = "__all__"