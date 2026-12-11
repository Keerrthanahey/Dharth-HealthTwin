# Dharth HealthTwin

<p align="center">
  <strong>A personal health record dashboard for bringing everyday health information into one organised workspace.</strong>
  <br />
  Track vital measurements, organise medical records, and review your health activity through a simple timeline.
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=111111" />
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-Frontend-E34F26?logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css3&logoColor=white" />
  <img alt="Status" src="https://img.shields.io/badge/Status-Development-orange" />
</p>

---

## Overview

**Dharth HealthTwin** is a lightweight, local-first personal health record dashboard. It provides a single place to record basic health measurements, keep notes about medical records, and review entries in chronological order.

The current version is a development/demo application built with Node.js and browser-native technologies. It stores application data in a JSON file on the server and does not require external API keys or a third-party database.

> **Important:** This repository currently contains a lightweight dashboard prototype. It is not a production-ready electronic health record system, does not provide medical diagnosis, and must not be used to make treatment decisions. Do not enter real patient information into an unsecured deployment.

## Features

### Health overview
- Dashboard summary of medical records and vital entries.
- Latest activity date.
- Responsive layout for desktop and mobile screens.

### Medical record organiser
- Add a medical record with a title, category, date, doctor/facility, and notes.
- Supported categories include lab reports, prescriptions, consultations, imaging, discharge summaries, and other records.
- View saved records and remove entries when needed.

### Vital tracking
- Log common measurements:
  - Blood pressure
  - Heart rate
  - Temperature
  - Weight
  - SpO2
- Save the measurement value, unit, and date.
- Review recent measurements and remove entries.

### Health timeline
- Combines medical records and vital measurements into a date-ordered activity feed.
- Shows the most recent entries in one view.

### Data portability
- Export the current records and vital entries as a JSON backup.
- Import a JSON backup through the API.
- No external API key is required for the current application.

## Application Preview

The refreshed interface uses a dark navigation rail, a light clinical dashboard, teal accents, responsive layouts, and compact data visualisations. It is organised around five areas:

| Area | Purpose |
| --- | --- |
| Overview | Quick summary of records, vital entries, and latest activity |
| Health records | Add and organise medical record notes |
| Vitals & trends | Log measurements and view a simple trend plot when enough entries exist |
| Health timeline | Review records and measurements chronologically |
| Health insights | Product direction and an explanation of planned AI-assisted summaries |

The dashboard includes working record/vital forms, delete actions, a JSON backup export, responsive mobile navigation, and a recent activity view. The trend plot is a lightweight visualisation of logged numeric values; it is not a clinical reference range or medical interpretation.

## Technology Stack

### Current implementation

| Layer | Technology | Usage |
| --- | --- | --- |
| Runtime | Node.js 18+ | Runs the application server |
| Backend | Node.js built-in HTTP module | Serves the frontend and handles API routes |
| Frontend | HTML5 | Dashboard structure |
| Styling | CSS3 | Responsive layout and visual styling |
| Client-side logic | Vanilla JavaScript | Form handling, rendering, and API requests |
| Data storage | JSON file | Stores records and vital entries in `data/health-data.json` |
| Identifiers | Node.js Crypto | Generates unique record IDs |

The current repository does **not** yet implement Next.js, React, TypeScript, FastAPI, PostgreSQL, Azure Health Data Services, FHIR processing, or an LLM integration. Those technologies may form part of a future architecture, but they should not be considered implemented features of this version.

## Architecture

The current application follows a simple client-server structure:

```text
┌──────────────────────────────────────────────┐
│                 Browser                      │
│                                              │
│  HTML + CSS + Vanilla JavaScript             │
│  Dashboard · Forms · Timeline · JSON Export  │
└──────────────────────┬───────────────────────┘
                       │ HTTP / JSON
                       ▼
┌──────────────────────────────────────────────┐
│              Node.js HTTP Server              │
│                                              │
│  Static file delivery                        │
│  REST-style API routes                       │
│  Request validation                          │
│  Record and vital management                 │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│          Local JSON data storage              │
│                                              │
│  data/health-data.json                       │
│  ├── records                                 │
│  └── vitals                                  │
└──────────────────────────────────────────────┘
```

### Request flow

1. The browser loads the dashboard from the Node.js server.
2. Client-side JavaScript requests the saved data from `GET /api/data`.
3. The server reads the JSON data file and returns the records and vitals.
4. When a user submits a form, the frontend sends a JSON request to the relevant API endpoint.
5. The server validates the request, updates the JSON file, and returns the result.
6. The dashboard refreshes its displayed data.

## API Reference

All current API routes are served by the Node.js application.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/data` | Returns all records and vital entries |
| POST | `/api/records` | Creates a medical record |
| DELETE | `/api/records/:id` | Deletes a medical record |
| POST | `/api/vitals` | Creates a vital measurement |
| DELETE | `/api/vitals/:id` | Deletes a vital measurement |
| POST | `/api/import` | Replaces stored data with a validated backup payload |

### Example: create a medical record

```http
POST /api/records
Content-Type: application/json
```

```json
{
  "title": "Blood test report",
  "type": "Lab report",
  "date": "2026-12-11",
  "doctor": "Example Clinic",
  "notes": "Routine blood investigation"
}
```

### Example: create a vital entry

```http
POST /api/vitals
Content-Type: application/json
```

```json
{
  "type": "Heart rate",
  "value": 72,
  "unit": "bpm",
  "date": "2026-12-11"
}
```

### Data format

The application stores data in the following top-level structure:

```json
{
  "records": [],
  "vitals": []
}
```

A medical record contains an ID, title, category, date, doctor/facility, notes, and creation timestamp. A vital entry contains an ID, measurement type, numeric value, unit, date, and creation timestamp.

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm (included with Node.js)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Keerrthanahey/Dharth-HealthTwin.git
cd Dharth-HealthTwin
```

### 2. Install dependencies

The current project uses Node.js built-in modules and has no third-party runtime dependencies.

```bash
npm install
```

### 3. Start the application

```bash
npm start
```

For development with automatic server restart:

```bash
npm run dev
```

### 4. Open the dashboard

Visit:

```text
http://localhost:5000
```

The server uses port `5000` by default. You can override it with the `PORT` environment variable.

**PowerShell:**

```powershell
$env:PORT=5001
npm start
```

**macOS / Linux:**

```bash
PORT=5001 npm start
```

## Project Structure

```text
Dharth-HealthTwin/
├── public/
│   ├── index.html       # Dashboard markup
│   ├── styles.css       # Responsive styling
│   └── app.js           # Frontend logic and API integration
├── data/
│   └── health-data.json # Created automatically at runtime
├── server.js            # Node.js server and API routes
├── package.json         # Project metadata and scripts
└── README.md
```

The `data/` directory and `health-data.json` file are created automatically when the server starts if they do not already exist.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Port used by the HTTP server |

There are no API keys or external service credentials required by the current version.

## Data, Privacy & Security

Health information is sensitive. The current implementation is intended for local development and demonstration, not for public hosting with real patient data.

Current limitations:
- No user authentication or account isolation.
- No encryption-at-rest or end-to-end encryption.
- Data is stored in a local JSON file rather than a managed database.
- No automated backup, disaster recovery, or audit log.
- No FHIR validation or clinical terminology mapping.
- No offline write queue or automatic cloud synchronisation.
- No clinical decision support or medical diagnosis.

Before handling real health information, the application needs a security and privacy review, authentication and authorisation, encrypted storage and transport, tenant isolation, audit logging, robust backup and recovery, input validation, and compliance review for the jurisdictions in which it will operate.

## Roadmap

The following are potential directions for the broader HealthTwin architecture. They are **planned concepts, not features currently implemented in this repository**.

- [ ] Migrate the frontend to Next.js, React, and TypeScript.
- [ ] Introduce a Python FastAPI backend for asynchronous workflows.
- [ ] Develop the Hermes orchestration engine for document extraction and validation pipelines.
- [ ] Move application data from JSON files to PostgreSQL.
- [ ] Add HL7 FHIR R4 resource mapping and validation.
- [ ] Integrate Azure Health Data Services as a FHIR clinical data store.
- [ ] Integrate Azure AI Foundry and Azure Text Analytics for Health for supported document and clinical NLP workflows.
- [ ] Evaluate self-hosted language models for selected privacy-focused tasks.
- [ ] Add secure authentication, role-based access control, and audit trails.
- [ ] Implement offline-first storage and safe synchronisation.
- [ ] Evaluate Ionic or Capacitor for mobile application packaging.

## Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a pull request describing the changes.

For changes involving health data, privacy, or security, include the relevant threat considerations and tests.

## Disclaimer

Dharth HealthTwin is a software development project intended for educational, demonstration, and personal organisation purposes. It is not a medical device, does not replace professional medical advice, and must not be used to diagnose, treat, or monitor a medical condition. Always consult a qualified healthcare professional for medical decisions.

Do not deploy the current prototype with identifiable or real patient data.

## License

No license is currently specified in this repository. Unless a license is added, the default copyright restrictions apply and reuse or redistribution is not automatically granted.

---

<p align="center">
  Built as a step toward more accessible, organised, and interoperable personal health records.
</p>
