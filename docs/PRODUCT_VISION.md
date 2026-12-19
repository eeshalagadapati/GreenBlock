# Product Vision — GreenBlock

## 1. Mission

**GreenBlock** is a community-first sustainability technology platform that helps residents, local reviewers, and neighborhood groups identify, document, verify, and resolve environmental problems transparently.

Most civic reporting tools fail because they either bury residents in bureaucratic forms or leave complaints in an opaque black box with no proof of resolution. GreenBlock closes that loop with verified evidence, precise geospatial pinpointing, and a strict, auditable resolution lifecycle.

---

## 2. Multi-MVP Platform Roadmap (5–6 Interconnected MVPs)

GreenBlock is designed from Day 1 as a **modular monolith** so each new MVP plugs into shared identity, geospatial, media, and notification foundations without rewriting core infrastructure.

| MVP                  | Domain                                   | Core Value                                                                                                                                              | Integration Touchpoints                                                                            |
| -------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **MVP 1 (Flagship)** | **Environmental Issue Reporting**        | Residents report local environmental hazards with GPS/map pin correction & photo evidence; reviewers verify, progress, and publish proof of resolution. | Establishes `Auth`, `Users`, `Locations`, `Media`, and audit history foundations.                  |
| **MVP 2**            | **Community Cleanup & Action Drives**    | Organizers schedule neighborhood cleanups linked to clustered unresolved issues; residents RSVP and log attendance.                                     | Reuses `Users`, `Locations`, `Media`, and links drives to `EnvironmentalIssue` hotspots.           |
| **MVP 3**            | **Waste Sorting & Eco-Education Hub**    | Interactive waste segregation trainer ("Sort It Right") and local recycling guidance tailored to municipal rules.                                       | Reuses `Users` and design system `AppShell` navigation without touching MVP 1 data tables.         |
| **MVP 4**            | **Civic Contribution & Impact Ledger**   | Transparent non-monetary recognition (verified impact hours, neighborhood cleanliness milestones, badges) for verified participation.                   | Subscribes to domain events from MVP 1 (verified reports) and MVP 2 (verified cleanup attendance). |
| **MVP 5**            | **Neighborhood Environmental Telemetry** | Community-submitted & open-sensor air quality, urban heat, and drainage flood overlays on the MapLibre canvas.                                          | Extends `Locations` and MapLibre layer registry.                                                   |
| **MVP 6**            | **Public Impact & Transparency Digest**  | Aggregated, anonymized neighborhood resolution metrics, turnaround times, and seasonal hotspot summaries.                                               | Read-only analytical views over MVP 1–5 tables.                                                    |

---

## 3. Architectural Principles for Seamless Growth

1. **Modular Monolith First:** All MVPs live as isolated NestJS modules under `apps/api/src/modules/*` backed by a single PostgreSQL database and shared domain contracts in `packages/shared`. Cross-module calls occur through explicit service interfaces or domain events—never direct table coupling across unrelated modules.
2. **Shared Core Primitives:** Authentication (`Better Auth` + `UserRole`), geospatial validation/geocoding (`LocationsModule`), and secure media uploads (`MediaModule`) are platform-level services, not duplicated per MVP.
3. **Strict Scope Discipline:** Stage 0 and MVP 1 deliberately exclude authority-routing/assignment engines, complex gamification currencies, and microservices overhead so the flagship reporting experience ships fast, reliably, and securely.
