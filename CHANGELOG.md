# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- Project skeleton and Docker Compose (PostgreSQL, Redis)
- Django 5 + DRF backend, healthcheck
- Multi-tenant core: Tenant, custom User, AuditLog
- Directories: Facility, Department, Doctor
- Patients: Patient, AmbulatoryCard, Diagnosis, Visit
- Appointments and doctor schedule API
- ICD-11 client and extended diagnosis fields (in progress)

## [0.0.1] - 2026-12-17

### Added
- Initial repository structure and infrastructure.

## [0.1.0] - 2026-12-21

### Added
- Multi-tenant core, RBAC roles, audit log
- Patients, ambulatory cards, diagnoses (ICD-11), visits, appointments
- Treatments and chemotherapy courses
- Histology reports and diagnostic studies
- Hospitalizations and waiting list
- Reports: JSON summaries, XLSX and PDF exports
- JWT authentication, pagination, filtering
- React + TypeScript + Ant Design frontend
- Production Docker setup (Gunicorn + Nginx + docker-compose.prod.yml)
- GDPR: consent model, patient export/delete endpoints