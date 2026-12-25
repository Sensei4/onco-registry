from rest_framework import serializers
from .models import DrugGroup, Drug, MedicationPrescription, MedicationDispense


class DrugGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = DrugGroup
        fields = "__all__"


class DrugSerializer(serializers.ModelSerializer):
    group_name = serializers.CharField(source="group.name", read_only=True)

    class Meta:
        model = Drug
        fields = "__all__"


class MedicationDispenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicationDispense
        fields = "__all__"


class MedicationPrescriptionSerializer(serializers.ModelSerializer):
    drug_name = serializers.CharField(source="drug.name", read_only=True)
    drug_unit = serializers.CharField(source="drug.unit", read_only=True)
    drug_group = serializers.CharField(source="drug.group.name", read_only=True)
    patient_name = serializers.SerializerMethodField()
    dispenses = MedicationDispenseSerializer(many=True, read_only=True)

    class Meta:
        model = MedicationPrescription
        fields = "__all__"
        extra_kwargs = {
            "tenant": {"required": False},
        }

    def get_patient_name(self, obj):
        return f"{obj.patient.last_name} {obj.patient.first_name}"