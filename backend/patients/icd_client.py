import os
import requests
from django.core.cache import cache

ICD_API_URL = os.environ.get("ICD_API_URL", "http://icd-api:80").rstrip("/")
ICD_API_TOKEN = os.environ.get("ICD_API_TOKEN", "")


def _headers():
    headers = {"Accept": "application/json", "API-Version": "v2", "Accept-Language": "en"}
    if ICD_API_TOKEN:
        headers["Authorization"] = f"Bearer {ICD_API_TOKEN}"
    return headers


def search_icd11(query: str, limit: int = 20):
    """Поиск по ICD-11 через локальный whoicd/icd-api."""
    cache_key = f"icd11_search:{query}:{limit}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    url = f"{ICD_API_URL}/icd/entity/search"
    params = {"q": query, "limit": limit}
    resp = requests.get(url, params=params, headers=_headers(), timeout=15)
    resp.raise_for_status()
    data = resp.json()
    cache.set(cache_key, data, timeout=60 * 60)
    return data


def get_entity(entity_id: str):
    url = f"{ICD_API_URL}/icd/entity/{entity_id}"
    resp = requests.get(url, headers=_headers(), timeout=15)
    resp.raise_for_status()
    return resp.json()