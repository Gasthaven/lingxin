from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets-src" / "embedded"
OUTPUT = ROOT / "public" / "assets" / "embedded"
OUTPUT.mkdir(parents=True, exist_ok=True)
for old in OUTPUT.glob("*.webp"):
    old.unlink()

files = sorted(SOURCE.glob("*.png"))
if len(files) != 21:
    raise SystemExit(f"Expected 21 source PNG images, found {len(files)}")

report = []
for source in files:
    destination = OUTPUT / f"{source.stem}.webp"
    with Image.open(source) as image:
        has_alpha = image.mode in ("RGBA", "LA") or "transparency" in image.info
        image = image.convert("RGBA" if has_alpha else "RGB")
        image.thumbnail((192, 192), Image.Resampling.LANCZOS)
        image.save(destination, "WEBP", quality=72, method=6)
        dimensions = list(image.size)
    report.append({
        "file": destination.name,
        "source_bytes": source.stat().st_size,
        "webp_bytes": destination.stat().st_size,
        "dimensions": dimensions,
    })
report_data = {
    "unique_images": len(report),
    "optimized_webp_bytes": sum(item["webp_bytes"] for item in report),
    "images": report,
}
(ROOT / "ASSET_REPORT.json").write_text(
    json.dumps(report_data, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
print(f"Optimized {len(report)} images to WebP ({report_data['optimized_webp_bytes']:,} bytes)")
