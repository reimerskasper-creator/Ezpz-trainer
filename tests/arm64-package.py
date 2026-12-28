"""Compare the two signed test builds without extracting their private contents."""
import os
import sys
from zipfile import ZipFile

universal, mobile = sys.argv[1:]
with ZipFile(universal) as full, ZipFile(mobile) as arm:
    libs = {name for name in full.namelist() if name.startswith("lib/")}
    keep = {name for name in libs if name.startswith("lib/arm64-v8a/")}
    assert keep and keep != libs, "Expected a universal build with ARM64 support"
    assert keep == {n for n in arm.namelist() if n.startswith("lib/")}
    assert any(n.endswith("/libmlkit_google_ocr_pipeline.so") for n in keep)
    assets = {n for n in full.namelist() if n.startswith(("assets/", "res/"))}
    assert assets and assets == {n for n in arm.namelist() if n.startswith(("assets/", "res/"))}
    for name in assets | keep | {"AndroidManifest.xml", "resources.arsc"}:
        assert full.read(name) == arm.read(name), name
    print("Identical assets, resources and ARM64 libraries:", len(assets | keep))
    print("Bytes saved:", os.path.getsize(universal) - os.path.getsize(mobile))
    assert os.path.getsize(mobile) < os.path.getsize(universal)
