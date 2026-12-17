from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Onco", {"fields": ("tenant", "role", "ldap_dn")}),
    )
    list_display = ("username", "email", "tenant", "role", "is_active")