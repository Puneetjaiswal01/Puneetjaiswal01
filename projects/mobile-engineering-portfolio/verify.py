from pathlib import Path
import subprocess
import sys
root = Path(__file__).parent
failed = False
for folder in sorted(root.iterdir()):
    if not folder.is_dir(): continue
    command = [sys.executable, '-m', 'unittest', '-v'] if (folder / 'test_app.py').exists() else ['node', '--test', 'test.mjs'] if (folder / 'test.mjs').exists() else None
    if command:
        print(f'Checking {folder.name}', flush=True)
        failed |= subprocess.run(command, cwd=folder).returncode != 0
sys.exit(int(failed))
