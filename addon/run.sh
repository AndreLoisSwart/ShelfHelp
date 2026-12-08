#!/bin/sh
set -e
cd /app/backend

# Install or update the HA integration (shopping lists as to-do lists). HA loads it
# at its next restart. Skipped when HA's config isn't mapped (local image tests).
if [ -d /homeassistant ]; then
  target=/homeassistant/custom_components/shelf_help
  if ! diff -rq -x __pycache__ /app/ha/shelf_help "$target" >/dev/null 2>&1; then
    mkdir -p /homeassistant/custom_components
    rm -rf "$target"
    cp -r /app/ha/shelf_help "$target"
    echo "Installed the Shelf-help integration in HA. Restart Home Assistant to load it."
  fi
fi

.venv/bin/alembic upgrade head
# Only HA's Ingress gateway is trusted; everything else needs the token and may only
# reach /mcp and the HA to-do API (app/core/access.py). No proxy headers: trust the real address only.
# (Overridable only for local image tests; HA gives add-ons no way to set it.)
export SHELF_TRUSTED_CLIENTS="${SHELF_TRUSTED_CLIENTS:-[\"172.30.32.2\"]}"
exec .venv/bin/uvicorn app.main:create_app --factory --host 0.0.0.0 --port 8099 \
  --no-proxy-headers
