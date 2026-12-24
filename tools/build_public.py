"""Build the visitor-facing Netlify directory from the site's explicit assets."""
from pathlib import Path
from shutil import copy2
import os
from publication_safety import validate,validate_git,public_bytes
from editorial import audit

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / ".portfolio-public"
PUBLIC_FOLDERS = {
    "studio": {".css", ".js", ".mjs", ".json", ".woff2", ".svg", ".webp", ".txt"},
    "resumes": {".pdf"},
    "img": {".jpg", ".png", ".webp"},
    "samples": {".pdf", ".csv", ".json", ".py"},
    "media": {".mp4"},
}


def build():
    audit()
    files = [*ROOT.glob("*.html"), ROOT / "resume.pdf", *[ROOT / name for name in ["project-evidence.json", "work-samples.json", "publication-review.json", "life-revised-evidence.json"]]]
    for folder, extensions in PUBLIC_FOLDERS.items():
        files.extend(path for path in (ROOT / folder).iterdir() if path.suffix in extensions)
    for path in files:
        if path.resolve() != path.absolute() or not path.is_file():
            raise ValueError(f"Unexpected source asset: {path.relative_to(ROOT)}")
    validate(files)
    validate_git()
    allowed = {path.relative_to(ROOT) for path in files}
    # Netlify builds from a fresh checkout. Refuse unexpected local content in a reused output.
    if OUTPUT.is_symlink() or getattr(os.path, "isjunction", lambda _: False)(OUTPUT):
        raise ValueError("Unexpected publish directory")
    for existing in OUTPUT.rglob("*"):
        if existing.is_symlink() or getattr(os.path, "isjunction", lambda _: False)(existing) or (existing.is_file() and existing.relative_to(OUTPUT) not in allowed):
            raise ValueError("Unexpected file in publish directory")
    for path in files:
        target = OUTPUT / path.relative_to(ROOT)
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes(public_bytes(path))


if __name__ == "__main__":
    build()
