import re

ROLES = {
    "Frontend Developer": ["react", "javascript", "typescript", "html", "css", "vite", "redux", "tailwind", "testing", "git", "figma", "next.js"],
    "Backend Developer": ["python", "node.js", "express", "fastapi", "django", "mongodb", "postgresql", "sql", "rest api", "docker", "git", "redis", "aws"],
    "Data Analyst": ["sql", "python", "excel", "tableau", "power bi", "pandas", "statistics", "data visualization"],
    "Machine Learning Engineer": ["python", "machine learning", "scikit-learn", "tensorflow", "pytorch", "pandas", "numpy", "deep learning", "docker", "sql"],
    "DevOps Engineer": ["docker", "kubernetes", "aws", "terraform", "ci/cd", "linux", "jenkins", "git", "bash", "azure"],
    "Mobile Developer": ["react native", "flutter", "kotlin", "swift", "android", "ios", "firebase", "git", "rest api"],
    "QA Engineer": ["testing", "selenium", "cypress", "jest", "automation", "python", "jira", "git", "sql"],
    "UI/UX Designer": ["figma", "ui design", "ux research", "prototyping", "adobe xd", "wireframing", "css", "html"],
    "Receptionist": ["communication", "customer service", "microsoft office", "scheduling", "data entry", "phone etiquette", "teamwork", "time management"],
    "Project Manager": ["agile", "scrum", "jira", "leadership", "communication", "project management", "stakeholder management", "risk management"],
}

EXTRA = ["java", "c++", "c#", "php", "laravel", "angular", "vue", "golang", "graphql", "mysql", "nlp",
         "computer vision", "spark", "kafka", "ruby", "flask", "problem solving", "teaching", "library management"]

SKILLS = sorted({s for pool in ROLES.values() for s in pool} | set(EXTRA))

ALIASES = {"js": "javascript", "ts": "typescript", "reactjs": "react", "react.js": "react",
           "nodejs": "node.js", "postgres": "postgresql", "mongo": "mongodb", "k8s": "kubernetes"}


def _pat(term):
    return re.compile(r"(?<![a-z0-9+#])" + re.escape(term) + r"(?![a-z0-9+#])")


_PATTERNS = {s: _pat(s) for s in SKILLS}
_ALIAS_PATTERNS = {a: (_pat(a), s) for a, s in ALIASES.items()}


def extract_skills(text: str) -> set:
    t = (text or "").lower()
    found = {s for s, p in _PATTERNS.items() if p.search(t)}
    for p, s in _ALIAS_PATTERNS.values():
        if p.search(t):
            found.add(s)
    return found
