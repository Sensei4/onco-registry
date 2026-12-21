class TenantMiddleware:
    """Прикрепляет tenant пользователя к request для последующей фильтрации."""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.tenant = getattr(request.user, "tenant", None) if request.user.is_authenticated else None
        return self.get_response(request)