# MASTER PROMPT: COMPLETE PROJECT REVERSE ENGINEERING & TECHNICAL AUDIT

**Report File:** `report.md`  
**Audit Date:** 20-12-2026  
**Project Type:** University Semester Project  
**Audit Scope:** Entire repository — Frontend, Backend, Database, AI/ML, External AI Integrations, APIs, Architecture, and Application Workflows.

## YOUR ROLE

Act as a Senior AI/ML Engineer, Full-Stack Software Architect, Database Engineer, API Integration Specialist, and Technical Auditor.

Your responsibility is to deeply inspect my entire existing project and produce a comprehensive technical report explaining EXACTLY how the project works.

I do not just want to know which technologies are installed. I want to understand what is actually implemented, how each component works, why it is being used, and how different components communicate with one another.

**Think of this task as reverse-engineering the complete project for a technical university viva.**

I should be able to answer detailed questions about any technology, model, classifier, algorithm, API, database, or feature used in this project after reading your report.

---

# PART 1 — COMPLETE PROJECT DISCOVERY

Inspect the entire project repository.

Analyze:

- Complete directory structure.
- Frontend and backend.
- Source code and entry points.
- Configuration files.
- Package manifests and dependencies.
- Database configuration.
- Models and schemas.
- API routes and controllers.
- AI/ML implementation.
- External AI integrations.
- Authentication and authorization.
- Application workflows.
- Utility functions and services.
- Local development configuration.

Do not rely exclusively on filenames or README documentation. Inspect the actual source code and trace the implementation.

Create a complete inventory of the technologies and systems used.

# PART 2 — COMPLETE TECHNOLOGY STACK

Identify and explain every technology used in the project.

Organize into:

### 2.1 Frontend

- Framework.
- Programming language.
- UI libraries.
- CSS/styling framework.
- Routing.
- State management.
- Component architecture.
- Form handling.
- Notification systems.
- Other frontend dependencies.

### 2.2 Backend

- Runtime.
- Framework.
- Programming language.
- API architecture.
- Controllers.
- Services.
- Middleware.
- Validation.
- Authentication libraries.

### 2.3 Database

Identify the EXACT database being used.

Explain:

- Database name and type.
- Whether it is SQL or NoSQL.
- Whether it is local or remotely managed.
- Database connection mechanism.
- Database driver or ORM/ODM.
- All collections or tables.
- Schemas and models.
- Important fields and their data types.
- Relationships and references.
- Indexes and constraints.
- How CRUD operations work.
- Which application modules interact with which collections/tables.

Explain where the database runs and how the application connects to it.

Do not assume MongoDB, MySQL, PostgreSQL, or any other technology without verification.

# PART 3 — COMPLETE AI AND MACHINE LEARNING AUDIT

**THIS IS ONE OF THE MOST IMPORTANT SECTIONS.**

Inspect the entire project specifically for artificial intelligence, machine learning, NLP, classification, prediction, matching, recommendation, and ranking implementations.

I want to know EXACTLY which AI technologies are being used.

### 3.1 AI/ML Technology Inventory

Identify every:

- Machine learning model.
- Classification algorithm.
- Regression algorithm.
- NLP model.
- Embedding model.
- Similarity algorithm.
- Recommendation algorithm.
- Ranking algorithm.
- Prediction system.
- Rule-based scoring mechanism.
- External AI model.
- Locally executed AI model.

For every identified model or algorithm, document:

| Attribute  | Required Information                            |
| ---------- | ----------------------------------------------- |
| Name       | Actual model or algorithm name                  |
| Type       | Classification, regression, NLP, ranking, etc.  |
| Library    | Scikit-learn, Transformers, custom Python, etc. |
| Execution  | Local, remote API, or hybrid                    |
| Input      | What information it receives                    |
| Processing | How it processes the input                      |
| Output     | What it produces                                |
| Purpose    | Why the project uses it                         |
| Location   | Actual source file and function                 |
| Status     | Implemented, partial, unused, or experimental   |

### 3.2 Classification System

Investigate whether the application uses a classifier.

If yes, explain:

- Exact classifier name.
- Classification type.
- Binary or multiclass classification.
- Features used for classification.
- Input data.
- Output labels/classes.
- How predictions are generated.
- How the classifier is trained.
- Whether training happens during development or at runtime.
- Training dataset, if available.
- Preprocessing techniques.
- Feature extraction.
- Model evaluation.
- Accuracy, precision, recall, and F1-score, if actually measured.

If no traditional classifier exists, explicitly explain which alternative approach is being used.

Do not incorrectly label a rule-based system, similarity calculation, or weighted scoring mechanism as machine learning classification.

### 3.3 Local AI Implementation

Identify all AI functionality that runs locally.

Investigate:

- Local models.
- Python ML scripts.
- Scikit-learn models.
- Transformers.
- NLP pipelines.
- TF-IDF.
- Cosine similarity.
- Embeddings.
- Custom algorithms.
- Saved model files such as `.pkl`, `.joblib`, `.pt`, `.onnx`, etc.
- Training and inference scripts.

Explain:

1. Which model or algorithm runs locally.
2. How it is loaded.
3. What data it receives.
4. How preprocessing works.
5. How predictions or scores are generated.
6. How results are returned to the frontend/backend.
7. Whether the model requires internet access.
8. Whether inference is performed in real time.

### 3.4 External AI Tools and APIs

Search the complete codebase for external AI integrations.

Inspect:

- API clients.
- SDKs.
- HTTP requests.
- API endpoints.
- Environment variable names.
- Model identifiers.
- Provider configuration.
- Request payloads.
- Response processing.

Identify all external AI providers actually integrated, such as:

- OpenAI.
- Groq.
- Google Gemini.
- Anthropic Claude.
- Hugging Face.
- Other providers.

These are examples, not assumptions. Only document providers found in the implementation.

For EVERY external AI integration, explain:

| Attribute        | Details                             |
| ---------------- | ----------------------------------- |
| Provider         | Actual AI provider                  |
| Model            | Exact model ID/name                 |
| API              | Endpoint or SDK                     |
| Purpose          | What it does                        |
| Input            | Data sent to the API                |
| Output           | Data received                       |
| Trigger          | When the API is called              |
| Integration File | Actual source file                  |
| Configuration    | Relevant environment variable names |
| Fallback         | What happens if the API fails       |

**Important:** Distinguish between an API provider and the actual model being called. For example, Groq is an inference provider, while Llama or another model may be the actual model.

If model names are dynamically configured, explain that and identify where the configuration comes from.

Never expose actual API keys or credentials.

### 3.5 AI Processing Pipeline

Trace the complete AI workflow from beginning to end.

Explain:

- Where input data originates.
- How data is cleaned.
- How text is processed.
- How features are extracted.
- Which model or algorithm processes it.
- How predictions are generated.
- How scores are calculated.
- How results are ranked.
- Whether external AI modifies or supplements local results.
- How the final result reaches the user.

Include a Mermaid flowchart showing the complete AI processing pipeline.

### 3.6 AI Scoring and Ranking Mechanisms

If the application uses compatibility scores, matching scores, weighted scoring, job rankings, recommendation scores, or similar mechanisms, inspect their actual implementation.

Document:

- All input factors.
- Each factor's weight.
- Scoring formula.
- Normalization.
- Thresholds.
- Ranking logic.
- Tie-breaking.
- Final score calculation.
- How scores influence recommendations.

Include mathematical formulas where applicable.

Do not invent weights or formulas. Extract them from the implementation.

### 3.7 Local AI vs External AI

Create a comparison table:

| Feature            | Local AI              | External AI           |
| ------------------ | --------------------- | --------------------- |
| Model/algorithm    | Actual implementation | Actual implementation |
| Execution location | Local environment     | External provider     |
| Input              | Actual input          | Actual input          |
| Output             | Actual output         | Actual output         |
| Purpose            | Actual purpose        | Actual purpose        |
| Internet required  | Verified status       | Verified status       |
| Failure handling   | Actual behavior       | Actual behavior       |

Explain whether the project uses:

- Local AI only.
- External AI only.
- Hybrid AI architecture.

Explain precisely how the different AI components cooperate.

# PART 4 — COMPLETE USER ROLES AND ACCESS CONTROL

Identify every implemented user role.

For each role explain:

- Role name.
- Purpose.
- Authentication method.
- Dashboard.
- Available modules.
- Permissions.
- Restrictions.
- Data access.
- Backend authorization.
- Frontend route protection.

Create a role-permission matrix.

Verify the roles through actual implementation rather than documentation assumptions.

# PART 5 — COMPLETE FEATURE AND MODULE ANALYSIS

Identify every application module.

For each module explain:

1. Purpose.
2. User who accesses it.
3. Frontend implementation.
4. Backend implementation.
5. APIs involved.
6. Database collections/tables involved.
7. Business logic.
8. AI involvement, if any.
9. Current implementation status.

Identify fully implemented, partially implemented, UI-only, mock, and unused functionality.

# PART 6 — API AND INTEGRATION AUDIT

Document every internal API endpoint.

For each endpoint provide:

- HTTP method.
- Route.
- Controller/function.
- Purpose.
- Authentication requirement.
- Authorized roles.
- Request parameters/body.
- Response structure.
- Database operations.
- External integrations.

Also document external services other than AI, including storage, authentication providers, email services, and other third-party integrations if present.

# PART 7 — SYSTEM ARCHITECTURE

Explain the complete technical architecture.

Include:

1. Frontend architecture.
2. Backend architecture.
3. Database architecture.
4. AI/ML architecture.
5. External API architecture.
6. Authentication architecture.
7. Data flow between components.

Create Mermaid diagrams for:

- Overall system architecture.
- Frontend-to-backend communication.
- Database interaction.
- AI processing pipeline.
- User authentication.
- Important business workflows.

All diagrams must reflect actual code.

# PART 8 — LOCAL DEVELOPMENT AND EXECUTION

**IMPORTANT: THIS PROJECT IS CURRENTLY RUNNING LOCALLY. IT IS NOT NECESSARILY DEPLOYED OR HOSTED ONLINE.**

Analyze the actual local development setup.

Document:

- How the frontend runs.
- How the backend runs.
- Which ports are used.
- Whether frontend and backend run separately.
- How the database is accessed.
- Whether local AI requires a separate process.
- Whether external APIs require internet access.
- Required environment variables.
- Required software and runtimes.
- Installation commands.
- Startup commands.
- Build commands.
- Development workflow.

Explain the complete process of starting the project on a local machine.

Do not invent a hosting provider or claim the project is deployed.

If deployment configuration exists, mention it separately as configuration rather than claiming deployment has happened.

# PART 9 — SECURITY AND CONFIGURATION

Inspect:

- Authentication.
- Password hashing.
- JWT/session management.
- Role-based authorization.
- API security.
- Input validation.
- CORS.
- Environment variables.
- API key handling.
- Database security.
- Error handling.
- Sensitive data exposure.

Document verified security mechanisms and actual vulnerabilities.

Never print secrets.

# PART 10 — TESTING AND PERFORMANCE

Investigate:

- Existing test files.
- Unit tests.
- Integration tests.
- API tests.
- AI model evaluation.
- Prediction performance.
- Database performance.
- Application performance.
- Error handling.
- Known bugs.
- Incomplete functionality.

Only report test results that have actually been verified.

# PART 11 — PROJECT DIRECTORY AND DEPENDENCIES

Create a meaningful directory tree and explain important files.

Analyze package manifests, dependencies, versions, and scripts.

Identify which dependencies are actually used and which appear unused.

Include Python dependencies and model-related packages if present.

# PART 12 — TECHNICAL LIMITATIONS AND FUTURE IMPROVEMENTS

Explain actual limitations in:

- AI/ML implementation.
- Classification.
- Prediction accuracy.
- Data availability.
- External API dependencies.
- Database design.
- Application architecture.
- Security.
- Performance.
- User experience.

Recommend improvements based on actual findings.

# PART 13 — UNIVERSITY VIVA PREPARATION

Include a dedicated section titled:

`University Viva Preparation`

Create at least 30 technical questions and answers based on the ACTUAL project.

Cover:

- Project architecture.
- Frontend and backend.
- Database.
- User roles.
- API design.
- AI/ML.
- Classifiers.
- Model selection.
- Local AI.
- External AI APIs.
- Scoring algorithms.
- Authentication.
- Security.
- Project limitations.

Answers should be technically correct, understandable, and specific to the implementation.

Include difficult follow-up questions that an instructor might ask.

# PART 14 — FINAL PROJECT SUMMARY

Provide a consolidated technical inventory:

| Category                 | Actual Implementation |
| ------------------------ | --------------------- |
| Frontend Framework       |                       |
| Frontend Language        |                       |
| Backend Framework        |                       |
| Backend Language         |                       |
| Database                 |                       |
| Database Type            |                       |
| AI/ML Libraries          |                       |
| Local Models             |                       |
| Classifiers              |                       |
| External AI Providers    |                       |
| Exact External Model IDs |                       |
| NLP Techniques           |                       |
| Matching Algorithms      |                       |
| Scoring Algorithms       |                       |
| User Roles               |                       |
| Major Modules            |                       |
| Internal APIs            |                       |
| External Integrations    |                       |
| Authentication           |                       |
| Local Development Ports  |                       |
| Current Execution Status |                       |

Fill every field using verified repository evidence. Write "Not found" or "Not applicable" where appropriate.

---

# EXECUTION RULES

Follow these phases:

**Phase 1: Repository Discovery**
Inspect all relevant project directories and files.

**Phase 2: Source Code Tracing**
Trace actual implementations, functions, model calls, database operations, and API interactions.

**Phase 3: AI/ML Investigation**
Give special attention to identifying exact models, classifiers, algorithms, scoring mechanisms, external AI providers, and their model identifiers.

**Phase 4: Cross-Verification**
Verify findings against implementation and configuration files.

**Phase 5: Report Generation**
Generate `report.md` in the project root.

**Phase 6: Final Review**
Check the report for technical accuracy, missing sections, unsupported claims, and incomplete diagrams.

## NON-NEGOTIABLE RESTRICTIONS

- Do not modify application source code.
- Do not refactor anything.
- Do not install packages.
- Do not change the database.
- Do not modify environment configurations.
- Do not expose credentials or API keys.
- Do not assume a model is being used merely because its library is installed.
- Do not confuse an API provider with an AI model.
- Do not confuse weighted scoring with machine learning classification.
- Do not claim deployment when the project is only running locally.
- Do not fabricate model accuracy, training data, API endpoints, roles, or features.
- Do not omit important files just to shorten the report.

**Only create or update `report.md`.**

The final report must represent the actual state of the project on 20 December 2026 and provide enough technical depth that I can understand, explain, and defend every major implementation decision during my university semester project evaluation.
