# RoleSync (rebuilt)

FastAPI + MongoDB Atlas backend, React (Vite) frontend, local scikit-learn match model, Groq roadmap AI, Jooble job search.

## 1. Backend (port 8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env   -> then fill in the values
uvicorn app.main:app --reload --port 8000
```

- On first start, when MongoDB is available, the server creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD and seeds
  the `model_training_data` collection from the existing synthetic CSV (or generates demo rows if it is missing).
  The local model trains from MongoDB; admins can review the stored rows and retrain it in Model lab.
- Check http://localhost:8000/health (should say db: connected) and http://localhost:8000/docs.
- Atlas: add your IP under Network Access, and put the DB user's password in MONGODB_URI.

## 2. Frontend (port 5173)

```bash
cd frontend
copy .env.example .env         # Mac/Linux: cp
npm install
npm run dev
```

## Roles

- **Job seeker**: profile + résumé (PDF/TXT/paste), browse jobs, apply, local-model match score, Jooble discovery, Groq roadmap.
- **Recruiter**: post jobs, close/reopen/delete, see applicants ranked by match score, set application status.
- **Admin** (seeded from .env): stats, manage users and jobs, browse MongoDB-stored model examples, retrain/test the match model, and inspect its evaluation in Model lab.
