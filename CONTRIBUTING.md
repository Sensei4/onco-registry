# Contributing

Thanks for your interest in Onco Registry.

## Development setup

1. Install Docker Desktop and Git.
2. Clone the repo and start the stack:

   ```bash
   cd docker
   cp .env.example .env
   docker compose up -d
   docker compose exec backend python manage.py migrate
   ```

3. Create a superuser:

   ```bash
   docker compose exec backend python manage.py createsuperuser
   ```

## Workflow

- Create a feature branch: `git checkout -b feature/short-name`
- Keep commits small and descriptive.
- Update `README.md` / `CHANGELOG.md` when behavior changes.
- Open a Pull Request with a clear description.

## Code style

- Python: follow PEP 8, use type hints where reasonable.
- Keep Django apps focused; avoid putting business logic into views.
- No secrets in code — use environment variables.

## Reporting issues

Use GitHub Issues and include:

- steps to reproduce,
- expected vs actual behavior,
- logs if available.