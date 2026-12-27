"""Shelf-help's to-do API (/api/todo), reached with the add-on's access token."""

from typing import Any

import aiohttp


class ShelfHelpError(Exception):
    """Shelf-help could not be reached, or refused the request."""


class ShelfHelpUnreachableError(ShelfHelpError):
    """Shelf-help gave no answer: it is stopped, starting, or off the network."""


class ShelfHelpAuthError(ShelfHelpError):
    """The token was refused."""


class ShelfHelpClient:
    def __init__(self, session: aiohttp.ClientSession, url: str, token: str) -> None:
        self._session = session
        self._base = url.rstrip("/") + "/api/todo"
        self._headers = {"Authorization": f"Bearer {token}"}

    async def _request(self, method: str, path: str, json: Any = None) -> Any:
        try:
            async with self._session.request(
                method,
                self._base + path,
                json=json,
                headers=self._headers,
                timeout=aiohttp.ClientTimeout(total=10),
            ) as res:
                if res.status == 401:
                    raise ShelfHelpAuthError("The access token was refused")
                if res.status >= 400:
                    raise ShelfHelpError(f"{method} {path}: {res.status} {await res.text()}")
                return await res.json() if res.status != 204 else None
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ShelfHelpUnreachableError(f"Can't reach Shelf-help: {err}") from err

    async def get_lists(self) -> list[dict[str, Any]]:
        """[{zone_id, name, items: [{id, name, description}]}]; zone_id 0 is "Unassigned"."""
        return await self._request("GET", "/lists")

    async def add_item(self, zone_id: int, name: str) -> None:
        await self._request("POST", f"/lists/{zone_id}/items", {"name": name})

    async def update_item(
        self, item_id: int, name: str | None = None, done: bool | None = None
    ) -> None:
        changes = {key: value for key, value in (("name", name), ("done", done)) if value is not None}
        await self._request("PATCH", f"/items/{item_id}", changes)
