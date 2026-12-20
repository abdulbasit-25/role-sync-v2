# RoleSync Demo Data Report

**Generated:** 2026-12-20T18:57:01.563898+00:00
**Database:** `the-rolesync`
**Connection:** MongoDB Atlas (SRV)

## Verified Counts

- Demo users: **20**
- Recruiters: **5**
- Job seekers: **15**
- Job postings: **15**
- Applications: **39**

## Nationality Distribution

| Nationality | Demo users |
|---|---:|
| Pakistani | 12 |
| American | 3 |
| British | 3 |
| Canadian | 1 |
| Nigerian | 1 |

## Country Distribution

| Country | Demo users |
|---|---:|
| Canada | 1 |
| Nigeria | 1 |
| Pakistan | 12 |
| UK | 3 |
| USA | 3 |

## Jobs by Company

- **Finova Pakistan:** Backend Engineer - Fintech, Cybersecurity Analyst, QA Automation Engineer
- **Lumina Tech UK:** AI Solutions Engineer, Product Designer, React Native Developer
- **NeuralLeap AI:** Applied AI Engineer, Junior Data Analyst, Machine Learning Engineer
- **Nexora Systems:** Frontend Engineer, Full-Stack Software Engineer, Junior Software Engineer
- **Vertex Labs USA:** Cloud Platform Engineer, Database Developer, Senior DevOps Engineer

## Applications by Status

| Status | Count |
|---|---:|
| applied | 10 |
| reviewing | 3 |
| shortlisted | 8 |
| interview | 6 |
| rejected | 7 |
| hired | 5 |

## Applications by Job

| Job | Applications |
|---|---:|
| AI Solutions Engineer | 4 |
| Applied AI Engineer | 2 |
| Backend Engineer - Fintech | 4 |
| Cloud Platform Engineer | 3 |
| Cybersecurity Analyst | 1 |
| Database Developer | 1 |
| Frontend Engineer | 2 |
| Full-Stack Software Engineer | 5 |
| Junior Data Analyst | 2 |
| Junior Software Engineer | 3 |
| Machine Learning Engineer | 3 |
| Product Designer | 2 |
| QA Automation Engineer | 1 |
| React Native Developer | 5 |
| Senior DevOps Engineer | 1 |

## Recruiters and Postings

- **Hamza Qureshi** (Nexora Systems): Frontend Engineer, Full-Stack Software Engineer, Junior Software Engineer
- **Ayesha Malik** (NeuralLeap AI): Applied AI Engineer, Junior Data Analyst, Machine Learning Engineer
- **Bilal Ahmed** (Finova Pakistan): Backend Engineer - Fintech, QA Automation Engineer, Cybersecurity Analyst
- **Fatima Siddiqui** (Lumina Tech UK): AI Solutions Engineer, Product Designer, React Native Developer
- **Zain Abbas** (Vertex Labs USA): Cloud Platform Engineer, Database Developer, Senior DevOps Engineer

## Seekers Without Applications

- Liam Wilson

## Consistency Checks

- Valid application seeker/job references: **PASS**
- Valid recruiter ownership for jobs: **PASS**
- Unique demo emails: **PASS**
- At least 30 applications: **PASS**
- At least 10 jobs: **PASS**
- Exact 15/5 role split: **PASS**
- Nationality split: Pakistani=12, American/British=6, Canadian/Nigerian=2

## Generator Commands

```bash
cd backend
python -m scripts.seed_demo_data --dry-run
python -m scripts.seed_demo_data
python -m scripts.seed_demo_data --reset-demo
```
