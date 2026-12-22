# Dharth HealthTwin

**A connected clinical-context workspace — designed around the patient story between visits.**

Dharth HealthTwin is a development prototype for organising a patient's clinical context across records, observations and a longitudinal history. The interface is rebuilt around the visual reference supplied for this project: a cinematic dark workspace, restrained blue light trails, editorial typography and compact clinical panels.

> **Prototype notice:** This repository is not a production electronic health record system or a medical device. It does not provide diagnosis, treatment recommendations or validated clinical decision support. Do not enter identifiable or real patient information into an unsecured deployment.

## Current experience

- **The signal:** product landing page explaining the idea of connected clinical context.
- **Patient context:** a patient-first explanation of how identity, history and context fit together.
- **The history:** an illustrative longitudinal patient thread.
- **The board:** overview of the intended clinical workspace.
- **Patient workspace:** working record and observation forms, saved entries, delete actions, a chronological feed and JSON export.
- **Responsive layout:** desktop and mobile navigation and layouts.

The marketing pages include clearly labelled illustrative/sample content. They are not connected to a real patient record.

## Current implementation

| Layer | Technology | Status |
| --- | --- | --- |
| Runtime | Node.js 18+ | Implemented |
| Backend | Node.js built-in HTTP server | Implemented |
| Frontend | HTML5, CSS3, Vanilla JavaScript | Implemented |
| Storage | JSON file at `data/health-data.json` | Prototype storage |
| API | JSON endpoints for records and vitals | Implemented |
| Clinical interoperability | HL7 FHIR R4 | Not implemented |
| AI / clinical NLP | Azure AI Foundry / local LLM | Not implemented |
| Authentication | OAuth2 / JWT / user isolation | Not implemented |
| Managed database | PostgreSQL | Not implemented |

The broader architecture may later move to Next.js, React, TypeScript, FastAPI, PostgreSQL, FHIR R4 and a secure clinical-document processing pipeline. Those are roadmap items, not current capabilities.

## Run locally

### Requirements

- Node.js 18 or later
- npm

### Start

```bash
git clone https://github.com/Keerrthanahey/Dharth-HealthTwin.git
cd Dharth-HealthTwin
npm install
npm start
```

Open [http://localhost:5000](http://localhost:5000).

For automatic restart during development:

```bash
npm run dev
```

The port can be changed with the `PORT` environment variable.

## Workspace API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/data` | Read all records and observations |
| POST | `/api/records` | Add a clinical record |
| PUT | `/api/records/:id` | Update a record when `baseVersion` matches the current version |
| DELETE | `/api/records/:id` | Delete a record when `baseVersion` matches the current version |
| POST | `/api/vitals` | Add a vital observation |
| PUT | `/api/vitals/:id` | Update an observation when `baseVersion` matches the current version |
| DELETE | `/api/vitals/:id` | Delete an observation when `baseVersion` matches the current version |
| POST | `/api/sync` | Process queued offline changes and return per-change sync/conflict results |
| POST | `/api/import` | Replace stored data with a backup payload |

### Record payload

```json
{
  "title": "Blood test report",
  "type": "Lab report",
  "date": "2026-12-20",
  "doctor": "Example Clinic",
  "notes": "Example note"
}
```

### Observation payload

```json
{
  "type": "Heart rate",
  "value": 72,
  "unit": "bpm",
  "date": "2026-12-20"
}
```

## Project structure

```text
Dharth-HealthTwin/
├── public/
│   ├── index.html       # Multi-section HealthTwin interface
│   ├── styles.css       # Dark visual system and responsive styling
│   └── app.js           # Navigation, workspace rendering and API calls
├── data/
│   └── health-data.json # Created automatically at runtime
├── server.js            # HTTP server and JSON API
├── package.json
└── README.md
```

## Offline sync and conflict handling (prototype)\n\nThe browser caches the app shell and stores pending create, update and delete operations in IndexedDB. Pending changes remain visible in the workspace while offline and are replayed when connectivity returns. Each update or delete carries the version originally read by the editor. The server rejects stale writes with HTTP 409 and returns the current server entry; the client stores the local and server versions for review. A clinician can keep the server version or review local values and retry. Delete conflicts have a separate retry flow. The activity list records create, update, delete and import events, with a bounded recent-event history.\n\nThe version check is an application-level optimistic concurrency check. The JSON-file backend is still a single-process demo store; it is not a transactional multi-user database and must not be treated as safe concurrency control for clinical workloads.\n\n## Important security limitations

The current prototype stores data in a JSON file on the server. It does not have:
- Authentication, authorisation or patient/account isolation.
- Encryption-at-rest, audit logging or secure key management.
- Managed database persistence, backups or disaster recovery.
- FHIR validation, terminology mapping or clinical provenance.
- AI document extraction, medical NLP or clinical decision support.
- A compliance assessment for handling regulated health information.

Do not deploy this prototype for real patient data. Before doing so, implement and independently review authentication, access control, encryption, tenant isolation, auditability, secure storage, backup/recovery, input validation and applicable privacy/compliance requirements.

## Roadmap

- [ ] Migrate the frontend to Next.js, React and TypeScript.
- [ ] Introduce a FastAPI backend and asynchronous document workflows.
- [ ] Build and validate HL7 FHIR R4 resources.
- [ ] Move data to PostgreSQL with appropriate row-level access controls.
- [ ] Evaluate Azure Health Data Services for FHIR persistence.
- [ ] Add secure document ingestion, OCR and clinical NLP.
- [ ] Evaluate local language models for privacy-sensitive workflows.
- [ ] Add authentication, role-based access control and audit trails.
- [x] Add browser IndexedDB queue and offline app-shell caching (prototype only).\n- [x] Add version-checked queued sync and conflict review in the demo UI.\n- [x] Record server-side create/update/delete activity in a prototype audit list.\n- [ ] Replace prototype JSON storage with transactional PostgreSQL and durable audit controls.\n- [ ] Add authenticated clinician identity, patient-level authorisation and encrypted offline storage.
- [ ] Evaluate Ionic / Capacitor for mobile packaging.

## Disclaimer

Dharth HealthTwin is a software development prototype for educational and demonstration purposes. It is not a medical device and must not be used to diagnose, treat or monitor a medical condition. Always rely on qualified healthcare professionals for medical decisions.

No open-source license is currently specified in this repository.


## Offline editing and conflict review (prototype)

The workspace now caches its application shell with a service worker and stores pending changes in browser IndexedDB. New records, edits and deletes can be queued while disconnected. When connectivity returns, the client submits queued changes to `POST /api/sync`.

Each server-side update checks the version the editor originally read. A stale version is returned as a conflict rather than overwritten. The workspace shows unresolved conflicts and lets the user keep the current server version or review and submit the local values against the latest server version. Server create/update/delete operations are listed in the activity history.

**Important:** this is a single-workspace demonstration, not a safe multi-clinician clinical system. The JSON-file backend has no authentication, identity verification, patient isolation, transactional database locking or tamper-resistant audit log. The local browser queue is not encrypted. Do not use real patient information or rely on this for clinical care. A production deployment needs authenticated users, patient-scoped authorisation, database transactions/optimistic concurrency, encryption, durable audit events and security review.
