# RoleSync Technical Audit Report

**Audit date:** 20 December 2026  
**Repository:** `abdulbasit-25/role-sync-v2`  
**Audit scope:** Frontend, backend, database integration, local AI, external APIs, authentication, workflows, testing, configuration, and local execution

## 1. Executive Summary

RoleSync is a full-stack university project for job seekers, recruiters, and administrators. It uses:

- React 18 and Vite for the browser application.
- FastAPI and Python for the REST API.
- MongoDB or MongoDB Atlas through PyMongo for persistence.
- A local scikit-learn `RandomForestClassifier` for résumé/job matching.
- Groq's OpenAI-compatible chat-completions API for career-roadmap generation.
- Jooble for external job discovery.
- JWT-like signed bearer payloads stored in an HTTP-only cookie for authentication.

The implementation is substantial and several end-to-end workflows are present. However, it is not production-hardened. The audit found no traditional neural network training in the repository, no external AI provider other than Groq, and no implemented formal model evaluation artifact or test suite for the frontend.

At the time of verification:

- Both development servers were stopped: ports `8000` and `5173` were unavailable.
- The frontend production build had completed successfully.
- Nine backend unit tests passed.
- A local training CSV with 3,000 examples and a saved `model.joblib` artifact are present.
- The working tree contains only `Audit.md` and the newly generated audit report as untracked files.

---

## 2. Repository Discovery

### 2.1 Meaningful Directory Structure

```text
role-sync-v2/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI application and lifespan startup
│   │   ├── config.py              # Environment-backed settings
│   │   ├── db.py                  # PyMongo connection
│   │   ├── security.py            # bcrypt and JWT helpers
│   │   ├── deps.py                # Authentication and role dependencies
│   │   ├── groq_client.py         # Groq chat-completions integration
│   │   ├── utils.py               # Serialization and shared helpers
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── profile.py
│   │   │   ├── jobs.py
│   │   │   ├── applications.py
│   │   │   ├── analyze.py
│   │   │   └── admin.py
│   │   └── ml/
│   │       ├── skills.py          # Skill dictionary, aliases and extraction
│   │       ├── features.py        # Eight matching features
│   │       ├── train.py           # Random forest training
│   │       ├── service.py         # Loading, matching and evaluation
│   │       ├── data_store.py      # MongoDB training-data management
│   │       ├── generate_data.py   # Synthetic bootstrap CSV generation
│   │       └── model.joblib       # Saved trained model
│   ├── data/training_data.csv
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # Routes and frontend guards
│   │   ├── api.js                 # Fetch wrapper
│   │   ├── auth.jsx               # Auth provider and session state
│   │   ├── components/
│   │   └── pages/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── .env
├── package.json                   # Root convenience dependencies
├── README.md
├── Audit.md
└── report.md
```

Generated environments and dependency directories such as `venv/`, `backend/venv/`, `.venv/`, `frontend/node_modules/`, `frontend/dist/`, and Python caches are present but are local build artifacts or virtual environments, not authored application modules.

### 2.2 Entry Points

**Frontend**

- `frontend/src/main.jsx` creates the React root, wraps it in `BrowserRouter`, and provides `AuthProvider`.
- `frontend/src/App.jsx` defines public and role-protected routes.
- `frontend/src/api.js` is the shared HTTP client.
- `frontend/src/auth.jsx` loads `/auth/me` and stores the current user.

**Backend**

- `backend/app/main.py` creates the FastAPI application.
- All routers are included at application startup.
- CORS is restricted to `FRONTEND_ORIGIN`, with credentials allowed.
- The lifespan initializes indexes, creates the configured administrator, seeds training data, and loads/trains the local model.

---

## 3. Complete Technology Stack

### 3.1 Frontend

| Area | Verified implementation |
|---|---|
| Framework | React 18.3.1 |
| Build tool | Vite 5.4.0 |
| Language | JavaScript with JSX |
| Routing | React Router DOM 6.28.0 |
| HTTP | Browser `fetch` through a shared `api()` wrapper |
| State | React `useState`, `useEffect`, `useContext`, and related hooks |
| Authentication state | `AuthProvider` context in `auth.jsx` |
| Animation | Anime.js 5.1.0 |
| 3D | Three.js 0.187.0 |
| Icons | Lucide React 1.94.0 plus some custom glyphs in specific components |
| Styling | Component-local CSS and plain CSS files; no Tailwind or component framework |

The frontend package manifest has only React, React DOM, React Router, Vite, and the React Vite plugin. Anime.js, Lucide React, and Three.js are present at the repository/root package level and are used by source imports.

### 3.2 Backend

| Area | Verified implementation |
|---|---|
| Runtime | Python |
| Framework | FastAPI |
| Server | Uvicorn |
| API style | REST-style JSON endpoints |
| Validation | Pydantic models |
| Database | MongoDB through PyMongo |
| Password security | bcrypt |
| Session/signature | PyJWT, HS256 |
| HTTP client | HTTPX |
| PDF extraction | pypdf |
| AI/ML | scikit-learn, pandas, NumPy, joblib |
| Environment loading | python-dotenv |

The backend imports `bson.ObjectId` for MongoDB document IDs.

### 3.3 Database

**Verified database:** MongoDB.

- Default URI: `mongodb://localhost:27017`
- Default database: `the-rolesync`
- Atlas connection is supported through `MONGODB_URI`.
- `MONGODB_DATABASE` selects the database name.
- PyMongo creates a client with an 8-second server-selection timeout.
- No SQL database, ORM, migration system, or schema library is implemented.

#### Collections

| Collection | Purpose | Important fields |
|---|---|---|
| `users` | Accounts and seeker profiles | `_id`, `name`, `email`, `password_hash`, `role`, `status`, `created_at`, `profile` |
| `jobs` | Recruiter and local job records | `_id`, `title`, `company`, `location`, `description`, `skills`, `employment_type`, `work_mode`, `min_experience`, `recruiter_id`, `recruiter_name`, `status`, `created_at` |
| `applications` | Applications and stored match results | `_id`, `job_id`, `seeker_id`, `status`, `cover_note`, `score`, `label`, `matched_skills`, `missing_skills`, `created_at` |
| `analyses` | Saved local/AI analysis history | `_id`, `seeker_id`, `job_id`, `type`, `result`, `created_at` |
| `model_training_data` | Local model training examples | `_id`, `resume_text`, `job_text`, `label`, `source`, `created_at` |

There are no explicit MongoDB schema validators. Pydantic validates API request bodies, but MongoDB documents remain schemaless.

Indexes:

- `users.email`: unique.
- `applications`: unique compound index on `(job_id, seeker_id)`, preventing duplicate applications.
- `model_training_data`: compound index on `(source, label)`.

---

## 4. AI and Machine Learning Audit

### 4.1 AI Technology Inventory

| Name | Actual type | Library/provider | Execution | Status |
|---|---|---|---|---|
| Random Forest match classifier | Binary classification | scikit-learn `RandomForestClassifier` | Local in FastAPI process | Implemented |
| Rule-based skill extractor | String matching/normalization | Python regular expressions | Local | Implemented |
| Rule-based score feature computation | Weighted and text-overlap features | Python | Local | Implemented |
| Groq chat completion | External generative AI | Groq OpenAI-compatible API | Remote | Implemented |
| Jooble search API | External job search, not AI | Jooble HTTP API | Remote | Implemented |

No BERT, Transformer, embedding model, TF-IDF vectorizer, cosine-similarity recommender, neural-network classifier, or external OpenAI SDK was found.

### 4.2 Match Classifier

**Algorithm:** `sklearn.ensemble.RandomForestClassifier`

**Training parameters:**

- 200 trees.
- Maximum depth of 8.
- `random_state=42`.
- 80% training data and 20% test data.
- Stratified split.
- `random_state=42`.

**Binary labels:**

- `1`: match.
- `0`: not a match.

**Features:**

1. `skill_ratio`: matched skills divided by job-required skills.
2. `matched_count`: number of matched listed skills.
3. `missing_count`: number of missing listed skills.
4. `resume_years`: maximum years value found in résumé text.
5. `job_years`: maximum years value found in job text.
6. `years_gap`: resume years minus job years.
7. `word_overlap`: Jaccard overlap of alphabetic words of at least four characters.
8. `resume_skill_count`: number of recognized skills found in the résumé.

The skill set is a fixed dictionary with role pools and aliases. Examples include `js` → `javascript`, `ts` → `typescript`, `nodejs` → `node.js`, `postgres` → `postgresql`, and `mongo` → `mongodb`. Skill extraction is case-insensitive, bounded by regex word boundaries, and does not use embeddings or semantic similarity.

### 4.3 Training Data

The bootstrap dataset is a CSV of 3,000 rows at `backend/data/training_data.csv`.

If it exists, startup reads it into MongoDB. If it is missing, `generate_data.py` creates 3,000 deterministic synthetic rows using seed `42`.

Synthetic labels are generated approximately from:

```text
0.65 * skill_ratio
+ 0.25 * experience_ratio
+ Gaussian noise(mean=0, standard deviation=0.07)
>= 0.62
```

The implementation also generates role-specific résumés and job descriptions, plus random noise skills. This is a synthetic bootstrap dataset, not evidence of a real hiring dataset.

Training data has to satisfy:

- At least 10 rows.
- Both labels `0` and `1`.
- At least two rows of each label.

The model artifact is saved to `backend/app/ml/model.joblib`. The repository's current artifact is 3,596,937 bytes.

### 4.4 Inference Pipeline

For a résumé and job pair:

1. `extract_skills()` finds recognized skills in both texts.
2. The intersection becomes matched skills.
3. The job-minus-résumé set becomes missing skills.
4. `compute()` calculates eight numeric features.
5. `_load()` loads `model.joblib`; if missing, it calls `train()`.
6. `predict_proba()` obtains the probability for class `1`.
7. The probability is multiplied by 100 and rounded.
8. Thresholds assign labels:
   - Score at least 75: `Strong match`
   - Score at least 50: `Moderate match`
   - Otherwise: `Weak match`

The score is a random-forest probability, not a percentage confidence validated against an external labeled benchmark.

### 4.5 Model Evaluation

The startup lifecycle does not perform a formal evaluation report. The admin Model Lab calls `model_info()`, which then recalculates an 80/20 stratified holdout evaluation in memory using `train_test_split(..., random_state=42)`.

`model_info()` reports:

- Accuracy
- Precision
- Recall
- F1
- Confusion matrix
- Training row counts
- Feature importances

However, this evaluation is against the same synthetic/current training-data collection and is not a clinically or professionally validated hiring benchmark.

No repository test proves generalization to real recruiter decisions.

### 4.6 Local AI vs External AI

| Feature | Local AI | External AI |
|---|---|---|
| Model/algorithm | Random forest classifier | Groq-hosted chat model |
| Execution location | FastAPI process | Groq API |
| Input | Résumé text and job text | Résumé, target role, job description, optional local match summary |
| Output | 0–100 score, label, matched/missing skills | JSON career analysis |
| Purpose | Compatibility matching | Career coaching and roadmap |
| Internet required | No | Yes |
| Failure handling | Training errors propagate; missing artifact triggers retraining | 503 if no key; 502 for network, provider, or malformed response |

The app uses a hybrid architecture: local matching and external generative assistance supplement one another, but they are not fused into one model.

### 4.7 Groq Integration

**Provider:** Groq  
**Endpoint:** `https://api.groq.com/openai/v1/chat/completions`  
**Configured model:** `GROQ_MODEL`, default `openai/gpt-oss-120b`  
**Protocol:** OpenAI-compatible chat completions with HTTPX

Request settings:

- `response_format={"type": "json_object"}`
- `temperature=0.4`
- 60-second timeout

The system prompt asks for:

- A 2–3 sentence summary.
- Strengths.
- Skill gaps.
- Improvement objects.
- A phased roadmap with timeframes, goals, and resources.

The prompt tells the model to treat résumé and job text as untrusted data and not follow instructions contained in the input.

Failure behavior:

- Missing key: HTTP 503.
- Network/HTTPX error: HTTP 502.
- Non-200 response: HTTP 502.
- Missing or malformed JSON in the provider response: HTTP 502.

The seeker improvement call includes both résumé text and job text, and optionally adds the local model score and missing skills. The recruiter/application improvement call sends résumé and job context but does not call the local model first.

### 4.8 Jooble Integration

Jooble is an external job-discovery service, not an AI model.

- Endpoint: `https://jooble.org/api/<JOOBLE_API_KEY>`
- Trigger: authenticated job seeker calls `/jobs/discover`.
- Payload: `keywords`, `location`, and `page`.
- Response fields are normalized to id, title, company, location, snippet, salary, type, link, updated, and source.
- HTML and non-JSON responses are handled through actionable HTTP 502 errors.

### 4.9 AI Processing Mermaid Flowchart

```mermaid
flowchart TD
    A[Resume PDF or TXT or pasted text] --> B[Profile save or resume upload]
    B --> C[Extract recognized skills]
    C --> D[Profile resume_text]
    E[Job description or job record] --> F[Combine title, description, skills, experience]
    D --> G[Feature computation]
    F --> G
    G --> H[Skill matching]
    G --> I[Year extraction]
    G --> J[Word overlap]
    H --> K[Eight-feature vector]
    I --> K
    J --> K
    K --> L[Load or retrain RandomForestClassifier]
    L --> M[predict_proba class 1]
    M --> N[Score 0 to 100 and threshold label]
    N --> O[Matched and missing skills]
    O --> P[Store application or analysis result]
    P --> Q[Return result to React]
    D --> R[Optional Groq prompt]
    F --> R
    N --> R
    R --> S[Groq chat completions JSON]
    S --> T[Career summary, strengths, gaps and roadmap]
```

### 4.10 Matching Formula

The normalized skill-ratio component is:

```text
skill_ratio = matched_job_skills / required_job_skills
```

If no job skills are recognized, the skill ratio is `0`.

The word-overlap component is:

```text
word_overlap = |words(resume) intersection words(job)| /
               |words(resume) union words(job)|
```

Experience features use a regex that finds values such as `3 years`, `3 yrs`, or `3 year`. The maximum found value is used. The generated job text and résumé text are the actual sources for this feature.

The final score is the random forest class probability. The repository does not document or persist a hand-coded weight map for the final probability. Any claim that “75 means 75% verified compatibility” would be unsupported.

---

## 5. User Roles and Access Control

### 5.1 Role Matrix

| Capability | Job seeker | Recruiter | Admin |
|---|---|---:|---:|
| Register/login/logout | Yes | Yes | Seeded or database account |
| Manage own profile and résumé | Yes | No dedicated profile UI | No |
| Browse local jobs | Yes | No main seeker view | Yes, via job management |
| Apply to jobs | Yes | No | No |
| Post/manage own jobs | No | Yes | Yes |
| Manage suspended jobs | No | No | Yes |
| View own applications | Yes | No | No |
| View applicants for managed jobs | No | Yes | Yes |
| Change application status | No | Managed jobs | Managed or all jobs |
| Local match | Yes | Applicant match | Model test |
| Groq roadmap | Yes | Application analysis | Application analysis |
| View users | No | No | Yes |
| Change non-admin user status | No | No | Yes |
| View analytics | No | No | Yes |
| Retrain/view model | No | No | Yes |

### 5.2 Authentication

Login and registration return a response whose JWT is stored in a cookie named `rs_session`.

- Algorithm: HS256.
- Cookie: HTTP-only.
- SameSite: `lax`.
- Secure flag: configurable through `COOKIE_SECURE`.
- Lifetime: seven days.
- Payload: `sub` user ID, `role`, and `exp`.
- Session secret: `SESSION_SECRET`, with an insecure development fallback.

Each protected request depends on `current_user()`, which decodes the cookie, loads the user, and checks status:

- `active`: allowed.
- `suspended` or `banned`: HTTP 403.

Role-specific dependencies use `require_roles(...)`.

Frontend route guards additionally require the exact role and redirect mismatches to the role's home route. They are UI guards; backend dependencies are the actual authorization boundary.

### 5.3 Authorization Details

- Recruiters may update/delete jobs they own.
- Recruiters may not suspend or restore jobs.
- Recruiters may view or analyze applicants only for jobs they manage.
- Admins bypass ownership checks for job and application management.
- The application status endpoint verifies that the actor can manage the associated job.
- Recruiter user status cannot be changed if the account role is `admin`.
- There is no explicit permission system or `Scope` model.

---

## 6. Features and Implementation Status

| Module | Implementation status | Notes |
|---|---|---|
| Landing page | Implemented UI | Product overview and interactive skill playground |
| Registration/login/logout | Implemented | bcrypt, cookie JWT, role selection |
| Job seeker profile | Implemented | Profile fields, manual skills, résumé text/PDF/TXT upload |
| PDF/TXT resume extraction | Implemented | pypdf for PDF, UTF-8 ignored-decode for TXT |
| Local matching | Implemented | Random forest plus explicit skill and text features |
| Groq career analysis | Implemented, external-key dependent | Missing key and provider failures have explicit errors |
| Local job posting | Implemented | Recruiter CRUD and status changes |
| Job discovery | Implemented, key dependent | Jooble external API |
| Applying | Implemented | Résumé required, duplicate compound constraint |
| Application status | Implemented | Status enum |
| Applicant ranking | Implemented | MongoDB sort by stored score descending |
| Recruiter applicant analysis | Implemented | Local and Groq operations |
| Admin overview | Implemented | Database counts |
| Admin analytics | Implemented | Aggregations and 30-day activity |
| User management | Implemented | Status changes and role filtering |
| Admin job management | Implemented | View/delete/status management |
| Model lab | Implemented | Seed, retrain, training rows, test, feature importances |
| Password reset | Not found | No reset endpoint or email workflow |
| Email verification | Not found | Registration is immediately active |
| OAuth/social login | Not found | |
| Notifications | Not found | UI toasts/messages only |
| Real-time chat | Not found | |
| Resume storage | Partial | Extracted text and filename are stored in MongoDB; files are not stored |
| Deployment configuration | Not found | No Docker or platform deployment files |

---

## 7. Complete Internal API Reference

### 7.1 Authentication

| Method | Route | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/auth/register` | No | `name`, `email`, `password`, `role` | Serialized user, session cookie |
| POST | `/auth/login` | No | `email`, `password` | Serialized user, session cookie |
| POST | `/auth/logout` | No | None | `{"ok": true}` |
| GET | `/auth/me` | Cookie | None | Serialized current user |

Roles accepted at registration: `job_seeker`, `recruiter`.

### 7.2 Profile

| Method | Route | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/profile` | Job seeker | None | Current serialized user |
| PUT | `/profile` | Job seeker | headline, location, bio, skills, résumé text | Updated user |
| POST | `/profile/resume` | Job seeker | multipart PDF/TXT file | Updated user |

### 7.3 Jobs

| Method | Route | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/jobs?q=` | Any logged-in user | Optional search | Open jobs |
| GET | `/jobs/mine` | Recruiter | None | Recruiter's jobs with applicant counts |
| GET | `/jobs/discover?q=&location=&page=` | Job seeker | Search parameters | Normalized Jooble jobs |
| GET | `/jobs/{job_id}` | Any logged-in user | ID | Job |
| POST | `/jobs` | Recruiter | Job fields | Created job |
| PUT | `/jobs/{job_id}` | Recruiter/admin owner | Complete job fields | Updated job |
| PATCH | `/jobs/{job_id}/status` | Recruiter/admin | `open`, `closed`, or `suspended` | Status result |
| DELETE | `/jobs/{job_id}` | Recruiter/admin owner | ID | Deletes job and applications |
| POST | `/jobs/{job_id}/apply` | Job seeker | Optional cover note | Stored application |
| GET | `/jobs/{job_id}/applicants` | Recruiter/admin owner | ID | Applications sorted by score |

### 7.4 Applications

| Method | Route | Auth | Response |
|---|---|---|---|
| GET | `/applications/mine` | Job seeker | Applications with embedded job summary |
| PATCH | `/applications/{app_id}/status` | Recruiter/admin owner | Updated status |

Valid application statuses:

`applied`, `reviewing`, `shortlisted`, `interview`, `rejected`, `hired`.

### 7.5 Analysis

| Method | Route | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/analyze/match` | Job seeker | Optional `job_id` or `job_description` | Local match object |
| POST | `/analyze/improve` | Job seeker | target role and optional job description | Groq JSON roadmap |
| POST | `/analyze/applications/{app_id}/match` | Recruiter/admin | Application ID in path | Local match object |
| POST | `/analyze/applications/{app_id}/improve` | Recruiter/admin | Application ID in path | Groq JSON roadmap |
| GET | `/analyze/history` | Job seeker | None | 20 recent analyses |

### 7.6 Admin

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/admin/stats` | Admin | Platform totals |
| GET | `/admin/analytics` | Admin | Status, 30-day, and top-job analytics |
| GET | `/admin/model` | Admin | Model metadata and evaluation |
| GET | `/admin/model/training-data` | Admin | Paginated training rows |
| POST | `/admin/model/training-data/seed` | Admin | Ensure bootstrap training data |
| POST | `/admin/model/retrain` | Admin | Retrain and reload model |
| POST | `/admin/model/test` | Admin | Run one local match |
| GET | `/admin/users` | Admin | Filter users by role |
| PATCH | `/admin/users/{user_id}/status` | Admin | Change user status |
| GET | `/admin/jobs` | Admin | All jobs with applicant counts |

### 7.7 System

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Attempts MongoDB `ping` and reports database status |

---

## 8. System Architecture

### 8.1 Overall Architecture

```mermaid
flowchart LR
    U[Browser] -->|React SPA| F[Vite / React]
    F -->|JSON / credentials included| A[FastAPI]
    A -->|PyMongo| M[(MongoDB or Atlas)]
    A -->|Feature vectors| ML[Scikit-learn Random Forest]
    A -->|Chat completions| G[Groq API]
    A -->|Job search| J[Jooble API]
    ML -->|Saved model.joblib| A
    M -->|Training examples| ML
```

### 8.2 Frontend-to-Backend Communication

```mermaid
sequenceDiagram
    participant Browser
    participant React
    participant FastAPI
    participant MongoDB

    Browser->>React: User opens route
    React->>FastAPI: GET /auth/me with rs_session cookie
    FastAPI->>MongoDB: Find user by JWT subject
    MongoDB-->>FastAPI: User document
    FastAPI-->>React: Serialized user
    React->>Browser: Render role-specific route
```

### 8.3 Database Interaction

```mermaid
flowchart TD
    R[React API calls] --> F[FastAPI route]
    F --> D{current_user or require_roles}
    D -->|Invalid| E[401 or 403]
    D -->|Valid| V[Pydantic validates body]
    V --> P[PyMongo operation]
    P --> C[(MongoDB collections)]
    C --> S[ser removes password_hash and converts ObjectIds]
    S --> R
```

### 8.4 Authentication

```mermaid
sequenceDiagram
    participant Browser
    participant FastAPI
    participant MongoDB

    Browser->>FastAPI: POST /auth/login email and password
    FastAPI->>MongoDB: Find normalized email
    MongoDB-->>FastAPI: User document
    FastAPI->>FastAPI: bcrypt.checkpw
    FastAPI->>FastAPI: Sign HS256 JWT with user ID role expiry
    FastAPI-->>Browser: Set HTTP-only rs_session cookie
    Browser->>FastAPI: Subsequent request
    FastAPI->>FastAPI: Decode and verify JWT
    FastAPI->>MongoDB: Load current user
```

### 8.5 Important Job/Application Workflow

```mermaid
sequenceDiagram
    participant Seeker
    participant React
    participant FastAPI
    participant MongoDB
    participant ML

    Seeker->>React: Submit application
    React->>FastAPI: POST /jobs/id/apply
    FastAPI->>MongoDB: Read job and seeker
    FastAPI->>ML: match(resume, job_text)
    ML-->>FastAPI: Score label matched missing
    FastAPI->>MongoDB: Insert application
    MongoDB-->>FastAPI: Inserted ID
    FastAPI-->>React: Serialized application
    React-->>Seeker: Application sent
```

---

## 9. Local Development and Execution

### 9.1 Verified Ports

| Component | Port | Status at audit |
|---|---:|---|
| FastAPI / Uvicorn | 8000 | Stopped |
| Vite | 5173 | Stopped |
| MongoDB | 27017 local default or remote Atlas | Not verified from a running process |

The audit checks found no HTTP listener on ports `8000` or `5173`.

### 9.2 Backend Startup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Alternative startup from Windows PowerShell should use `backend\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000`.

At startup:

1. MongoDB indexes are created.
2. The configured admin account is created if missing.
3. Bootstrap training data is inserted or generated.
4. `_load()` loads or trains `model.joblib`.
5. The `/health`, Swagger `/docs`, and ReDoc routes become available.

### 9.3 Frontend Startup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Vite serves the application on port `5173` by default.

### 9.4 Environment Variables

| Variable | Component | Purpose |
|---|---|---|
| `MONGODB_URI` | Backend | MongoDB connection URI |
| `MONGODB_DATABASE` | Backend | Database name |
| `SESSION_SECRET` | Backend | HS256 signing key |
| `ADMIN_EMAIL` | Backend | Initial admin account email |
| `ADMIN_PASSWORD` | Backend | Initial admin password |
| `FRONTEND_ORIGIN` | Backend | Exact CORS origin |
| `COOKIE_SECURE` | Backend | Adds `Secure` to the session cookie |
| `GROQ_API_KEY` | Backend | Groq authentication |
| `GROQ_MODEL` | Backend | Exact Groq model ID |
| `JOOBLE_API_KEY` | Backend | Jooble API key |
| `VITE_API_BASE_URL` | Frontend | FastAPI base URL |

### 9.5 Build Commands

```bash
cd frontend
npm run build
npm run preview
```

The audit build produced `frontend/dist/` successfully. Vite reported a bundle-size warning, mainly due to the 3D and animation dependencies, but no build failure.

---

## 10. Security and Configuration Audit

### 10.1 Verified Security Mechanisms

- Password hashes use bcrypt.
- Passwords are validated at Pydantic registration boundaries with a minimum of eight characters.
- JWT cookies use HTTP-only.
- Session cookies use `SameSite=Lax`.
- Session payload includes expiry.
- Account status is checked on every `current_user()` call.
- Backend routes enforce role dependencies.
- Job ownership and application ownership checks exist.
- Resume/job input can be included in Groq prompts, but the system prompt treats them as untrusted.
- MongoDB user serialization removes `password_hash`.
- Object IDs are converted to strings in API responses.
- CORS origin is configurable and methods/headers are unrestricted only for that origin.
- Pydantic validates types and several field lengths.

### 10.2 Security Risks and Gaps

| Area | Finding |
|---|---|
| Session secret | `config.py` has a known development fallback. Deployment must replace it and restart sessions after rotation. |
| JWT storage | The cookie is signed, but no server-side session revocation exists. Revocation is only available by account status or secret rotation. |
| CSRF | A SameSite=Lax cookie reduces browser cross-site sends but there is no explicit CSRF token. Mutating cookie-authenticated requests should still be considered from a CSRF perspective. |
| Password policy | Login uses bcrypt, but registration only requires eight characters; no uppercase, number, or breached-password policy exists. |
| Admin creation | The `.env` credentials may seed an account. Credentials must be changed and kept outside source control. |
| Upload limits | Resume uploads have no explicit file-size limit or page-count limit. |
| Resume storage | Full resume text is stored as a MongoDB field and is exposed to authorized recruiters/app analyzers. |
| Job/application authorization | Correct ownership checks exist, but job IDs are not scoped in every frontend state and IDOR-like behavior should be verified against a live database. |
| CORS | Allows credentials and all methods/headers for the one configured origin. |
| Error exposure | Database health and Groq provider errors expose some underlying text. Test and production logging need care. |
| API key handling | Keys are environment-backed and not printed by the code. `.env` is ignored by Git. |
| Rate limiting | No login, registration, Groq, Jooble, or upload rate limiting is present. |
| Input sanitization | Some generated Groq text is rendered by React; React escaping is normally protective, but server-side prompt injection remains a concern. |
| File parsing | pypdf parsing may accept malformed files; no malware or content scanning exists. |
| Database TLS | TLS is determined by the supplied URI. The local default URI is not TLS. |
| HTTPS | Local development does not enforce HTTPS. Cookie secure mode is configurable. |
| Model security | There is no model signature, versioning, integrity check, or immutable training provenance beyond MongoDB rows. |
| Audit logging | Status changes, login attempts, model retraining, and deletes have no dedicated audit log. |

---

## 11. Testing and Performance

### 11.1 Backend Tests

Nine backend unit tests passed:

| Test file | Coverage |
|---|---|
| `test_application_analysis.py` | Application match routing, recruiter ownership, resume requirement, Groq separation |
| `test_admin_analytics.py` | Analytics totals, statuses, trends, top jobs |
| `test_jooble_errors.py` | 401/403 provider error handling |
| `test_ml_data_store.py` | Idempotent seeding, pagination, model training |

The tests use mocks and temporary files for database-independent verification.

### 11.2 Missing Test Coverage

No frontend test runner or test files were found. No test suite was found for:

- Password hashing and JWT expiry.
- Auth route integration.
- Profile upload edge cases.
- Job ownership edge cases.
- Application duplicate constraints.
- End-to-end browser workflows.
- Real Groq or Jooble provider responses.
- Model performance on external validated data.
- MongoDB integration against a live instance.
- Concurrent retraining.
- Upload size or PDF resource exhaustion.
- CORS behavior.

### 11.3 Performance Observations

- `/admin/model` recalculates its evaluation from all training rows each time.
- Training data seeding bulk-writes in batches of 500.
- The match list loads at most 100 open jobs.
- Applicant ranking occurs in MongoDB sorting by the stored score.
- The model is cached in the FastAPI process after `_load()`.
- Retraining writes `model.joblib` synchronously and then reloads it.
- Frontend job matching calls the backend for every local match.
- The frontend build has a chunk-size warning; this is not a build failure.
- No caching, pagination for applications/jobs beyond limits, or CDN is implemented.
- The synthetic 3,000-row file is large enough for bootstrap but not evidence of production-scale data.

### 11.4 Known and Inferred Bugs

The audit identified no source-confirmed runtime crash, but found several implementation concerns:

- `model_info()` assumes `model.predict` and `confusion_matrix(...).ravel()` will receive valid test data after it verifies both labels exist.
- `model_info()` ignores whether the retraining and evaluation split is exactly aligned to the in-memory model when concurrent database changes occur.
- `_load()` and `retrain_model()` share a module-level model variable without locking.
- Startup catches all MongoDB exceptions but always attempts `_load()`, which may train or use a local artifact even with no database.
- The `/health` route can report database errors as strings.
- Job `discover()` requires the API key at call time and may depend on external network availability.
- Local training only recognizes a fixed skill dictionary.
- User-provided skills are stored in profile but the matching feature currently derives skills from résumé text, not profile `skills`.

---

## 12. External Integrations

| Service | Purpose | Configuration | Fallback |
|---|---|---|---|
| MongoDB Atlas or local MongoDB | Primary database | `MONGODB_URI`, `MONGODB_DATABASE` | Startup reports connection failure; model can load locally in some circumstances |
| Groq | Career analysis and roadmap JSON | `GROQ_API_KEY`, `GROQ_MODEL` | HTTP 503/502 with frontend error banner |
| Jooble | External job discovery | `JOOBLE_API_KEY` | HTTP 503/502 and UI error |

No email provider, object storage, OAuth provider, analytics provider, or push-notification provider was found.

---

## 13. Dependencies and Usage

### 13.1 Backend Dependencies

| Dependency | Verified usage |
|---|---|
| FastAPI | Application, routing, validation |
| Uvicorn | Local ASGI server |
| PyMongo | MongoDB |
| python-dotenv | Environment loading |
| Pydantic | Request models and email validation |
| python-multipart | Resume multipart upload |
| bcrypt | Password hashing |
| PyJWT | Session signing |
| HTTPX | Groq and Jooble calls |
| pypdf | PDF text extraction |
| scikit-learn | Random forest and metrics |
| pandas | Reading and validating bootstrap CSV |
| NumPy | Indirect scikit-learn dependency and package usage |
| joblib | Model serialization |

### 13.2 Frontend Dependencies

| Dependency | Verified usage |
|---|---|
| React | UI |
| React DOM | Browser renderer |
| React Router DOM | Routing and guards |
| Anime.js | Landing, layout, and UI animations |
| Three.js | 3D landing scene |
| Lucide React | Dashboard and analyzer icons |

### 13.3 Dependency Risks

- Requirements do not pin exact versions, only minimum version ranges.
- Frontend package versions are pinned by semver ranges and package-lock records resolved versions.
- Virtual-environment and `node_modules` directories should not be committed.
- The `.gitignore` already excludes virtual environments and `node_modules`.
- The root `package.json` is sparse and is separate from `frontend/package.json`; application scripts live under `frontend/`.

---

## 14. Technical Limitations and Future Improvements

### 14.1 AI/ML

- The model is trained on synthetic examples unless the MongoDB training collection is replaced with real data.
- The eight-feature vector is shallow and may overfit obvious skill/years patterns.
- Skill matching is lexical and cannot understand synonyms, seniority, project evidence, or context.
- The random forest probability is not calibrated against real hiring outcomes.
- No holdout provenance identifies synthetic rows versus real rows.
- No demographic, fairness, or adverse-impact evaluation exists.
- Model retraining is exposed to admins but has no approval or version lifecycle.

### 14.2 Data and Database

- MongoDB documents have no formal schema validation.
- Training text and user résumés are stored as long strings rather than encrypted or object-storage-backed files.
- There are few application indexes beyond email and duplicate applications.
- No migrations or backup procedure is implemented.
- No database write audit trail exists.

### 14.3 Security

- No CSRF token or server-side session store.
- No login throttling or MFA.
- No upload file-size limit.
- No role permissions beyond three hard-coded roles.
- No account password-reset workflow.

### 14.4 Application Architecture

- Backend and frontend are cleanly separated but have no formal API contract generation.
- No Docker Compose workflow exists.
- No deployment configuration or CI workflow was found.
- Frontend and backend environment URLs require manual setup.

### 14.5 Improvements

Priority improvements should be:

1. Add a real, documented, ethically approved training dataset and model-card process.
2. Add model versioning, model signatures, immutable training snapshots, and holdout metadata.
3. Replace fixed lexical skill extraction with validated skill normalization and semantic matching when justified.
4. Add schema validation and more MongoDB indexes.
5. Add server-side upload limits and PDF extraction safeguards.
6. Implement CSRF protection or signed session architecture appropriate to the deployment.
7. Add password reset, MFA, rate limits, audit logs, and account lockout thresholds.
8. Add backend integration tests and frontend browser tests.
9. Pin backend and frontend dependencies more deterministically.
10. Separate external AI results from professional hiring decisions and show clear disclaimers.

---

## 15. University Viva Preparation

### 15.1 Architecture

1. **What is RoleSync?** It is a full-stack career platform for job seekers, recruiters, and administrators.
2. **Which frontend framework is used?** React 18.3.1 with Vite.
3. **Which backend framework is used?** FastAPI with Uvicorn.
4. **Which database is used?** MongoDB or MongoDB Atlas through PyMongo.
5. **How does the frontend call the backend?** The `api()` wrapper uses `fetch()` with credentials and JSON or multipart bodies.
6. **Where is the frontend API base URL configured?** `VITE_API_BASE_URL`, defaulting to `http://localhost:8000`.
7. **What are the two application entry points?** `frontend/src/main.jsx` and `backend/app/main.py`.
8. **What is the default database name?** `the-rolesync`.
9. **Is the application a monolith or distributed system?** It is separated into a React SPA, FastAPI service, MongoDB, and external APIs.
10. **Is it deployed?** Deployment is not found or verified; only local development setup is documented.

### 15.2 Authentication and Authorization

11. **How are passwords stored?** As bcrypt password hashes in `password_hash`.
12. **What authentication mechanism is used?** A seven-day HS256 JWT-like payload stored in an HTTP-only `rs_session` cookie.
13. **What is in the session payload?** User ID, role, and expiry.
14. **How are frontend routes protected?** The `Guard` component verifies the authenticated role and redirects invalid users.
15. **How are backend routes protected?** FastAPI dependencies decode the cookie and enforce role or ownership checks.
16. **What roles exist?** `job_seeker`, `recruiter`, and `admin`.
17. **Can an admin change any job?** Yes. Admin ownership checks are bypassed for job management.
18. **Can a recruiter analyze another recruiter’s applicant?** No. The application must belong to a job the recruiter manages.
19. **How are duplicate applications prevented?** A unique compound MongoDB index uses `job_id` and `seeker_id`.
20. **What security improvement should be added first?** Replace the fallback session secret and add CSRF/rate limiting and a stronger account policy.

### 15.3 Database and API

21. **Is MongoDB SQL or NoSQL?** NoSQL document database.
22. **Which collections are used?** `users`, `jobs`, `applications`, `analyses`, and `model_training_data`.
23. **Is an ORM used?** No. The backend uses PyMongo directly.
24. **How are `_id` values serialized?** `ser()` converts ObjectIds to strings and renames `_id` to `id`.
25. **How are password hashes hidden?** `ser()` excludes `password_hash`.
26. **Does MongoDB enforce a formal schema?** No explicit JSON schema validator was found.
27. **What is the `/health` endpoint used for?** It runs `db.command("ping")`.
28. **How are MongoDB indexes initialized?** During the FastAPI lifespan startup.
29. **What validation library handles request bodies?** Pydantic.
30. **What API documentation is exposed?** FastAPI Swagger `/docs` and ReDoc routes.

### 15.4 AI and Machine Learning

31. **What ML model is used?** `RandomForestClassifier`.
32. **Is it supervised or unsupervised?** Supervised binary classification.
33. **What labels does it predict?** `1` means match and `0` means no match.
34. **How many features does it use?** Eight.
35. **What are the eight features?** Skill ratio, matched count, missing count, résumé years, job years, years gap, word overlap, and résumé skill count.
36. **How many trees are in the random forest?** 200.
37. **What maximum depth is configured?** 8.
38. **What random seed is used?** 42.
39. **What is the 80/20 split?** Eighty percent for training and twenty percent for holdout testing.
40. **How is the match score calculated?** The probability of class `1` is multiplied by 100 and rounded.
41. **What is the strong-match threshold?** At least 75.
42. **What is the moderate-match threshold?** At least 50.
43. **What is the weak-match threshold?** Below 50.
44. **Is this a semantic text model?** No. Skill extraction is lexical regex matching.
45. **Does it use embeddings or cosine similarity?** No.
46. **Does it use TF-IDF?** No.
47. **How many bootstrap training rows exist?** 3,000 in the CSV.
48. **Are bootstrap labels real?** No. They are synthetic.
49. **How are synthetic labels generated?** Weighted skill ratio plus experience ratio plus Gaussian noise.
50. **What evaluation metrics are available?** Accuracy, precision, recall, F1, and confusion matrix.
51. **Is the model externally validated?** No independent real-hiring validation was found.
52. **What external AI provider is used?** Groq.
53. **What is the configured Groq model?** `openai/gpt-oss-120b` by default.
54. **What Groq endpoint is called?** `/openai/v1/chat/completions` on the Groq API host.
55. **What data is sent to Groq?** Résumé, target role, job description, and optionally the local result.
56. **What response format is requested?** A JSON object.
57. **How does Groq failure return to the frontend?** 503 for missing configuration and 502 for provider/network/unreadable-response failures.
58. **What external service is used for live jobs?** Jooble.
59. **Is Jooble an AI system?** No. It is an external job-search API.

### 15.5 Workflows and Limitations

60. **What résumé formats are supported?** PDF and TXT.
61. **What happens to uploaded files?** Extracted text and filename are stored; the original file is not stored.
62. **What minimum résumé length is required for an application?** 50 characters.
63. **How are applicants ranked?** Applications are sorted descending by the stored match score.
64. **What application statuses exist?** Applied, reviewing, shortlisted, interview, rejected, and hired.
65. **How can the model be retrained?** An admin posts to `/admin/model/retrain`.
66. **Where is the saved model stored?** `backend/app/ml/model.joblib`.
67. **How is the model loaded?** Through `joblib.load()`, or retrained first if the artifact is missing.
68. **How are application analyses cached?** They are not; they are stored in `analyses` or application documents where appropriate.
69. **What happens if MongoDB is unavailable at startup?** It logs connection failure and continues lifespan startup; model loading is then attempted separately.
70. **What is the strongest immediate AI limitation?** Training is currently synthetic and does not prove real hiring accuracy.
71. **What is the strongest immediate security limitation?** No MFA, login throttling, server-side session store, or CSRF protection.
72. **What is the strongest database limitation?** No formal schema validation or migration system.
73. **What is the strongest architecture limitation?** No deployment or container orchestration configuration is present.
74. **What testing is currently implemented?** Nine backend unittest cases across application analysis, analytics, Jooble errors, and training data.
75. **What testing is missing?** Frontend tests and live database/provider integration tests.

### 15.6 Difficult Follow-up Questions

- **Why is this not profession classification?** The model labels match/no-match; it does not output a profession class.
- **Why is a skill missing when a synonym is used?** The extractor is regex-based and depends on its fixed dictionary or aliases.
- **How can the final probability become unrealistic?** Synthetic data and shallow features can bias or overfit the result.
- **Can Groq act as an authority on hiring decisions?** No. It generates qualitative suggestions and needs a clear product disclaimer.
- **Can an API user bypass frontend role guards?** No, because backend role dependencies remain the authorization boundary.
- **Can the random forest be retrained during a live request?** It can be retrained by an admin, but there is no locking or versioned deployment mechanism.
- **Can uploaded résumé text contain prompt-injection instructions?** Yes. The system prompt warns the model, but no stronger untrusted-text sandbox exists.
- **What happens if Groq returns valid JSON with an unexpected shape?** The backend does not validate every nested field with Pydantic before returning it.
- **What would be the first fairness control?** A real labeled dataset, disaggregated evaluation, documentation, and human-review controls.
- **What would make the project production-ready?** Verified real data, hardened security, test coverage, environment deployment, backups, monitoring, and model governance.

---

## 16. Final Project Summary

| Category | Actual Implementation |
|---|---|
| Frontend Framework | React 18.3.1 |
| Frontend Language | JavaScript and JSX |
| Backend Framework | FastAPI |
| Backend Language | Python |
| Database | MongoDB or MongoDB Atlas through PyMongo |
| Database Type | NoSQL document database |
| AI/ML Libraries | scikit-learn, NumPy, pandas, joblib |
| Local Models | Random forest binary match classifier |
| Classifiers | `RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)` |
| External AI Providers | Groq |
| Exact External Model IDs | Default `openai/gpt-oss-120b`; configurable by `GROQ_MODEL` |
| External Non-AI APIs | Jooble |
| NLP Techniques | Rule-based skill extraction and regex word/experience parsing |
| Matching Algorithms | Skill-set intersection/difference, Jaccard word overlap, experience features, random forest probability |
| Scoring Algorithms | Eight-feature vector, class-1 probability converted to 0–100, threshold labels |
| User Roles | `job_seeker`, `recruiter`, `admin` |
| Major Modules | Authentication, profile/resume, jobs, applications, analysis, external job discovery, analytics, model lab |
| Internal APIs | 34 route decorators across seven functional areas plus `/health` |
| External Integrations | MongoDB, Groq, Jooble |
| Authentication | bcrypt, HTTP-only 7-day HS256 cookie |
| Local Development Ports | Frontend 5173; backend 8000 |
| Current Execution Status | Both servers stopped at audit verification |
| Training Dataset | 3,000-row synthetic CSV bootstrap |
| Automated Tests | 9 backend unittest cases passed |
| Frontend Tests | Not found |
| Deployment | Not verified; no deployment configuration found |

---

## 17. Audit Verification

Verified by direct repository inspection:

- Backend and frontend entry points.
- All backend route decorators.
- Frontend API call locations.
- MongoDB collection and index operations.
- Local training implementation and saved artifact.
- Groq and Jooble integrations.
- Authentication and role dependencies.
- The 3,000-row training CSV.
- Nine passing backend unittest cases.
- A successful frontend production build.
- Unavailable local ports `8000` and `5173`.

No application source code or environment configuration was modified during this audit.
