"""Runs the server in the add-on (addon/run.sh): `python -m app.serve`."""

import signal
import sys

import uvicorn


def main() -> None:
    # After a clean shutdown uvicorn raises the signal again for whoever handled it
    # before. Exit with 0 then, or HA warns that the add-on doesn't handle SIGTERM.
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    # No proxy headers: access control trusts the real address only (app/core/access.py).
    uvicorn.run("app.main:create_app", factory=True, host="0.0.0.0", port=8099, proxy_headers=False)


if __name__ == "__main__":
    main()
