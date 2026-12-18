from rest_framework import serializers
from .models import Hospitalization, WaitingListEntry


class HospitalizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hospitalization
        fields = "__all__"


class WaitingListEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = WaitingListEntry
        fields = "__all__"