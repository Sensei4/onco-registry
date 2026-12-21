# Onco Registry

**Open-source, self-hosted oncology registry for cancer centers and hospitals.**

Onco Registry is a web application for organizing oncology dispensaries and cancer clinics: patient registry, encounters, diagnoses (ICD-11), chemotherapy, histology, tumor boards, hospitalization waiting lists, and follow-up.

Built with Python/Django, PostgreSQL, and Docker. Designed for **multi-tenant** deployments (one installation → many hospitals/branches) and **on-premise** use.

> Status: MVP ready for pilot deployments. Not certified as a medical device; use at your own risk in clinical settings.

---

## Features (planned / in progress)

- Multi-tenant core (hospitals, branches, facilities, departments)
- Patient registry and ambulatory cards
- Diagnoses with ICD-11 (via local ICD-API) + TNM / ICD-O-3 fields
- Encounters, doctor schedules, appointments
- Chemotherapy courses and treatment characteristics
- Histology and diagnostic investigations
- Hospitalization waiting lists and admissions
- Role-based access control (RBAC) and audit trail
- Reporting: PDF/Excel, survival and incidence analytics
- Import/export (CSV/Excel/XML), HL7 FHIR layer (later)
- DICOM/PACS integration (later)

## Stack

- **Backend:** Python 3.12, Django 5, Django REST Framework, Celery
- **Database:** PostgreSQL 16
- **Cache/broker:** Redis 7
- **Terminology:** ICD-11 (ICD-API Local Deployment)
- **Frontend:** React + TypeScript + Ant Design (in progress)
- **Infra:** Docker Compose, Nginx, MinIO (files, later)
- **Docs:** OpenAPI (drf-spectacular)

## Architecture (high level)

```text
[React SPA] → [Django REST API] → [PostgreSQL]
                     │
                     ├── Redis / Celery (background jobs)
                     ├── ICD-11 API (local container)
                     └── MinIO / DICOM (later)
```

## Quick start (development)

Requirements: Docker Desktop (Windows/macOS/Linux), Git.

```bash
git clone https://github.com/Sensei4/onco-registry.git
cd onco-registry/docker
cp .env.example .env   # adjust if needed
docker compose up -d
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
```

Open:

- Admin: http://localhost:8000/admin/
- Health: http://localhost:8000/health/
- API: http://localhost:8000/api/

## Project structure

```text
backend/        Django project (apps: core, accounts, audit, directories, patients, ...)
frontend/       React + TypeScript + Ant Design (in progress)
docker/         docker-compose.yml and env templates
docs/           architecture, data model, decisions
```

## Roadmap

See [CHANGELOG.md](CHANGELOG.md) and GitHub Issues. High-level milestones:

1. Core + multi-tenant + RBAC + audit (done)
2. Patients, ambulatory cards, diagnoses, visits (done)
3. Appointments / schedule (done)
4. ICD-11 integration and extended diagnosis (in progress)
5. Chemotherapy and treatment
6. Histology and diagnostics
7. Hospitalization and waiting list
8. Reporting (PDF/Excel)
9. Frontend SPA
10. Interoperability (FHIR/XML), DICOM/PACS
11. Security, GDPR, packaging for on-premise

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

Please report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).