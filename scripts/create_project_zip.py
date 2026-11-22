import os
import zipfile
import time

PROJECT_ROOT = r"C:\scholarship"
OUTPUT_ZIP = r"C:\scholarship\ScholarSetu_AI_Complete_Enhancement.zip"

EXCLUDE_DIRS = {
    'node_modules',
    '.git',
    '__pycache__',
    '.pytest_cache',
    '.mypy_cache',
    'venv',
    '.venv',
    'env',
    '.env.local'
}

EXCLUDE_EXTS = {
    '.pyc',
    '.pyo',
    '.pyd',
    '.tmp'
}

def make_zip():
    print(f"Creating project zip archive: {OUTPUT_ZIP}...")
    start_time = time.time()
    total_files = 0
    total_size = 0

    if os.path.exists(OUTPUT_ZIP):
        try:
            os.remove(OUTPUT_ZIP)
        except Exception as e:
            print(f"Could not remove existing zip: {e}")

    with zipfile.ZipFile(OUTPUT_ZIP, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zipf:
        for root, dirs, files in os.walk(PROJECT_ROOT):
            # Prune excluded directories in-place
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith('.git')]
            
            for file in files:
                # Do not zip the target zip file or excluded extensions
                if file.endswith('.zip') or any(file.endswith(ext) for ext in EXCLUDE_EXTS):
                    continue

                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, PROJECT_ROOT)

                try:
                    file_size = os.path.getsize(full_path)
                    zipf.write(full_path, rel_path)
                    total_files += 1
                    total_size += file_size
                except Exception as ex:
                    print(f"Skipping {rel_path}: {ex}")

    duration = time.time() - start_time
    zip_size_mb = os.path.getsize(OUTPUT_ZIP) / (1024 * 1024)
    print(f"✓ Archive created successfully in {duration:.1f}s!")
    print(f"  - Total files packaged: {total_files}")
    print(f"  - Uncompressed size: {total_size / (1024*1024):.2f} MB")
    print(f"  - Zip archive size: {zip_size_mb:.2f} MB")
    print(f"  - Archive path: {OUTPUT_ZIP}")

if __name__ == "__main__":
    make_zip()
