# MVP 1 Product Requirements — Environmental Issue Reporting

## 1. Scope & Objectives

MVP 1 delivers an end-to-end, evidence-backed environmental complaint workflow connecting **Residents** (who observe and report local issues) and **Reviewers** (who triage, verify, document progress, and submit proof of resolution).

### Explicit Non-Goals & Constraints

- **No resident self-resolution:** Residents cannot change complaint status or independently mark a complaint as `RESOLVED` or `CLOSED`.
- **No authority assignment or routing:** The platform does not route complaints to external municipal departments or assign individual external authorities. Reviewers work from a shared review queue with full audit trails.

---

## 2. Resident Experience Requirements

| ID       | Capability                         | Functional Requirements                                                                                                                                                                                             |
| -------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R-01** | **Authentication**                 | Sign up, sign in, and sign out via Better Auth (email/password) with persistent HTTP-only cookie sessions and automatic `RESIDENT` role assignment.                                                                 |
| **R-02** | **Reporting Dashboard**            | Clean resident workspace displaying quick-start "Report an Issue" entry, summary counts of the resident's active/resolved complaints, and recent updates.                                                           |
| **R-03** | **Camera & Image Uploads**         | Support device camera capture (`capture="environment"`) and gallery upload on web/mobile browsers. Accept JPEG, PNG, and WebP up to 10 MiB per file (1–5 attachments per complaint) via direct presigned S3 upload. |
| **R-04** | **Environmental Issue Categories** | Select from active, curated categories (`Illegal Dumping`, `Water Pollution`, `Air, Smoke & Odor`, `Blocked Drainage`, `Tree & Green Cover Damage`, `Hazardous & E-Waste`).                                         |
| **R-05** | **GPS Location Detection**         | One-tap browser Geolocation API capture returning latitude, longitude, and accuracy radius in meters, with graceful fallback if permission is denied or unavailable.                                                |
| **R-06** | **Reverse Geocoding**              | Automatically resolve coordinates into human-readable address components (`formattedAddress`, street, neighborhood, city, postal code) via `LocationsModule`.                                                       |
| **R-07** | **Interactive Map**                | MapLibre GL map centered on detected coordinates showing a draggable location marker and accuracy indicator.                                                                                                        |
| **R-08** | **Manual Location Correction**     | Resident can drag the pin or click on the map to adjust coordinates; `locationSource` records `GPS_CORRECTED` or `MANUAL_PIN`, `wasManuallyAdjusted = true`, and triggers fresh reverse geocoding.                  |
| **R-09** | **Issue Description**              | Structured title (5–160 chars) and detailed description (20–4000 chars) with real-time validation feedback.                                                                                                         |
| **R-10** | **Report Preview**                 | Read-only pre-submission summary showing category, title, description, uploaded photo thumbnails, exact coordinates, resolved address, and submission disclaimer before confirming.                                 |
| **R-11** | **Complaint Submission**           | Idempotent `POST /api/v1/issues` submission using a client-generated `Idempotency-Key` UUID so retries or double-taps never create duplicate complaints.                                                            |
| **R-12** | **Unique Complaint ID**            | Atomic server-generated human-readable identifier in `GB-YYYY-NNNNNN` format (e.g., `GB-2026-000042`) displayed immediately on confirmation.                                                                        |
| **R-13** | **My Reports**                     | Paginated, filterable list of complaints owned by the signed-in resident (`GET /api/v1/issues/mine`), strictly scoped by `reporterId`.                                                                              |
| **R-14** | **Complaint Tracking**             | Detailed complaint view displaying current lifecycle badge, 6-step timeline (`IssueStatusHistory`), submitted evidence photos, reviewer resolution proof photos, and public reviewer notes.                         |

---

## 3. Reviewer Experience Requirements

| ID       | Capability                         | Functional Requirements                                                                                                                                                                            |
| -------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **V-01** | **Reviewer Auth & Permissions**    | Role-gated access (`UserRole.REVIEWER` or `UserRole.ADMIN`) enforced at both NestJS `RolesGuard` and Next.js route guards. Residents receive `403 Forbidden` on all reviewer routes.               |
| **V-02** | **Complaint Management Dashboard** | Operational triage queue showing counts by lifecycle status, newest submissions, and pending resolution verifications.                                                                             |
| **V-03** | **Complaint Search & Filters**     | Filter by lifecycle `status`, `categoryId`, date range, neighborhood/city, or search by `complaintCode` (`GB-2026-...`), title, or address.                                                        |
| **V-04** | **Map-Based Visualization**        | Interactive MapLibre GL view plotting filtered complaints with status-coded pins and click-to-inspect complaint summary cards.                                                                     |
| **V-05** | **Complaint Details & Evidence**   | Full inspection view displaying resident metadata, original GPS vs. manually adjusted indicator, signed high-resolution evidence photos, and status timeline.                                      |
| **V-06** | **Status Updates**                 | Reviewer transitions complaints strictly along allowed state transitions with mandatory or optional transition notes recorded atomically.                                                          |
| **V-07** | **Resolution Evidence**            | Uploading at least one `RESOLUTION_PROOF` photo attachment is required before transitioning a complaint to `RESOLUTION_SUBMITTED` or `RESOLVED`.                                                   |
| **V-08** | **Complaint Activity History**     | Combined chronological audit log (`IssueStatusHistory` + `ReviewerActivity`) capturing status changes, public updates, internal reviewer notes (never exposed to residents), and evidence uploads. |

---

## 4. Complaint Lifecycle State Machine

```text
Reported
  → Acknowledged
  → In Progress
  → Resolution Submitted   (requires ≥ 1 confirmed RESOLUTION_PROOF attachment)
  → Resolved               (reviewer-confirmed; may also return to In Progress if proof rejected)
  → Closed
```

### Transition Rules

1. **Initial state:** Every newly submitted complaint starts at `REPORTED` with an initial `IssueStatusHistory` row (`fromStatus: null`, `toStatus: REPORTED`).
2. **Valid forward transitions:**
   - `REPORTED` → `ACKNOWLEDGED`
   - `ACKNOWLEDGED` → `IN_PROGRESS`
   - `IN_PROGRESS` → `RESOLUTION_SUBMITTED` (requires `RESOLUTION_PROOF` attachment)
   - `RESOLUTION_SUBMITTED` → `RESOLVED` (requires `RESOLUTION_PROOF` attachment)
   - `RESOLVED` → `CLOSED`
3. **Rework transition:**
   - `RESOLUTION_SUBMITTED` → `IN_PROGRESS` (if submitted resolution proof is insufficient)
4. **Prohibited transitions:**
   - Skipping lifecycle states (e.g., `REPORTED` → `RESOLVED`) is rejected with `400 Bad Request` (`INVALID_STATUS_TRANSITION`).
   - Any transition initiated by `UserRole.RESIDENT` is rejected with `403 Forbidden`.
   - `CLOSED` is terminal.
