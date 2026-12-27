from datetime import timedelta

DOMAIN = "shelf_help"
# The add-on, by its hostname on HA's internal network (local add-on, slug shelf_help).
DEFAULT_URL = "http://local-shelf-help:8099"
SCAN_INTERVAL = timedelta(seconds=30)
# How long the last known lists stay up while Shelf-help can't be reached. Covers the
# few seconds HA stops the add-on during backups.
OUTAGE_GRACE = timedelta(minutes=2)
