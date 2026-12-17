from rest_framework import serializers
from .models import Patient, AmbulatoryCard, Diagnosis, Visit


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = "__all__"


class AmbulatoryCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = AmbulatoryCard
        fields = "__all__"


class DiagnosisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diagnosis
        fields = "__all__"


class VisitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Visit
        fields = "__all__"