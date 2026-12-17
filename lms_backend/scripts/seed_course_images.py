"""Give every course without a thumbnail a topic-matched photo.

Photos come from Openverse (https://openverse.org) and are limited to public-domain (PDM) and CC0
images, so they need no attribution. A credits file is still written for reference.

Run inside the API container:
    docker exec lms-api python scripts/seed_course_images.py            # only courses with no thumbnail
    docker exec lms-api python scripts/seed_course_images.py --all      # replace every thumbnail
"""

import asyncio
import io
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select  # noqa: E402
from starlette.datastructures import Headers, UploadFile  # noqa: E402

from app.core.database import AsyncSessionLocal  # noqa: E402
from app.models.courses import Course  # noqa: E402
from app.models.taxonomy import Category, CourseCategory  # noqa: E402
from app.services import media_service  # noqa: E402

UA = {"User-Agent": "lms-course-image-seed/1.0"}
CREDITS = Path("/tmp/course_image_credits.json")

# Words in test titles that say nothing about the topic.
NOISE = {"paid", "free", "stripe", "e2e", "repriced", "once", "course", "test", "teacher", "intro", "the", "and", "of"}

# Topic word -> a search that returns good photos.
TOPICS = {
    "programming": "programming code computer",
    "python": "programming code computer",
    "javascript": "programming code computer",
    "web": "web development laptop",
    "photography": "photography camera",
    "photo": "photography camera",
    "design": "graphic design desk",
    "marketing": "marketing business meeting",
    "business": "business office meeting",
    "finance": "finance money",
    "music": "music instrument",
    "data": "data chart computer",
    "language": "books language study",
    "health": "fitness health",
    "cooking": "cooking kitchen",
    "art": "painting art studio",
    "writing": "writing notebook pen",
    "math": "mathematics blackboard",
    "science": "science laboratory",
}
FALLBACK = "students library books"
GENERAL = ["students library books", "laptop study desk", "notebook writing desk", "classroom lecture", "online learning laptop"]


def words(text: str) -> list[str]:
    """Lower-case words, without hex ids, numbers and noise."""
    out = []
    for w in re.findall(r"[A-Za-z]+", text or ""):
        w = w.lower()
        if len(w) < 3 or w in NOISE or re.fullmatch(r"[0-9a-f]{6,}", w):
            continue
        out.append(w)
    return out


def query_for(title: str, categories: list[str]) -> str:
    for w in [*words(" ".join(categories)), *words(title)]:
        for key, q in TOPICS.items():
            if w.startswith(key):
                return q
    # No known topic: rotate through general study photos instead of searching odd title words.
    return GENERAL[sum(map(ord, title)) % len(GENERAL)]


_cache: dict[str, list[dict]] = {}


def search(q: str) -> list[dict]:
    if q not in _cache:
        params = urllib.parse.urlencode(
            {"q": q, "license": "cc0,pdm", "page_size": 20, "aspect_ratio": "wide", "mature": "false"}
        )
        req = urllib.request.Request(f"https://api.openverse.org/v1/images/?{params}", headers=UA)
        with urllib.request.urlopen(req, timeout=30) as r:
            results = json.load(r)["results"]
        _cache[q] = [x for x in results if (x.get("width") or 0) >= 640]
        if not _cache[q] and q != FALLBACK:
            _cache[q] = search(FALLBACK)
    return _cache[q]


def download(url: str) -> bytes | None:
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
            if not (r.headers.get("Content-Type") or "").startswith("image/"):
                return None
            data = r.read(8 * 1024 * 1024 + 1)
            return data if 5_000 < len(data) <= 8 * 1024 * 1024 else None
    except Exception:
        return None


async def main(replace_all: bool) -> None:
    used: dict[str, int] = {}
    credits = []
    async with AsyncSessionLocal() as db:
        stmt = select(Course).order_by(Course.created_at)
        if not replace_all:
            stmt = stmt.where(Course.thumbnail_media_id.is_(None))
        courses = (await db.execute(stmt)).scalars().all()
        print(f"{len(courses)} course(s) to update")

        for course in courses:
            cats = (
                await db.execute(
                    select(Category.name)
                    .join(CourseCategory, CourseCategory.category_id == Category.id)
                    .where(CourseCategory.course_id == course.id)
                )
            ).scalars().all()
            q = query_for(course.title, list(cats))
            pool = search(q)
            image = data = None
            # Walk the results so courses on the same topic get different photos.
            for _ in range(len(pool)):
                i = used.get(q, 0) % len(pool)
                used[q] = i + 1
                data = download(pool[i]["url"])
                if data:
                    image = pool[i]
                    break
            if not image:
                print(f"  skip  {course.title!r}: no image for {q!r}")
                continue

            ext = ".png" if data[:8].startswith(b"\x89PNG") else ".jpg"
            upload = UploadFile(
                file=io.BytesIO(data),
                filename=f"cover{ext}",
                headers=Headers({"content-type": "image/png" if ext == ".png" else "image/jpeg"}),
            )
            asset = await media_service.save_upload(db, course.owner_user_id, course.id, upload)
            course.thumbnail_media_id = asset.id
            await db.commit()
            credits.append(
                {
                    "course": course.title,
                    "query": q,
                    "source": image.get("foreign_landing_url"),
                    "creator": image.get("creator"),
                    "license": image.get("license"),
                }
            )
            print(f"  ok    {course.title!r} <- {q!r} ({image.get('license')})")

    CREDITS.write_text(json.dumps(credits, indent=2))
    print(f"Done. Credits written to {CREDITS}")


if __name__ == "__main__":
    asyncio.run(main("--all" in sys.argv))
