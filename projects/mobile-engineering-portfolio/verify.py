from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
PYTHON_TEST = (sys.executable, "-m", "unittest", "-v", "test_app")
NODE_TEST = ("node", "--test", "test.mjs")
PROJECTS = (
    ("mobile-release-gate", PYTHON_TEST, (sys.executable, "app.py", "fixtures/metrics.json")),
    ("offline-sync-engine", PYTHON_TEST, (sys.executable, "app.py")),
    ("payment-webhook-inbox", NODE_TEST, ("node", "demo.mjs")),
    ("resilient-api-client", NODE_TEST, ("node", "demo.mjs")),
    ("ride-match-service", PYTHON_TEST, (sys.executable, "app.py")),
    (
        "settlement-reconciler",
        PYTHON_TEST,
        (sys.executable, "app.py", "fixtures/ledger.csv", "fixtures/settlements.csv"),
    ),
)

failed = False
for project, test, demo in PROJECTS:
    for action, command in (("test", test), ("demo", demo)):
        print(f"{project} ({action})", flush=True)
        try:
            subprocess.run(command, cwd=ROOT / project, check=True, timeout=60)
        except (OSError, subprocess.SubprocessError) as error:
            print(f"{project} ({action}) failed: {error}", file=sys.stderr, flush=True)
            failed = True
sys.exit(int(failed))
