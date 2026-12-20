from __future__ import annotations

import argparse
import os
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_ROOT = PROJECT_ROOT / "backend"
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv(BACKEND_ROOT / ".env")

from app.security import hash_password

SEED_ID = "rolesync-international-demo-v1"
DEMO_PASSWORD = "RoleSyncDemo!2026"
DEMO_EMAIL_DOMAIN = "example.com"
db = None

RECRUITERS = [
    {
        "name": "Hamza Qureshi",
        "nationality": "Pakistani",
        "city": "Islamabad",
        "country": "Pakistan",
        "location": "Islamabad, Pakistan",
        "company": "Nexora Systems",
        "company_location": "Islamabad, Pakistan",
        "headline": "Engineering Manager - Product Engineering",
        "skills": ["Python", "JavaScript", "Leadership", "Cloud", "Agile", "Git"],
        "bio": "Engineering leader at Nexora Systems, a Pakistani software company headquartered in Islamabad.",
    },
    {
        "name": "Ayesha Malik",
        "nationality": "Pakistani",
        "city": "Lahore",
        "country": "Pakistan",
        "location": "Lahore, Pakistan",
        "company": "NeuralLeap AI",
        "company_location": "Lahore, Pakistan",
        "headline": "Talent Lead - Artificial Intelligence",
        "skills": ["Machine Learning", "Python", "Talent Acquisition", "Data Science", "PyTorch"],
        "bio": "AI recruiting lead at NeuralLeap AI, a Pakistani AI startup headquartered in Lahore.",
    },
    {
        "name": "Bilal Ahmed",
        "nationality": "Pakistani",
        "city": "Karachi",
        "country": "Pakistan",
        "location": "Karachi, Pakistan",
        "company": "Finova Pakistan",
        "company_location": "Karachi, Pakistan",
        "headline": "Senior Technical Recruiter - Fintech",
        "skills": ["Fintech", "Java", "Backend", "Cloud", "Cybersecurity", "Recruiting"],
        "bio": "Technical recruiter at Finova Pakistan, a fintech company headquartered in Karachi.",
    },
    {
        "name": "Fatima Siddiqui",
        "nationality": "Pakistani",
        "city": "Rawalpindi",
        "country": "Pakistan",
        "location": "Rawalpindi, Pakistan",
        "company": "Lumina Tech UK",
        "company_location": "London, UK",
        "headline": "People and Technology Lead",
        "skills": ["UI/UX", "React", "Product Management", "Agile", "Recruiting"],
        "bio": "People and technology lead for Lumina Tech UK, recruiting for its London and international teams.",
    },
    {
        "name": "Zain Abbas",
        "nationality": "Pakistani",
        "city": "Faisalabad",
        "country": "Pakistan",
        "location": "Faisalabad, Pakistan",
        "company": "Vertex Labs USA",
        "company_location": "Austin, Texas, USA",
        "headline": "US Engineering Talent Partner",
        "skills": ["Cloud", "DevOps", "AWS", "Terraform", "Recruiting"],
        "bio": "Engineering talent partner for Vertex Labs USA, a software company headquartered in Austin.",
    },
]

SEEKERS = [
    {
        "name": "Hassan Raza", "nationality": "Pakistani", "city": "Islamabad", "country": "Pakistan",
        "location": "Islamabad, Pakistan", "role": "Frontend Developer", "years": 4,
        "skills": ["React", "JavaScript", "TypeScript", "CSS", "HTML", "Git", "Testing", "REST APIs"],
        "education": "BS Computer Science, National University of Sciences and Technology",
        "interests": "Accessible web products, design systems and frontend performance",
    },
    {
        "name": "Hira Shah", "nationality": "Pakistani", "city": "Lahore", "country": "Pakistan",
        "location": "Lahore, Pakistan", "role": "Backend Developer", "years": 5,
        "skills": ["Python", "FastAPI", "SQL", "MongoDB", "Docker", "REST APIs", "Git", "Redis"],
        "education": "BS Software Engineering, University of Engineering and Technology Lahore",
        "interests": "API design, distributed systems and reliable backend platforms",
    },
    {
        "name": "Usman Tariq", "nationality": "Pakistani", "city": "Peshawar", "country": "Pakistan",
        "location": "Peshawar, Pakistan", "role": "Full-Stack Developer", "years": 3,
        "skills": ["React", "Node.js", "JavaScript", "TypeScript", "SQL", "MongoDB", "Docker", "Git"],
        "education": "BS Computer Science, University of Peshawar",
        "interests": "End-to-end product development and developer tools",
    },
    {
        "name": "Mahnoor Ali", "nationality": "Pakistani", "city": "Karachi", "country": "Pakistan",
        "location": "Karachi, Pakistan", "role": "Python Developer", "years": 2,
        "skills": ["Python", "FastAPI", "SQL", "Pandas", "Git", "REST APIs", "Docker"],
        "education": "BS Information Technology, University of Karachi",
        "interests": "Python services, data automation and workflow platforms",
    },
    {
        "name": "Daniyal Khan", "nationality": "Pakistani", "city": "Multan", "country": "Pakistan",
        "location": "Multan, Pakistan", "role": "Machine Learning Engineer", "years": 4,
        "skills": ["Python", "Scikit-learn", "Pandas", "NumPy", "SQL", "Docker", "Machine Learning", "Git"],
        "education": "MS Data Science, Bahauddin Zakariya University",
        "interests": "Practical machine-learning systems and responsible model deployment",
    },
    {
        "name": "Eman Farooq", "nationality": "Pakistani", "city": "Islamabad", "country": "Pakistan",
        "location": "Islamabad, Pakistan", "role": "Data Analyst", "years": 3,
        "skills": ["SQL", "Python", "Excel", "Tableau", "Pandas", "Statistics", "Git"],
        "education": "BSc Statistics, Quaid-i-Azam University",
        "interests": "Business intelligence, reporting and evidence-based decisions",
    },
    {
        "name": "Saad Chaudhry", "nationality": "Pakistani", "city": "Sialkot", "country": "Pakistan",
        "location": "Sialkot, Pakistan", "role": "UI/UX Designer", "years": 2,
        "skills": ["Figma", "UI Design", "UX Research", "Prototyping", "Adobe XD", "Wireframing", "HTML", "CSS"],
        "education": "BS Multimedia Arts, National College of Arts",
        "interests": "Inclusive mobile interfaces and accessible product design",
    },
    {
        "name": "James Anderson", "nationality": "American", "city": "Austin", "country": "USA",
        "location": "Austin, Texas, USA", "role": "React Native Developer", "years": 5,
        "skills": ["React Native", "React", "JavaScript", "TypeScript", "Firebase", "REST APIs", "Git", "Mobile"],
        "education": "BSc Computer Science, University of Texas at Austin",
        "interests": "Cross-platform mobile products and field-service applications",
    },
    {
        "name": "Olivia Bennett", "nationality": "American", "city": "New York", "country": "USA",
        "location": "New York, USA", "role": "DevOps Engineer", "years": 6,
        "skills": ["AWS", "Docker", "Kubernetes", "Terraform", "Linux", "CI/CD", "Jenkins", "Git"],
        "education": "BS Information Systems, New York University",
        "interests": "Platform engineering, cloud reliability and deployment automation",
    },
    {
        "name": "Ethan Parker", "nationality": "American", "city": "San Francisco", "country": "USA",
        "location": "San Francisco, California, USA", "role": "Cybersecurity Analyst", "years": 4,
        "skills": ["Linux", "Security", "Python", "AWS", "SIEM", "Networking", "Docker", "Git"],
        "education": "BS Cybersecurity, San Jose State University",
        "interests": "Cloud security, incident response and security operations",
    },
    {
        "name": "Oliver Thompson", "nationality": "British", "city": "London", "country": "UK",
        "location": "London, UK", "role": "Junior Software Engineer", "years": 1,
        "skills": ["JavaScript", "Python", "SQL", "Git", "Testing", "React", "HTML", "CSS"],
        "education": "BSc Computer Science, University College London",
        "interests": "Learning product engineering and building maintainable software",
    },
    {
        "name": "Amelia Clarke", "nationality": "British", "city": "Manchester", "country": "UK",
        "location": "Manchester, UK", "role": "AI Engineer", "years": 3,
        "skills": ["Python", "Machine Learning", "PyTorch", "NLP", "Pandas", "Docker", "SQL", "Git"],
        "education": "MSc Artificial Intelligence, University of Manchester",
        "interests": "Applied NLP, AI APIs and responsible intelligent products",
    },
    {
        "name": "George Mitchell", "nationality": "British", "city": "Birmingham", "country": "UK",
        "location": "Birmingham, UK", "role": "QA Engineer", "years": 4,
        "skills": ["Testing", "Selenium", "Cypress", "Jest", "Automation", "Python", "Jira", "Git"],
        "education": "BSc Software Development, Aston University",
        "interests": "Test automation, quality engineering and continuous delivery",
    },
    {
        "name": "Liam Wilson", "nationality": "Canadian", "city": "Toronto", "country": "Canada",
        "location": "Toronto, Canada", "role": "Cloud Engineer", "years": 5,
        "skills": ["AWS", "Azure", "Terraform", "Kubernetes", "Docker", "Linux", "Python", "Git"],
        "education": "BASc Computer Engineering, University of Toronto",
        "interests": "Cloud architecture, infrastructure as code and platform operations",
    },
    {
        "name": "Chinedu Okafor", "nationality": "Nigerian", "city": "Lagos", "country": "Nigeria",
        "location": "Lagos, Nigeria", "role": "Database Developer", "years": 4,
        "skills": ["SQL", "PostgreSQL", "MongoDB", "Python", "Data Modeling", "Git", "REST APIs", "Docker"],
        "education": "BSc Computer Science, University of Lagos",
        "interests": "Database engineering, data migration and high-integrity services",
    },
]

JOBS = [
    ("nexora-frontend", "Hamza Qureshi", "Frontend Engineer", "Nexora Systems", "Islamabad, Pakistan", "React", "Hybrid", "Full-time", 3, ["react", "typescript", "css", "testing", "git"], "PKR 220,000–350,000 per month"),
    ("nexora-fullstack", "Hamza Qureshi", "Full-Stack Software Engineer", "Nexora Systems", "Remote - Pakistan", "React and Node.js", "Remote", "Full-time", 4, ["react", "node.js", "javascript", "mongodb", "docker", "git"], "PKR 300,000–480,000 per month"),
    ("nexora-junior", "Hamza Qureshi", "Junior Software Engineer", "Nexora Systems", "Islamabad, Pakistan", "JavaScript and SQL", "On-site", "Full-time", 0, ["javascript", "sql", "git", "testing"], "PKR 120,000–180,000 per month"),
    ("neuralleap-mle", "Ayesha Malik", "Machine Learning Engineer", "NeuralLeap AI", "Lahore, Pakistan", "Machine learning", "Hybrid", "Full-time", 3, ["python", "machine learning", "scikit-learn", "pandas", "docker", "sql"], "PKR 350,000–600,000 per month"),
    ("neuralleap-ai", "Ayesha Malik", "Applied AI Engineer", "NeuralLeap AI", "Remote - International", "AI applications", "Remote", "Full-time", 4, ["python", "machine learning", "pytorch", "nlp", "docker", "sql"], "USD 65,000–95,000 per year"),
    ("neuralleap-analyst", "Ayesha Malik", "Junior Data Analyst", "NeuralLeap AI", "Lahore, Pakistan", "Data reporting", "Hybrid", "Full-time", 1, ["sql", "python", "excel", "tableau", "statistics"], "PKR 150,000–220,000 per month"),
    ("finova-backend", "Bilal Ahmed", "Backend Engineer - Fintech", "Finova Pakistan", "Karachi, Pakistan", "Python and FastAPI", "Hybrid", "Full-time", 4, ["python", "fastapi", "mongodb", "sql", "docker", "security"], "PKR 320,000–500,000 per month"),
    ("finova-security", "Bilal Ahmed", "Cybersecurity Analyst", "Finova Pakistan", "Karachi, Pakistan", "Security operations", "On-site", "Full-time", 3, ["security", "linux", "python", "networking", "docker"], "PKR 280,000–420,000 per month"),
    ("finova-qa", "Bilal Ahmed", "QA Automation Engineer", "Finova Pakistan", "Remote - Pakistan", "Test automation", "Remote", "Full-time", 2, ["testing", "selenium", "cypress", "automation", "jira", "git"], "PKR 180,000–280,000 per month"),
    ("lumina-designer", "Fatima Siddiqui", "Product Designer", "Lumina Tech UK", "London, UK", "UI/UX design", "Hybrid", "Full-time", 3, ["figma", "ui design", "ux research", "prototyping", "wireframing"], "GBP 48,000–68,000 per year"),
    ("lumina-react", "Fatima Siddiqui", "React Native Developer", "Lumina Tech UK", "Remote - UK", "Mobile development", "Remote", "Full-time", 3, ["react native", "react", "typescript", "firebase", "rest api", "git"], "GBP 55,000–75,000 per year"),
    ("lumina-ai", "Fatima Siddiqui", "AI Solutions Engineer", "Lumina Tech UK", "London, UK", "Applied AI", "Hybrid", "Full-time", 4, ["python", "nlp", "pytorch", "machine learning", "docker", "rest api"], "GBP 65,000–85,000 per year"),
    ("vertex-devops", "Zain Abbas", "Senior DevOps Engineer", "Vertex Labs USA", "Austin, Texas, USA", "Cloud infrastructure", "Hybrid", "Full-time", 5, ["aws", "kubernetes", "terraform", "docker", "linux", "jenkins"], "USD 120,000–155,000 per year"),
    ("vertex-cloud", "Zain Abbas", "Cloud Platform Engineer", "Vertex Labs USA", "Remote - USA", "Cloud platforms", "Remote", "Full-time", 3, ["aws", "azure", "terraform", "kubernetes", "python", "git"], "USD 105,000–145,000 per year"),
    ("vertex-database", "Zain Abbas", "Database Developer", "Vertex Labs USA", "Austin, Texas, USA", "Database engineering", "On-site", "Full-time", 4, ["sql", "postgresql", "mongodb", "python", "data modeling"], "USD 100,000–135,000 per year"),
]

APPLICATIONS = [
    ("Hassan Raza", "nexora-frontend", "shortlisted"),
    ("Hassan Raza", "nexora-fullstack", "reviewing"),
    ("Hassan Raza", "lumina-react", "applied"),
    ("Hira Shah", "nexora-fullstack", "interview"),
    ("Hira Shah", "finova-backend", "hired"),
    ("Hira Shah", "neuralleap-mle", "rejected"),
    ("Usman Tariq", "nexora-fullstack", "shortlisted"),
    ("Usman Tariq", "nexora-junior", "hired"),
    ("Usman Tariq", "lumina-react", "applied"),
    ("Mahnoor Ali", "neuralleap-analyst", "shortlisted"),
    ("Mahnoor Ali", "neuralleap-mle", "rejected"),
    ("Mahnoor Ali", "finova-backend", "reviewing"),
    ("Daniyal Khan", "neuralleap-mle", "interview"),
    ("Daniyal Khan", "neuralleap-ai", "shortlisted"),
    ("Daniyal Khan", "lumina-ai", "applied"),
    ("Eman Farooq", "neuralleap-analyst", "hired"),
    ("Eman Farooq", "lumina-ai", "rejected"),
    ("Eman Farooq", "nexora-fullstack", "applied"),
    ("Saad Chaudhry", "lumina-designer", "interview"),
    ("Saad Chaudhry", "lumina-react", "rejected"),
    ("Saad Chaudhry", "nexora-frontend", "applied"),
    ("James Anderson", "lumina-react", "shortlisted"),
    ("James Anderson", "nexora-fullstack", "applied"),
    ("James Anderson", "vertex-cloud", "rejected"),
    ("Olivia Bennett", "vertex-devops", "interview"),
    ("Olivia Bennett", "vertex-cloud", "hired"),
    ("Olivia Bennett", "lumina-ai", "applied"),
    ("Ethan Parker", "finova-security", "shortlisted"),
    ("Ethan Parker", "vertex-cloud", "rejected"),
    ("Ethan Parker", "finova-backend", "applied"),
    ("Oliver Thompson", "nexora-junior", "shortlisted"),
    ("Oliver Thompson", "lumina-react", "rejected"),
    ("Oliver Thompson", "lumina-designer", "applied"),
    ("Amelia Clarke", "lumina-ai", "interview"),
    ("Amelia Clarke", "neuralleap-ai", "shortlisted"),
    ("George Mitchell", "finova-qa", "hired"),
    ("George Mitchell", "nexora-junior", "reviewing"),
    ("Chinedu Okafor", "vertex-database", "interview"),
    ("Chinedu Okafor", "finova-backend", "applied"),
]


def demo_email(name: str) -> str:
    slug = "-".join(name.lower().replace(".", "").replace("'", "").split())
    return f"{slug}@demo.{DEMO_EMAIL_DOMAIN}"


def verify_cloud_target() -> dict:
    uri = os.getenv("MONGODB_URI", "").strip()
    if not uri:
        raise RuntimeError("MONGODB_URI is not set. Configure backend/.env before running the generator.")
    if uri.startswith("mongodb://localhost") or uri.startswith("mongodb://127.0.0.1"):
        raise RuntimeError(
            "MONGODB_URI points to localhost. Atlas is required; configure MONGODB_URI with an Atlas SRV URI."
        )
    database_name = os.getenv("MONGODB_DATABASE", "").strip()
    if not database_name:
        raise RuntimeError("MONGODB_DATABASE is not set. Configure backend/.env before running the generator.")
    try:
        client = MongoClient(uri, serverSelectionTimeoutMS=8000)
        probe_db = client[database_name]
        probe_db.command("ping")
    except Exception as exc:
        raise RuntimeError(f"Could not connect to the configured MongoDB database: {exc}") from exc

    if uri.startswith("mongodb+srv://"):
        connection_type = "MongoDB Atlas (SRV)"
    else:
        connection_type = "MongoDB (explicit URI)"
    return {
        "database": database_name,
        "connection_type": connection_type,
    }


def seeker_profile(seeker: dict) -> dict:
    resume = (
        f"{seeker['role']} with {seeker['years']} years of experience. "
        f"Education: {seeker['education']}. "
        f"Career interests: {seeker['interests']}. "
        f"Skills: {', '.join(seeker['skills'])}. "
        f"Built project work using {', '.join(seeker['skills'][:4])}."
    )
    return {
        "headline": seeker["role"],
        "location": seeker["location"],
        "skills": seeker["skills"],
        "bio": (
            f"{seeker['role']} based in {seeker['city']}, {seeker['country']}. "
            f"Education: {seeker['education']}. "
            f"Career interests: {seeker['interests']}."
        ),
        "resume_text": resume,
        "resume_filename": f"{seeker['name'].lower().replace(' ', '-')}-resume.txt",
        "detected_skills": sorted(
            __import__("app.ml.skills", fromlist=["extract_skills"]).extract_skills(resume)
        ),
    }


def recruiter_profile(recruiter: dict) -> dict:
    return {
        "headline": recruiter["headline"],
        "location": recruiter["location"],
        "skills": recruiter["skills"],
        "bio": recruiter["bio"],
        "resume_text": (
            f"{recruiter['name']} is a recruiter at {recruiter['company']} "
            f"({recruiter['company_location']}). {recruiter['bio']}"
        ),
        "resume_filename": "company-recruiter-profile.txt",
        "detected_skills": sorted(recruiter["skills"]),
    }


def build_user_document(person: dict, role: str, recruiter: dict | None = None) -> dict:
    now = datetime.now(timezone.utc)
    profile = recruiter_profile(recruiter) if recruiter else seeker_profile(person)
    company = recruiter["company"] if recruiter else ""
    return {
        "_demo_seed_id": SEED_ID,
        "_demo_nationality": person["nationality"],
        "_demo_location": person["location"],
        "_demo_company": company,
        "name": person["name"],
        "email": demo_email(person["name"]),
        "password_hash": hash_password(DEMO_PASSWORD),
        "role": role,
        "status": "active",
        "created_at": now,
        "profile": profile,
    }


def require_cloud_confirmation(mode: str) -> None:
    print(f"\nYou are about to {mode} generator-owned demo records in MongoDB Atlas.")
    answer = input("Type 'YES' to continue: ").strip()
    if answer != "YES":
        print("Aborted: cloud data was not modified.")
        raise SystemExit(2)


def reset_demo(db_handle) -> dict:
    application_result = db_handle.applications.delete_many({"_demo_seed_id": SEED_ID})
    job_result = db_handle.jobs.delete_many({"_demo_seed_id": SEED_ID})
    user_result = db_handle.users.delete_many({"_demo_seed_id": SEED_ID})
    return {
        "applications_deleted": application_result.deleted_count,
        "jobs_deleted": job_result.deleted_count,
        "users_deleted": user_result.deleted_count,
    }


def seed_demo(db_handle) -> dict:
    from app.ml.service import match
    from app.utils import job_text

    inserted_users = 0
    updated_users = 0
    inserted_jobs = 0
    updated_jobs = 0
    inserted_applications = 0
    updated_applications = 0
    skipped_real_users = 0

    recruiter_lookup = {}
    seeker_lookup = {}

    for recruiter in RECRUITERS:
        email = demo_email(recruiter["name"])
        existing = db_handle.users.find_one({"email": email})
        if existing and existing.get("_demo_seed_id") != SEED_ID:
            skipped_real_users += 1
            continue
        document = build_user_document(recruiter, "recruiter", recruiter)
        if existing:
            document.pop("created_at", None)
            db_handle.users.update_one(
                {"_id": existing["_id"]},
                {"$set": document, "$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
            )
            updated_users += 1
            recruiter_lookup[recruiter["name"]] = existing["_id"]
        else:
            result = db_handle.users.insert_one(document)
            inserted_users += 1
            recruiter_lookup[recruiter["name"]] = result.inserted_id

    for seeker in SEEKERS:
        email = demo_email(seeker["name"])
        existing = db_handle.users.find_one({"email": email})
        if existing and existing.get("_demo_seed_id") != SEED_ID:
            skipped_real_users += 1
            continue
        document = build_user_document(seeker, "job_seeker")
        if existing:
            document.pop("created_at", None)
            db_handle.users.update_one(
                {"_id": existing["_id"]},
                {"$set": document, "$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
            )
            updated_users += 1
            seeker_lookup[seeker["name"]] = existing["_id"]
        else:
            result = db_handle.users.insert_one(document)
            inserted_users += 1
            seeker_lookup[seeker["name"]] = result.inserted_id

    recruiter_lookup_full = {r["name"]: r for r in RECRUITERS}
    for job_key, recruiter_name, title, company, location, work_label, work_mode, employment_type, years, skills, salary in JOBS:
        recruiter = recruiter_lookup_full[recruiter_name]
        recruiter_id = recruiter_lookup.get(recruiter_name)
        if recruiter_id is None:
            continue
        description = (
            f"{title} at {company}. Work on {work_label} as part of an international product team. "
            f"Responsibilities include delivering reliable features, collaborating across disciplines, "
            f"documenting technical decisions and contributing to a strong engineering culture. "
            f"Salary: {salary}. "
            f"This role is {work_mode.lower()} and requires {years} years of relevant experience."
        )
        document = {
            "_demo_seed_id": SEED_ID,
            "_demo_job_key": job_key,
            "title": title,
            "company": company,
            "location": location,
            "description": description,
            "skills": skills,
            "employment_type": employment_type,
            "work_mode": work_mode,
            "min_experience": years,
            "recruiter_id": recruiter_id,
            "recruiter_name": recruiter_name,
            "status": "open",
            "created_at": datetime.now(timezone.utc),
        }
        existing = db_handle.jobs.find_one({"_demo_seed_id": SEED_ID, "_demo_job_key": job_key})
        if existing:
            document.pop("created_at", None)
            db_handle.jobs.update_one({"_id": existing["_id"]}, {"$set": document})
            updated_jobs += 1
        else:
            result = db_handle.jobs.insert_one(document)
            inserted_jobs += 1

    job_lookup = {
        row["_demo_job_key"]: row
        for row in db_handle.jobs.find({"_demo_seed_id": SEED_ID})
    }

    seeker_lookup_full = {s["name"]: s for s in SEEKERS}
    for seeker_name, job_key, status in APPLICATIONS:
        seeker_id = seeker_lookup.get(seeker_name)
        job = job_lookup.get(job_key)
        if seeker_id is None or job is None:
            continue
        resume = seeker_profile(seeker_lookup_full[seeker_name])["resume_text"]
        try:
            result = match(resume, job_text(job))
        except Exception as exc:
            raise RuntimeError(f"Could not calculate the real local match for {seeker_name} / {job_key}: {exc}") from exc
        application_key = f"{seeker_name.lower().replace(' ', '-')}::{job_key}"
        now = datetime.now(timezone.utc)
        document = {
            "_demo_seed_id": SEED_ID,
            "_demo_application_key": application_key,
            "job_id": job["_id"],
            "seeker_id": seeker_id,
            "status": status,
            "cover_note": f"Demonstration application from {seeker_name} for {job['title']}.",
            "score": result["score"],
            "label": result["label"],
            "matched_skills": result["matched_skills"],
            "missing_skills": result["missing_skills"],
            "created_at": now,
        }
        existing = db_handle.applications.find_one({"_demo_seed_id": SEED_ID, "_demo_application_key": application_key})
        if existing:
            document.pop("created_at", None)
            db_handle.applications.update_one(
                {"_id": existing["_id"]},
                {"$set": document, "$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
            )
            updated_applications += 1
        else:
            db_handle.applications.insert_one(document)
            inserted_applications += 1

    return {
        "inserted_users": inserted_users,
        "updated_users": updated_users,
        "inserted_jobs": inserted_jobs,
        "updated_jobs": updated_jobs,
        "inserted_applications": inserted_applications,
        "updated_applications": updated_applications,
        "skipped_real_users": skipped_real_users,
    }


def generate_report(db_handle, target: dict) -> dict:
    users = list(db_handle.users.find({"_demo_seed_id": SEED_ID}))
    jobs = list(db_handle.jobs.find({"_demo_seed_id": SEED_ID}))
    applications = list(db_handle.applications.find({"_demo_seed_id": SEED_ID}))

    recruiter_count = sum(u["role"] == "recruiter" for u in users)
    seeker_count = sum(u["role"] == "job_seeker" for u in users)
    nationality_counts = Counter(u["_demo_nationality"] for u in users)
    country_counts = Counter(u["_demo_location"].rsplit(", ", 1)[-1] for u in users)
    status_counts = Counter(a["status"] for a in applications)

    job_by_id = {j["_id"]: j for j in jobs}
    recruiter_by_id = {u["_id"]: u for u in users if u["role"] == "recruiter"}
    seeker_by_id = {u["_id"]: u for u in users if u["role"] == "job_seeker"}

    grouped_jobs = defaultdict(list)
    for job in jobs:
        grouped_jobs[job["company"]].append(job["title"])

    grouped_applications = defaultdict(list)
    for application in applications:
        job = job_by_id.get(application["job_id"])
        if job:
            grouped_applications[job["title"]].append(application["status"])

    valid_references = all(
        application["job_id"] in job_by_id and application["seeker_id"] in seeker_by_id
        for application in applications
    )
    valid_ownership = all(
        job_by_id.get(application["job_id"], {}).get("recruiter_id")
        in recruiter_by_id
        for application in applications
    )
    seeking_with_jobs = {
        seeker_id
        for application in applications
        for seeker_id in [application["seeker_id"]]
    }
    seekers_without_applications = [
        seeker["name"] for seeker in seeker_by_id.values()
        if seeker["_id"] not in seeking_with_jobs
    ]

    report = [
        "# RoleSync Demo Data Report",
        "",
        f"**Generated:** {datetime.now(timezone.utc).isoformat()}",
        f"**Database:** `{target['database']}`",
        f"**Connection:** {target['connection_type']}",
        "",
        "## Verified Counts",
        "",
        f"- Demo users: **{len(users)}**",
        f"- Recruiters: **{recruiter_count}**",
        f"- Job seekers: **{seeker_count}**",
        f"- Job postings: **{len(jobs)}**",
        f"- Applications: **{len(applications)}**",
        "",
        "## Nationality Distribution",
        "",
        "| Nationality | Demo users |",
        "|---|---:|",
    ]
    for nationality in ["Pakistani", "American", "British", "Canadian", "Nigerian"]:
        report.append(f"| {nationality} | {nationality_counts[nationality]} |")
    report.extend(["", "## Country Distribution", "", "| Country | Demo users |", "|---|---:|"])
    for country, count in sorted(country_counts.items()):
        report.append(f"| {country} | {count} |")

    report.extend(["", "## Jobs by Company", ""])
    for company, titles in sorted(grouped_jobs.items()):
        report.append(f"- **{company}:** {', '.join(sorted(titles))}")

    report.extend(["", "## Applications by Status", "", "| Status | Count |", "|---|---:|"])
    for status in ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"]:
        report.append(f"| {status} | {status_counts[status]} |")

    report.extend(["", "## Applications by Job", "", "| Job | Applications |", "|---|---:|"])
    for title, statuses in sorted(grouped_applications.items()):
        report.append(f"| {title} | {len(statuses)} |")

    report.extend(["", "## Recruiters and Postings", ""])
    for recruiter in recruiter_by_id.values():
        recruiter_jobs = [j["title"] for j in jobs if j["recruiter_id"] == recruiter["_id"]]
        report.append(
            f"- **{recruiter['name']}** ({recruiter['_demo_company']}): "
            f"{', '.join(recruiter_jobs) if recruiter_jobs else 'No postings'}"
        )

    report.extend([
        "",
        "## Seekers Without Applications",
        "",
        "- " + ("\n- ".join(seekers_without_applications) if seekers_without_applications else "None"),
        "",
        "## Consistency Checks",
        "",
        f"- Valid application seeker/job references: **{'PASS' if valid_references else 'FAIL'}**",
        f"- Valid recruiter ownership for jobs: **{'PASS' if valid_ownership else 'FAIL'}**",
        f"- Unique demo emails: **{'PASS' if len(users) == len(set(u['email'] for u in users)) else 'FAIL'}**",
        f"- At least 30 applications: **{'PASS' if len(applications) >= 30 else 'FAIL'}**",
        f"- At least 10 jobs: **{'PASS' if len(jobs) >= 10 else 'FAIL'}**",
        f"- Exact 15/5 role split: **{'PASS' if seeker_count == 15 and recruiter_count == 5 else 'FAIL'}**",
        f"- Nationality split: Pakistani={nationality_counts['Pakistani']}, "
        f"American/British={nationality_counts['American'] + nationality_counts['British']}, "
        f"Canadian/Nigerian={nationality_counts['Canadian'] + nationality_counts['Nigerian']}",
        "",
        "## Generator Commands",
        "",
        "```bash",
        "cd backend",
        "python -m scripts.seed_demo_data --dry-run",
        "python -m scripts.seed_demo_data",
        "python -m scripts.seed_demo_data --reset-demo",
        "```",
        "",
    ])
    (PROJECT_ROOT / "DEMO_DATA_REPORT.md").write_text("\n".join(report), encoding="utf-8")

    return {
        "users": len(users),
        "recruiters": recruiter_count,
        "seekers": seeker_count,
        "jobs": len(jobs),
        "applications": len(applications),
        "status_counts": dict(status_counts),
        "seekers_without_applications": seekers_without_applications,
        "valid_references": valid_references,
        "valid_ownership": valid_ownership,
    }


def write_credentials_document() -> None:
    lines = [
        "# RoleSync Demo Test Accounts",
        "",
        f"**Shared demo password:** `{DEMO_PASSWORD}`",
        "",
        "All generated accounts use reserved `@demo.example.com` email addresses.",
        "Plaintext passwords are for local testing only. This file must not be committed.",
        "",
        "## Recruiters",
        "",
        "| Name | Email | Password | Role | Company | Nationality | Location |",
        "|---|---|---|---|---|---|---|",
    ]
    for recruiter in RECRUITERS:
        lines.append(
            f"| {recruiter['name']} | `{demo_email(recruiter['name'])}` | `{DEMO_PASSWORD}` | Recruiter | "
            f"{recruiter['company']} | {recruiter['nationality']} | {recruiter['location']} |"
        )
    lines.extend(["", "## Job Seekers", "", "| Name | Email | Password | Role | Nationality | Location | Professional role |",
                  "|---|---|---|---|---|---|---|"])
    for seeker in SEEKERS:
        lines.append(
            f"| {seeker['name']} | `{demo_email(seeker['name'])}` | `{DEMO_PASSWORD}` | Job seeker | "
            f"{seeker['nationality']} | {seeker['location']} | {seeker['role']} |"
        )
    lines.extend([
        "",
        "## Recruiter Posting and Application Summary",
        "",
    ])
    for recruiter in RECRUITERS:
        jobs = [job[2] for job in JOBS if job[1] == recruiter["name"]]
        lines.append(f"- **{recruiter['name']} - {recruiter['company']}:** {', '.join(jobs)}")
    lines.extend(["", "## Job Seeker Application Summary", ""])
    applications_by_seeker = defaultdict(list)
    for seeker_name, job_key, status in APPLICATIONS:
        job = next((job for job in JOBS if job[0] == job_key), None)
        if job:
            applications_by_seeker[seeker_name].append(
                f"{job[2]} at {job[3]} ({status})"
            )
    for seeker in SEEKERS:
        entries = applications_by_seeker[seeker["name"]]
        lines.append(
            f"- **{seeker['name']}:** "
            f"{'; '.join(entries) if entries else 'No applications'}"
        )
    lines.extend([
        "",
        "## Existing Administrator",
        "",
        "The existing admin account is not changed or overwritten.",
        "If `ADMIN_EMAIL` is configured, that account remains the configured administrator.",
        "The existing admin password is intentionally not printed.",
        "",
    ])
    (PROJECT_ROOT / "DEMO_TEST_ACCOUNTS.md").write_text("\n".join(lines), encoding="utf-8")


def dry_run(db_handle, target: dict) -> None:
    users = db_handle.users.count_documents({"_demo_seed_id": SEED_ID})
    jobs = db_handle.jobs.count_documents({"_demo_seed_id": SEED_ID})
    applications = db_handle.applications.count_documents({"_demo_seed_id": SEED_ID})
    print("Dry run - no database writes will be performed")
    print(f"Database: {target['database']}")
    print(f"Connection: {target['connection_type']}")
    print(f"Existing generator-owned users: {users}")
    print(f"Existing generator-owned jobs: {jobs}")
    print(f"Existing generator-owned applications: {applications}")
    print(f"Planned users: {len(RECRUITERS) + len(SEEKERS)}")
    print(f"Planned recruiters: {len(RECRUITERS)}")
    print(f"Planned job seekers: {len(SEEKERS)}")
    print(f"Planned jobs: {len(JOBS)}")
    print(f"Planned applications: {len(APPLICATIONS)}")


def main() -> int:
    global db
    parser = argparse.ArgumentParser(description="Seed or reset RoleSync international demo data")
    parser.add_argument("--dry-run", action="store_true", help="Connect and report without writing")
    parser.add_argument("--reset-demo", action="store_true", help="Delete only records marked by this generator")
    args = parser.parse_args()

    try:
        target = verify_cloud_target()
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    try:
        from app.db import db as app_db
        db = app_db
        if db.name != target["database"]:
            raise RuntimeError(
                f"Existing db.py selected '{db.name}', but MONGODB_DATABASE selected '{target['database']}'."
            )
    except Exception as exc:
        print(f"ERROR: Could not reuse the existing RoleSync database connection: {exc}", file=sys.stderr)
        return 1

    print(f"Database: {target['database']}")
    print(f"Connection: {target['connection_type']}")

    if args.dry_run:
        dry_run(db, target)
        return 0

    if args.reset_demo:
        require_cloud_confirmation("reset")
        counts = reset_demo(db)
        print("Reset complete:")
        for key, value in counts.items():
            print(f"- {key}: {value}")
        generate_report(db, target)
        return 0

    require_cloud_confirmation("seed")
    try:
        db.users.create_index("email", unique=True)
        db.applications.create_index([("job_id", 1), ("seeker_id", 1)], unique=True)
        db.jobs.create_index([("_demo_seed_id", 1), ("_demo_job_key", 1)])
        db.applications.create_index([("_demo_seed_id", 1), ("_demo_application_key", 1)])
        counts = seed_demo(db)
        write_credentials_document()
        report = generate_report(db, target)
    except Exception as exc:
        print(f"ERROR: Demo seeding failed: {exc}", file=sys.stderr)
        return 1

    print("Demo data seeded:")
    for key, value in counts.items():
        print(f"- {key}: {value}")
    print("Verified database totals:")
    for key in ("users", "recruiters", "seekers", "jobs", "applications"):
        print(f"- {key}: {report[key]}")
    print("Credentials: " + str(PROJECT_ROOT / "DEMO_TEST_ACCOUNTS.md"))
    print("Report: " + str(PROJECT_ROOT / "DEMO_DATA_REPORT.md"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
