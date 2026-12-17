from rest_framework import serializers
from .models import Treatment, ChemotherapyCourse


class ChemotherapyCourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChemotherapyCourse
        fields = "__all__"


class TreatmentSerializer(serializers.ModelSerializer):
    chemo_courses = ChemotherapyCourseSerializer(many=True, read_only=True)

    class Meta:
        model = Treatment
        fields = "__all__"