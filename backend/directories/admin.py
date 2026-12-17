from django.contrib import admin
from .models import Facility, Department, Doctor

admin.site.register(Facility)
admin.site.register(Department)
admin.site.register(Doctor)