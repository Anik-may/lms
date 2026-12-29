"""Fill an empty site with a small set of real-looking demo courses.

Talks to the API over HTTP like a teacher would, so it works against any deployment and needs
nothing but the standard library. Each course gets a cover photo (scripts/demo_covers, all
public domain / CC0), a description, categories, tags, a price, sections and article lessons,
and is then published. Courses whose slug already exists are left alone, so it is safe to rerun.

    LMS_API_URL=https://<api-host>/api/v1 LMS_ADMIN_EMAIL=... LMS_ADMIN_PASSWORD=... \
        python scripts/seed_demo_courses.py
"""

import json
import os
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

API = os.environ.get("LMS_API_URL", "http://localhost:8000/api/v1").rstrip("/")
COVERS = Path(__file__).resolve().parent / "demo_covers"

CATEGORIES = {
    "Development": "Build websites and software, from the first line of code.",
    "Data Science": "Work with data: clean it, query it and explain what it says.",
    "Design": "Design products and visuals that people find easy to use.",
    "Marketing": "Reach the right audience and measure what works.",
    "Photography": "Take better photos with the camera you already own.",
    "Personal Development": "Communication, confidence and habits that help at work.",
    "Finance": "Understand money: budgeting, saving and planning ahead.",
}


def lesson(title: str, minutes: int, text: str, points: list[str]) -> dict:
    body = f"{text}\n\n## Key points\n\n" + "\n".join(f"- {p}" for p in points)
    return {"title": title, "minutes": minutes, "body": body}


def describe(intro: str, learn: list[str], audience: str, needs: str) -> str:
    return (
        f"{intro}\n\n## What you'll learn\n\n"
        + "\n".join(f"- {x}" for x in learn)
        + f"\n\n## Who this course is for\n\n{audience}\n\n## Requirements\n\n{needs}"
    )


COURSES = [
    {
        "slug": "python-for-data-analysis",
        "title": "Python for Data Analysis",
        "subtitle": "Load, clean and explore real datasets with Python and pandas, starting from zero.",
        "level": "BEGINNER",
        "category": "Data Science",
        "tags": ["Python", "pandas", "Data analysis"],
        "price": ("49.00", "79.00"),
        "description": describe(
            "Most data work is not machine learning. It is opening a messy file, fixing what is wrong "
            "with it and answering a plain question. This course teaches exactly that, using Python and "
            "the pandas library, one small dataset at a time.",
            [
                "Read CSV and Excel files into pandas and inspect them quickly",
                "Fix missing values, wrong types and duplicate rows",
                "Filter, group and summarise data to answer questions",
                "Draw clear charts that make a result easy to see",
            ],
            "Beginners who are comfortable with spreadsheets and want a faster, repeatable way to work with data.",
            "A computer that can run Python. No programming experience is needed.",
        ),
        "sections": [
            ("Getting started", "Set up your tools and write your first lines of Python.", [
                lesson("What you will build", 6,
                       "By the end of the course you will take a raw sales file, clean it and produce a short report with charts. "
                       "This lesson shows the finished result so you know where each later step fits.",
                       ["The course follows one dataset from raw file to report",
                        "Every lesson ends with something you can run",
                        "You only need the free Python tools installed in the next lesson"]),
                lesson("Python basics you actually need", 14,
                       "You do not need all of Python to analyse data. Variables, lists, dictionaries, loops and functions cover most "
                       "of what you will write. We practise each one in a notebook with short examples.",
                       ["A variable is a name for a value: `total = 0`",
                        "Lists hold ordered items, dictionaries hold named ones",
                        "Write a function when you repeat the same steps twice"]),
            ]),
            ("Working with pandas", "Load a file and get it into shape.", [
                lesson("Loading and inspecting data", 12,
                       "`pd.read_csv` turns a file into a DataFrame, a table you can query. Before doing anything else, look at it: "
                       "`head()`, `info()` and `describe()` tell you what columns you have, their types and where values are missing.",
                       ["Always inspect a new dataset before changing it",
                        "`info()` shows column types and missing counts",
                        "A wrong column type is the most common cause of odd results"]),
                lesson("Cleaning messy columns", 16,
                       "Real files have blanks, stray spaces, dates stored as text and the same customer spelled three ways. "
                       "You will fix each of these with a few pandas methods and keep the steps in one place so they can be rerun.",
                       ["Decide per column whether to fill or drop missing values",
                        "Convert types with `astype` and `to_datetime`",
                        "Keep cleaning steps in a function so they are repeatable"]),
            ]),
            ("Answering questions", "Turn a clean table into findings.", [
                lesson("Grouping and summarising", 15,
                       "`groupby` splits a table into groups, applies a calculation to each and puts the results back together. "
                       "It answers questions like revenue per month or average order size per region in a single line.",
                       ["Group by one or more columns, then aggregate",
                        "Use `agg` to compute several statistics at once",
                        "Sort the result so the answer is at the top"]),
                lesson("Charts that explain", 13,
                       "A chart should make one point. You will draw bar and line charts with matplotlib, label them properly and "
                       "remove anything that does not help the reader see the result.",
                       ["Pick the chart from the question: compare, trend or share",
                        "Sorted bars are read in one pass",
                        "Title the chart with the finding, not the column names"]),
            ]),
        ],
    },
    {
        "slug": "web-development-foundations",
        "title": "Web Development Foundations: HTML, CSS and JavaScript",
        "subtitle": "Build and publish your first responsive website from an empty folder.",
        "level": "BEGINNER",
        "category": "Development",
        "tags": ["HTML", "CSS", "JavaScript"],
        "price": ("0", None),
        "description": describe(
            "Every website is made of the same three things: HTML for content, CSS for appearance and JavaScript for behaviour. "
            "This free course teaches all three by building one small site, a personal page with a project gallery, step by step.",
            [
                "Structure a page with semantic HTML",
                "Lay out and style it with modern CSS, including flexbox and grid",
                "Make it work on phones as well as laptops",
                "Add interactivity with plain JavaScript",
            ],
            "Complete beginners, and anyone who has copied code from tutorials without understanding why it works.",
            "A computer, a browser and a text editor. Nothing to buy.",
        ),
        "sections": [
            ("HTML: the content", "Describe what is on the page.", [
                lesson("How a web page is put together", 8,
                       "A browser reads an HTML file from top to bottom and builds a tree of elements. Understanding that tree is the key "
                       "to everything that follows, because CSS and JavaScript both work by selecting parts of it.",
                       ["HTML describes meaning, not appearance",
                        "Elements nest inside each other to form a tree",
                        "The browser's developer tools show you that tree live"]),
                lesson("Semantic elements and links", 12,
                       "Headings, paragraphs, lists, images and links cover most pages. Choosing the right element makes a page easier "
                       "to style, easier to find in search and usable with a screen reader.",
                       ["Use one `h1` and keep headings in order",
                        "Every image needs a useful `alt` text",
                        "`nav`, `main` and `footer` tell tools what each area is"]),
            ]),
            ("CSS: the appearance", "Make it look right on every screen.", [
                lesson("Selectors, the box model and spacing", 14,
                       "Every element is a box with content, padding, a border and a margin. Once you can see those boxes, spacing "
                       "problems stop being mysterious. You will also learn the handful of selectors used in everyday work.",
                       ["Set `box-sizing: border-box` once and forget about it",
                        "Prefer classes to long nested selectors",
                        "Use a small, consistent spacing scale"]),
                lesson("Layouts with flexbox and grid", 18,
                       "Flexbox arranges items in a row or a column. Grid arranges them in rows and columns at once. Between them "
                       "they replace nearly every old layout trick, and a media query adapts the result to small screens.",
                       ["Flexbox for one direction, grid for two",
                        "`gap` spaces items without margins",
                        "Design for the phone first, then widen"]),
            ]),
            ("JavaScript: the behaviour", "Respond to what the visitor does.", [
                lesson("Variables, functions and events", 15,
                       "JavaScript runs when something happens: a click, a key press, a page load. You will write functions and "
                       "attach them to events, which is how every interactive feature on the web starts.",
                       ["Use `const` by default and `let` when a value changes",
                        "`addEventListener` connects an event to a function",
                        "Read errors in the browser console; they name the line"]),
                lesson("Changing the page and publishing it", 16,
                       "You will build a filter for the project gallery by selecting elements and changing their classes, then put the "
                       "finished site online with a free static host so you can share the link.",
                       ["`querySelector` finds elements the same way CSS does",
                        "Toggle a class instead of setting styles in JavaScript",
                        "A static site needs no server to publish"]),
            ]),
        ],
    },
    {
        "slug": "ux-design-essentials",
        "title": "UX Design Essentials",
        "subtitle": "Research, wireframe and test a product idea before a single screen is built.",
        "level": "BEGINNER",
        "category": "Design",
        "tags": ["UX", "Wireframing", "User research"],
        "price": ("39.00", "59.00"),
        "description": describe(
            "Good products are rarely the result of a clever first idea. They come from finding out what people are trying to do, "
            "sketching several ways to help and testing the sketches early. This course walks through that process on one project.",
            [
                "Plan and run short user interviews",
                "Turn what you heard into clear problems to solve",
                "Sketch flows and wireframes on paper and on screen",
                "Run a usability test and act on what it shows",
            ],
            "Aspiring designers, developers and product people who want a practical grounding in user experience work.",
            "Pen and paper. Any free wireframing tool is enough for the later lessons.",
        ),
        "sections": [
            ("Understanding people", "Find the real problem first.", [
                lesson("What UX design is, and is not", 7,
                       "UX is about whether someone can reach their goal with your product, not about how it looks. This lesson "
                       "separates UX from visual design and shows where each step of the process sits.",
                       ["Usable comes before beautiful",
                        "You are not the user; assumptions need checking",
                        "The process is a loop, not a line"]),
                lesson("Running a user interview", 15,
                       "Five conversations reveal most of what you need to know. You will write an interview guide, learn to ask open "
                       "questions about past behaviour and practise listening without leading.",
                       ["Ask about what people did, not what they would do",
                        "Silence is useful; let people finish their thought",
                        "Record exact words for the next step"]),
            ]),
            ("From problems to ideas", "Give your findings a shape.", [
                lesson("Finding patterns in research", 12,
                       "Notes from interviews are raw material. Grouping them on a wall or a board shows which problems come up again "
                       "and again, and those become the problems worth solving.",
                       ["One observation per note",
                        "Group by meaning, then name each group",
                        "Write the problem as a sentence a user would agree with"]),
                lesson("User flows and paper wireframes", 16,
                       "Before drawing screens, map the steps a person takes. Then sketch each step roughly on paper. Rough sketches "
                       "are quick to change and invite honest feedback in a way polished screens do not.",
                       ["Sketch several versions before choosing one",
                        "Label what each element does",
                        "Leave colour and fonts for later"]),
            ]),
            ("Testing", "See whether it works.", [
                lesson("Planning a usability test", 13,
                       "A usability test gives a person a realistic task and watches what happens. You will write tasks that do not "
                       "give away the answer and decide what you want to learn before you begin.",
                       ["Test the design, never the person",
                        "Give goals, not instructions",
                        "Five participants find most problems"]),
                lesson("Turning results into changes", 11,
                       "After testing you will have a list of problems. Rank them by how often they happened and how badly they blocked "
                       "people, fix the top few and test again.",
                       ["Rank by frequency and severity",
                        "Fix the cause, not only the symptom",
                        "Retest: a fix can create a new problem"]),
            ]),
        ],
    },
    {
        "slug": "digital-photography-auto-to-manual",
        "title": "Digital Photography: From Auto to Manual",
        "subtitle": "Understand exposure, light and composition, and take control of your camera.",
        "level": "ALL_LEVELS",
        "category": "Photography",
        "tags": ["Photography", "Composition", "Exposure"],
        "price": ("29.00", "49.00"),
        "description": describe(
            "Auto mode makes a reasonable guess. This course teaches you to make the decision yourself: how bright, how sharp, "
            "how much blur and where the subject sits in the frame. Each lesson ends with a short shooting exercise.",
            [
                "Balance aperture, shutter speed and ISO",
                "Control background blur and motion",
                "Use natural light at any time of day",
                "Compose photos that hold attention",
            ],
            "Anyone with a camera, or a phone with a manual mode, who wants more consistent results.",
            "A camera that lets you change settings. No extra lenses or software needed.",
        ),
        "sections": [
            ("Exposure", "The three settings behind every photo.", [
                lesson("The exposure triangle", 12,
                       "Aperture, shutter speed and ISO all change how bright a photo is, and each has a side effect. Learning the "
                       "trade-offs between them is the single most useful thing in photography.",
                       ["Aperture controls brightness and depth of field",
                        "Shutter speed controls brightness and motion blur",
                        "ISO brightens the image at the cost of noise"]),
                lesson("Aperture and shutter priority", 14,
                       "You do not have to jump straight to full manual. The priority modes let you choose the one setting that matters "
                       "for the shot while the camera handles the rest.",
                       ["Aperture priority for portraits and still subjects",
                        "Shutter priority for sport, children and pets",
                        "Use exposure compensation when the result is too dark or bright"]),
            ]),
            ("Light", "See it before you shoot it.", [
                lesson("Reading natural light", 11,
                       "The direction and softness of light change a photo more than any setting. You will learn to notice where light "
                       "is coming from and to move yourself or your subject to use it.",
                       ["Soft light from a window or cloud flatters faces",
                        "Side light shows texture and shape",
                        "Midday sun is harsh; find open shade"]),
                lesson("Shooting at golden hour and at night", 13,
                       "Early and late in the day the light is warm and low. After dark you need longer exposures and a steady camera. "
                       "This lesson covers the settings and habits for both.",
                       ["Arrive early; the best light lasts minutes",
                        "Use a tripod or a wall for slow shutter speeds",
                        "Raise ISO only as far as you need"]),
            ]),
            ("Composition", "Decide what the photo is about.", [
                lesson("Framing and the rule of thirds", 10,
                       "Placing the subject off centre, keeping the horizon level and watching the edges of the frame make an immediate "
                       "difference. These are habits, and they become automatic with practice.",
                       ["Put the subject on a third, not in the middle",
                        "Check the background before pressing the shutter",
                        "Move your feet before you zoom"]),
                lesson("Leading lines, layers and simplicity", 12,
                       "Strong photos guide the eye. Lines lead it into the frame, layers give depth and removing distractions keeps "
                       "attention where you want it.",
                       ["Roads, fences and shadows make natural lines",
                        "Include a foreground to add depth",
                        "If it does not help the photo, leave it out"]),
            ]),
        ],
    },
    {
        "slug": "public-speaking-with-confidence",
        "title": "Public Speaking with Confidence",
        "subtitle": "Plan a clear talk, manage your nerves and keep a room listening.",
        "level": "ALL_LEVELS",
        "category": "Personal Development",
        "tags": ["Public speaking", "Communication", "Presentations"],
        "price": ("0", None),
        "description": describe(
            "Speaking well is a skill, not a talent. It is built from a few things anyone can practise: knowing your point, "
            "structuring it simply and rehearsing out loud. This free course covers each one and ends with you giving a five-minute talk.",
            [
                "Find the one message your talk is built around",
                "Structure an opening, a middle and a close",
                "Use your voice, pauses and eye contact",
                "Handle nerves and difficult questions",
            ],
            "Students, professionals and anyone who has a presentation coming up and would rather not dread it.",
            "None. A phone to record yourself is helpful.",
        ),
        "sections": [
            ("Preparing", "Decide what you want people to remember.", [
                lesson("Start with one message", 9,
                       "If your audience remembers one sentence tomorrow, what should it be? Write it down first. Everything else in "
                       "the talk either supports that sentence or can be cut.",
                       ["Write your message in one sentence",
                        "Know who is listening and what they care about",
                        "Cutting material makes a talk stronger"]),
                lesson("A simple structure that works", 12,
                       "Tell them what you are going to say, say it in three parts, then tell them what you said. It sounds plain "
                       "because it is, and it works because listeners cannot scroll back.",
                       ["Open with a question, a story or a surprising fact",
                        "Three main points is enough",
                        "Close by repeating the message and what to do next"]),
            ]),
            ("Delivering", "How you say it.", [
                lesson("Voice, pace and pauses", 11,
                       "Nervous speakers rush. Slowing down and pausing after an important point makes you sound confident and gives "
                       "the audience time to think. You will practise with a short recorded reading.",
                       ["Speak slower than feels natural",
                        "Pause instead of saying um",
                        "Vary your volume to mark what matters"]),
                lesson("Body language and eye contact", 10,
                       "Stand still, face the room and look at one person for a whole sentence before moving on. Small, deliberate "
                       "movements read as calm; pacing and fidgeting read as worry.",
                       ["Plant your feet, then move with a purpose",
                        "One thought, one person",
                        "Keep slides simple so people look at you"]),
            ]),
            ("On the day", "Deal with what actually happens.", [
                lesson("Managing nerves", 9,
                       "Nerves never fully go away, and they do not need to. Preparation, a slow breath before you start and a "
                       "memorised first line get you through the first thirty seconds, which are the hardest.",
                       ["Rehearse out loud at least three times",
                        "Memorise your opening and closing lines only",
                        "The audience wants you to do well"]),
                lesson("Answering questions", 10,
                       "Questions are a sign people listened. Repeat the question, answer briefly and say so when you do not know. "
                       "You will also learn how to bring a wandering discussion back on track.",
                       ["Repeat the question so everyone hears it",
                        "It is fine to say you will find out",
                        "End on your message, not on the last question"]),
            ]),
        ],
    },
    {
        "slug": "digital-marketing-fundamentals",
        "title": "Digital Marketing Fundamentals",
        "subtitle": "Find your audience, choose the right channels and measure what actually works.",
        "level": "BEGINNER",
        "category": "Marketing",
        "tags": ["Marketing", "SEO", "Content"],
        "price": ("35.00", "55.00"),
        "description": describe(
            "Marketing online can look like an endless list of tools. Underneath, it is three questions: who are you trying to "
            "reach, where do they spend time and how will you know it worked. This course gives you a plan built on those questions.",
            [
                "Describe your audience in a way you can act on",
                "Understand search, social, email and paid channels",
                "Write content people want to read and share",
                "Set goals and read the numbers that matter",
            ],
            "Small business owners, freelancers and people starting a marketing role.",
            "None. Having a product, a service or a project in mind makes the exercises more useful.",
        ),
        "sections": [
            ("Strategy", "Know who you are talking to.", [
                lesson("Who is your customer?", 11,
                       "\"Everyone\" is not an audience. You will write a short profile of one real type of customer: what they want, "
                       "what stops them and where they look for answers. Every later decision refers back to it.",
                       ["Describe one person, not a market",
                        "Focus on their problem, not your product",
                        "Talk to real customers to check your guess"]),
                lesson("The marketing funnel", 10,
                       "People move from not knowing you exist, to considering you, to buying, to recommending you. Each stage needs "
                       "a different message, and most plans fail by skipping a stage.",
                       ["Awareness, consideration, purchase, loyalty",
                        "Match the message to the stage",
                        "Keeping a customer costs less than finding one"]),
            ]),
            ("Channels", "Where to show up.", [
                lesson("Search and content", 15,
                       "People search when they have a question. If your page answers it well, search engines send them to you for "
                       "free. You will learn how to choose topics and write pages that deserve to rank.",
                       ["Start from the questions customers ask",
                        "One clear topic per page",
                        "Helpful content beats clever tricks"]),
                lesson("Social media and email", 14,
                       "Social platforms are good for being discovered; email is good for staying in touch. You will pick one "
                       "platform to do well and set up a simple welcome email for new subscribers.",
                       ["Choose the platform your customers already use",
                        "Post consistently rather than often",
                        "Your email list is an audience you own"]),
            ]),
            ("Measuring", "Know what is working.", [
                lesson("Goals and metrics", 12,
                       "A goal is a number and a date. Once you have one, a few metrics tell you whether you are on track: visits, "
                       "sign-ups, sales and what each of them cost you.",
                       ["Set one main goal per campaign",
                        "Track actions, not only views",
                        "Compare cost per result across channels"]),
                lesson("Testing and improving", 11,
                       "Change one thing, measure it and keep what wins. Small tests on headlines, images and offers add up over "
                       "months to a large difference.",
                       ["Test one change at a time",
                        "Give a test enough time and visitors",
                        "Write down what you learned"]),
            ]),
        ],
    },
    {
        "slug": "personal-finance-and-budgeting",
        "title": "Personal Finance and Budgeting",
        "subtitle": "Build a budget you can keep, pay down debt and start saving with a plan.",
        "level": "BEGINNER",
        "category": "Finance",
        "tags": ["Budgeting", "Saving", "Personal finance"],
        "price": ("19.00", None),
        "description": describe(
            "Being good with money is mostly about a few habits kept up over time. This course sets those habits up one by one: "
            "knowing where your money goes, giving it a job, clearing expensive debt and saving for what matters. "
            "It is general education, not personal financial advice.",
            [
                "Track your spending without it taking over your life",
                "Build a monthly budget that survives a real month",
                "Choose an order for paying off debts",
                "Set up an emergency fund and savings goals",
            ],
            "Anyone who wants to feel more in control of their money, whatever their income.",
            "A spreadsheet or a notebook, and your last two months of bank statements.",
        ),
        "sections": [
            ("Where your money goes", "Start with the facts.", [
                lesson("Your money snapshot", 10,
                       "Before planning anything, write down what comes in, what goes out, what you own and what you owe. One page is "
                       "enough, and it is often the first time the whole picture is in one place.",
                       ["List income, spending, savings and debts",
                        "Use real figures from your statements",
                        "The aim is clarity, not judgement"]),
                lesson("Tracking spending", 11,
                       "You do not need to record every coffee for ever. Two months of statements sorted into a handful of categories "
                       "shows the pattern, and the pattern is what you will plan around.",
                       ["Sort spending into fixed, flexible and occasional",
                        "Look for the three largest categories",
                        "Yearly bills count; divide them by twelve"]),
            ]),
            ("Building a budget", "Give every amount a job.", [
                lesson("A budget that fits your life", 14,
                       "A budget is a plan for next month's money, made before the month starts. You will build one from your own "
                       "numbers and leave room for the things that make it bearable to follow.",
                       ["Plan essentials, goals and free spending",
                        "Include an amount you can spend without guilt",
                        "Review it monthly and adjust"]),
                lesson("Dealing with debt", 13,
                       "Debts are not equal. Paying the minimum on each and putting everything extra towards the most expensive one "
                       "saves the most money; clearing the smallest first keeps some people going. You will choose a method and a date.",
                       ["List each debt with its interest rate",
                        "Always pay at least the minimum",
                        "Put any extra money towards one debt at a time"]),
            ]),
            ("Looking ahead", "Make the plan last.", [
                lesson("The emergency fund", 9,
                       "An emergency fund turns a crisis into an inconvenience. Start with a small target, keep it somewhere you can "
                       "reach but do not see every day, and build it up automatically.",
                       ["Aim for one month of essentials first",
                        "Keep it separate from your spending account",
                        "Automate the transfer on payday"]),
                lesson("Saving for goals", 12,
                       "A goal with a figure and a date becomes a monthly amount. You will set up to three goals, work out what each "
                       "one costs per month and decide which comes first.",
                       ["Name the goal, the amount and the date",
                        "Divide by the months to get a monthly figure",
                        "Fewer goals funded properly beat many funded badly"]),
            ]),
        ],
    },
    {
        "slug": "sql-for-everyday-analysis",
        "title": "SQL for Everyday Analysis",
        "subtitle": "Write queries that join, group and summarise data to answer real business questions.",
        "level": "INTERMEDIATE",
        "category": "Data Science",
        "tags": ["SQL", "Databases", "Data analysis"],
        "price": ("45.00", "69.00"),
        "description": describe(
            "SQL is how you ask a database a question. A handful of ideas, well understood, answer most of the questions a "
            "team asks every week. This course teaches those ideas with a small shop database you can query as you go.",
            [
                "Select, filter and sort rows with confidence",
                "Join tables without duplicating or losing rows",
                "Aggregate with GROUP BY and filter groups with HAVING",
                "Use subqueries and window functions for running totals and rankings",
            ],
            "Analysts, developers and spreadsheet users who know the basics of tables and want to query data directly.",
            "Basic familiarity with data in rows and columns. A free database tool is set up in the first lesson.",
        ),
        "sections": [
            ("Query basics", "Ask for exactly the rows you want.", [
                lesson("SELECT, WHERE and ORDER BY", 11,
                       "Every query starts by naming the columns you want and the table they live in. `WHERE` keeps the rows that "
                       "match a condition and `ORDER BY` sorts what is left.",
                       ["Name columns instead of using `SELECT *`",
                        "`NULL` needs `IS NULL`, not `= NULL`",
                        "Add `LIMIT` while you explore"]),
                lesson("Filtering with patterns, lists and ranges", 10,
                       "`LIKE`, `IN` and `BETWEEN` make conditions short and readable. You will also combine conditions with `AND` and "
                       "`OR`, and see why brackets matter when you mix them.",
                       ["`IN` replaces a chain of ORs",
                        "`BETWEEN` includes both ends",
                        "Use brackets whenever AND and OR appear together"]),
            ]),
            ("Combining tables", "Bring related data together.", [
                lesson("Inner and left joins", 15,
                       "A join matches rows in one table with rows in another. An inner join keeps only the matches; a left join keeps "
                       "every row from the first table. Choosing between them is the most common decision in SQL.",
                       ["Join on the key that links the two tables",
                        "A left join keeps rows that have no match",
                        "Count rows before and after to catch duplicates"]),
                lesson("GROUP BY and HAVING", 14,
                       "`GROUP BY` collapses rows into one line per group so you can count, sum and average. `HAVING` then filters "
                       "those groups, for example to customers with more than five orders.",
                       ["Every selected column is grouped or aggregated",
                        "`WHERE` filters rows, `HAVING` filters groups",
                        "`COUNT(DISTINCT ...)` avoids double counting"]),
            ]),
            ("Going further", "Tools for harder questions.", [
                lesson("Subqueries and common table expressions", 13,
                       "Sometimes one query needs the result of another. A common table expression, written with `WITH`, names that "
                       "intermediate result so a long query reads as a series of short steps.",
                       ["Break a hard question into named steps",
                        "A CTE is easier to read than a nested subquery",
                        "Check each step on its own"]),
                lesson("Window functions", 16,
                       "Window functions calculate across related rows without collapsing them. They make running totals, rankings "
                       "and comparisons with the previous row straightforward.",
                       ["`OVER (PARTITION BY ... ORDER BY ...)` defines the window",
                        "`ROW_NUMBER` and `RANK` number rows within a group",
                        "`LAG` reads the previous row's value"]),
            ]),
        ],
    },
]


class Api:
    def __init__(self) -> None:
        self.token: str | None = None

    def call(self, method: str, path: str, body=None, raw: bytes | None = None, content_type="application/json"):
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        req = urllib.request.Request(f"{API}{path}", data=data, method=method)
        if data is not None:
            req.add_header("Content-Type", content_type)
        if self.token:
            req.add_header("Authorization", f"Bearer {self.token}")
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                text = r.read().decode()
        except urllib.error.HTTPError as e:
            sys.exit(f"{method} {path} failed: {e.code} {e.read().decode()[:300]}")
        return json.loads(text) if text else None

    def upload(self, path: str, file: Path, mime: str):
        boundary = uuid.uuid4().hex
        head = (
            f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{file.name}"\r\n'
            f"Content-Type: {mime}\r\n\r\n"
        ).encode()
        raw = head + file.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
        return self.call("POST", path, raw=raw, content_type=f"multipart/form-data; boundary={boundary}")


def main() -> None:
    email, password = os.environ.get("LMS_ADMIN_EMAIL"), os.environ.get("LMS_ADMIN_PASSWORD")
    if not email or not password:
        sys.exit("Set LMS_ADMIN_EMAIL and LMS_ADMIN_PASSWORD (and LMS_API_URL for a remote site).")
    api = Api()
    api.token = api.call("POST", "/auth/login", {"email": email, "password": password})["access_token"]
    print(f"Signed in to {API}")

    categories = {c["name"]: c["id"] for c in api.call("GET", "/categories")}
    for order, (name, text) in enumerate(CATEGORIES.items()):
        if name not in categories:
            categories[name] = api.call("POST", "/categories", {"name": name, "description": text, "display_order": order})["id"]
            print(f"  category  {name}")
    tags = {t["name"]: t["id"] for t in api.call("GET", "/tags")}

    existing = {c["slug"] for c in api.call("GET", "/teaching/courses")}
    for spec in COURSES:
        if spec["slug"] in existing:
            print(f"  exists    {spec['title']}")
            continue
        course = api.call("POST", "/courses", {
            "title": spec["title"], "subtitle": spec["subtitle"], "description": spec["description"],
            "language_code": "en", "level": spec["level"], "slug": spec["slug"],
        })
        cid = course["id"]

        cover = COVERS / f"{spec['slug']}.jpg"
        if cover.is_file():
            asset = api.upload(f"/courses/{cid}/media", cover, "image/jpeg")
            api.call("PATCH", f"/courses/{cid}", {"thumbnail_media_id": asset["id"]})

        amount, list_price = spec["price"]
        api.call("PUT", f"/courses/{cid}/price", {"amount": amount, "list_price": list_price})

        for name in spec["tags"]:
            if name not in tags:
                tags[name] = api.call("POST", "/tags", {"name": name})["id"]
        api.call("PUT", f"/courses/{cid}/taxonomy", {
            "category_ids": [categories[spec["category"]]], "tag_ids": [tags[t] for t in spec["tags"]],
        })

        first = True
        for title, text, lessons in spec["sections"]:
            sid = api.call("POST", f"/courses/{cid}/sections", {"title": title, "description": text})["id"]
            for item in lessons:
                content = api.call("POST", f"/courses/{cid}/sections/{sid}/contents", {
                    "title": item["title"], "content_type": "ARTICLE", "is_preview": first,
                    "estimated_duration_seconds": item["minutes"] * 60,
                })
                first = False
                api.call("PUT", f"/courses/{cid}/contents/{content['id']}/article", {"body": item["body"], "body_format": "markdown"})
                api.call("PATCH", f"/courses/{cid}/sections/{sid}/contents/{content['id']}/status", {"status": "PUBLISHED"})

        api.call("PATCH", f"/courses/{cid}/status", {"status": "PUBLISHED"})
        print(f"  published {spec['title']}")
    print("Done.")


if __name__ == "__main__":
    main()
