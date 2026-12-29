"""Fill the throwaway filming stack (never a real one) with the demo courses, learners and activity."""
import json, os, random, sys, uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

os.environ["LMS_API_URL"] = "http://localhost:8000/api/v1"
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "lms_backend/scripts"))
import seed_demo_courses as demo

random.seed(7)
PW = "Film-pass-123!"
admin = demo.Api()
admin.token = admin.call("POST", "/auth/login", {"email": "admin@example.com", "password": "film-admin-1"})["access_token"]
for i, (n, t) in enumerate(demo.CATEGORIES.items()):
    admin.call("POST", "/categories", {"name": n, "description": t, "display_order": i})

def person(name, role=None):
    email = name.lower().replace(" ", ".") + "@example.com"
    a = demo.Api()
    u = a.call("POST", "/auth/register", {"email": email, "password": PW, "display_name": name})
    if role:
        admin.call("POST", f"/admin/users/{u['id']}/roles", {"role_code": role})
    a.token = a.call("POST", "/auth/login", {"email": email, "password": PW})["access_token"]
    a.name = name
    return a

teacher = person("Maya Rahman", "TEACHER")
os.environ.update(LMS_ADMIN_EMAIL="maya.rahman@example.com", LMS_ADMIN_PASSWORD=PW)
demo.main()
courses = {c["slug"]: c["id"] for c in teacher.call("GET", "/teaching/courses")}
py = courses["python-for-data-analysis"]

# one quiz and one assignment in the Python course
sec = teacher.call("GET", f"/courses/{py}/curriculum")[0]["id"]
def lesson(title, kind, mins):
    return teacher.call("POST", f"/courses/{py}/sections/{sec}/contents", {"title": title, "content_type": kind, "estimated_duration_seconds": mins * 60})["id"]
q = lesson("Quiz: reading a DataFrame", "QUIZ", 5)
teacher.call("PUT", f"/courses/{py}/contents/{q}/quiz", {"pass_percentage": 60})
for text, opts in [
    ("Which method shows the first five rows of a DataFrame?", ["df.head()", "df.top()", "df.first()"]),
    ("What does df.isna().sum() tell you?", ["Missing values in each column", "The total of each column", "The number of rows"]),
]:
    teacher.call("POST", f"/courses/{py}/contents/{q}/quiz/questions", {"question_type": "SINGLE_CHOICE", "question_text": text,
        "options": [{"option_text": o, "is_correct": i == 0} for i, o in enumerate(opts)]})
a = lesson("Project: clean a messy sales file", "ASSIGNMENT", 30)
teacher.call("PUT", f"/courses/{py}/contents/{a}/assignment", {"instructions": "Load the sales file, fix the missing values and dates, then write three sentences on what you found."})
for l in (q, a):
    teacher.call("PATCH", f"/courses/{py}/sections/{sec}/contents/{l}/status", {"status": "PUBLISHED"})

NAMES = ["Nadia Karim", "Leo Martins", "Aisha Bello", "Tomas Novak", "Priya Nair", "Sam Okafor", "Elena Rossi", "Daniel Kim", "Farah Haddad",
 "Lucas Meyer", "Mei Lin", "Omar Farouk", "Sofia Alvarez", "Jonas Berg", "Hana Sato", "Ravi Menon", "Clara Dubois", "Ivan Petrov",
 "Grace Mensah", "Noah Fischer", "Lina Costa", "Arif Hossain", "Julia Nowak", "Ben Carter", "Tara Singh", "Mateo Cruz", "Amara Diallo",
 "Erik Lund", "Yuki Mori", "Nora Quinn", "Hugo Laurent", "Zara Ahmed"]
people = list(ThreadPoolExecutor(6).map(person, NAMES))

def buy(p, cids):
    if not cids: return
    for c in cids: p.call("POST", "/cart/items", {"course_id": c})
    o = p.call("POST", "/checkout", {"idempotency_key": uuid.uuid4().hex})
    p.call("POST", f"/orders/{o['id']}/pay/card", {"number": "4242424242424242", "exp_month": 12, "exp_year": 2031, "cvc": "123"})

free = {s["slug"] for s in demo.COURSES if s["price"][0] == "0"}
WORDS = ["Clear, practical and never rushed. I used it at work the same week.", "Short lessons that respect your time.",
         "The examples made it click for me.", "Exactly the right level to start from.", "I finally finished an online course."]
def activity(ip):
    i, p = ip
    r = random.Random(i)
    if i == 0:
        mine = ["public-speaking-with-confidence", "python-for-data-analysis", "ux-design-essentials"]
    else:
        mine = ["python-for-data-analysis"] * (r.random() < .75) + [s for s in courses if s != "python-for-data-analysis" and r.random() < .4]
    buy(p, [courses[s] for s in mine if s not in free])
    for s in mine:
        if s in free: p.call("POST", f"/courses/{courses[s]}/enroll")
        ls = [l for x in p.call("GET", f"/courses/{courses[s]}/curriculum") for l in x["contents"] if l["content_type"] == "ARTICLE"]
        n = {"public-speaking-with-confidence": len(ls) - 1, "python-for-data-analysis": 3, "ux-design-essentials": 2}[s] if i == 0 else r.randint(1, len(ls))
        for l in ls[:n]:
            p.call("PUT", f"/contents/{l['id']}/progress", {"status": "COMPLETED", "completion_percentage": 100})
        if i and r.random() < .6:
            p.call("PUT", f"/courses/{courses[s]}/reviews/me", {"rating": r.choice([5, 5, 5, 4]), "body": r.choice(WORDS)})
    return mine
owned = [activity(x) for x in enumerate(people)]

pyp = [p for p, m in zip(people, owned) if "python-for-data-analysis" in m]
for p, t, b in [(pyp[2], "Should I drop rows with missing dates?", "About 3% of my file has no date. Is it safe to drop them?"),
                (pyp[4], "loc or iloc for filtering?", "Both seem to work on my data. Which one should I reach for?")]:
    p.call("POST", f"/courses/{py}/discussions", {"title": t, "body": b, "content_id": None})
json.dump({"courses": courses, "quiz": q, "assignment": a, "pw": PW}, open(Path(__file__).parent / "film.json", "w"), indent=1)
print("seeded", len(people), "learners")
