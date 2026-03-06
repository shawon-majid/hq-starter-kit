# VYG Python API (LiveRecover) — Deprecation Audit

**Date:** 2026-03-03
**Scope:** Full investigation of `apps/liverecover/api/` usage across the VYG monorepo
**Goal:** Identify what's dead, what's replaceable, and what still needs the Python API

---

## Executive Summary

The VYG codebase has **two backends**: a legacy Python FastAPI monolith (`apps/liverecover/api/`) and a modern SST Lambda + PostgREST stack. The migration is **~85% complete**. All three frontends (web-client, web-admin, web-front) primarily use PostgREST + TypeScript data clients. The Python API has **3 remaining critical dependencies** and several modules that are fully dead code.

---

## Architecture: Two Backends

| | Python API (FastAPI) | SST + PostgREST (TypeScript) |
|---|---|---|
| **Role** | Legacy CRUD + webhook processing | Event-driven processing + direct DB reads |
| **Data access** | SQLAlchemy ORM → PostgreSQL | PostgREST (reads) + `pgClient` raw SQL (writes) |
| **Deployed as** | Docker/ECS container | Lambda functions via SST |
| **URLs** | `api.humanpowered.chat` (prod), `localhost:8000` (dev) | `*.vyg.app` domains |
| **Used by** | ETL Lambda, JustUno widget, 1 deprecated web-front call | All frontends, all async processors |

---

## Module-by-Module Status

### DEAD CODE — Safe to Remove

| Module | Endpoints | Evidence | Risk |
|--------|-----------|----------|------|
| **`lr.legacy`** | 0 routes | Migration tooling from v1→v2. No API routes. References `LEGACY_DATABASE_URL` which likely no longer exists. | None |
| **`lr.commerce`** | `GET /orders/` (1 endpoint) | Frontends query orders via PostgREST (`unAuthDataClient`). No frontend calls to Python `/orders/`. | None |
| **`lr.insights`** | `GET /insights/token` (1 endpoint) | Generates a Cube.js JWT token. Trivial — can be a 10-line Next.js API route. web-admin talks to Cube.js directly. | None |
| **`lr.exports`** | `GET /exports/contacts/` (1 endpoint) | CSV streaming export. No frontend references found. Could be a Lambda if still needed. | Low |
| **`lr.conversations`** | `GET /conversations/`, `GET /messages/` (5 endpoints) | Read-only browse. Frontends use PostgREST. Conversation async processing (evaluation, insights, embeddings) is all SST Lambda. | None |
| **Integration OAuth route** | `GET /integrations/{id}/oauth/complete/` | Explicitly raises `NotImplementedError` with comment "Oauth flow is incomplete". | None |
| **`billing_service.py`** | N/A (internal client) | HTTP client for an external billing microservice that no longer exists. Not imported anywhere. | None |

### REPLACED — Frontends Migrated, Python Still Exists

| Module | Python Endpoints | What Replaced It | Still Called? |
|--------|-----------------|-----------------|--------------|
| **`lr.accounts`** | 18 endpoints (users, leads, tenants, permissions) | `@voyage-lab/core-account` + `@voyage-lab/core-auth` via PostgREST. All auth flows (login, signup, JWT refresh, password reset, WebAuthn) now TypeScript. | **No** — no frontend calls Python accounts API |
| **`lr.brands`** | 16 endpoints (brands, KB, TrustHub) | PostgREST (`unAuthDataClient.brands`). Brand scraping is SST Lambda (`BRAND_SCRAPER_API_URL`). | **No** — frontends use PostgREST |
| **`lr.workflows` CRUD** | 7 endpoints (create, read, update, delete, export, goals) | PostgREST for reads (`unAuthDataClient.workflow`). Workflow execution entirely SST Lambda (FlowProcessor). | **Partially** — see critical dependencies below |

### STILL ACTIVE — Critical Dependencies

#### 1. ETL Lambda → Python Webhook Endpoints
- **Caller:** `apps/function/src/etl/processor.ts`
- **Endpoints:** `POST {API_V2_URL}/integrations/{SHOPIFY_ID}/webhook/checkout/` and `/webhook/order/`
- **What it does:** ETL Lambda fetches Shopify/BigCommerce checkouts and orders, then routes them through the Python API's webhook handler for processing (creates contacts, conversations, triggers workflows)
- **Why it matters:** This is the **core data ingestion pipeline**. Every abandoned checkout flows through here.
- **Migration path:** Rewrite the checkout/order processing logic in TypeScript. The ETL Lambda already handles fetching + deduplication — it just needs to process the data directly instead of forwarding to Python.

#### 2. JustUno → Python Contacts Endpoint
- **Caller:** JustUno JavaScript snippet embedded on Shopify stores
- **Endpoint:** `POST /contacts/` (with CORS allow-all-origins)
- **What it does:** JustUno captures email/phone from store visitors and POSTs to the Python API to create contacts.
- **Why it matters:** This is a **live external integration**. JustUno widgets on merchant stores are hardcoded to hit this endpoint.
- **Migration path:** Create a Lambda endpoint with the same contract. Update JustUno webhook URLs for all brands (or proxy through the existing domain).

#### 3. web-front → Python Workflow Hydration
- **Caller:** `apps/web-front/app/api/workflow/route.ts` + `data/conversation.ts`
- **Endpoint:** `POST {ADMIN_API_URL}/workflow`
- **What it does:** Hydrates conversation context with generated discount codes and message templates for agent messaging.
- **Why it matters:** Used by agents composing messages. Already marked `@deprecated` in code.
- **Migration path:** Move discount code generation + template hydration to a Lambda or Next.js server action.

---

## Billing — Deep Dive

### Two Parallel Implementations (Both Active)

| | Python (`lr.billing`) | TypeScript (`libs/core/billing`) |
|---|---|---|
| **Endpoints** | 11 routes under `/billing/` | Used via `unAuthDataClient.billing.*` |
| **Stripe ops** | Customer CRUD, subscriptions, checkout sessions, portal, webhooks | Same — full mirror |
| **Shopify ops** | Recurring charges, webhooks | Same — full mirror |
| **Called by** | Legacy Python monolith, Stripe/Shopify webhooks | All frontends (web-client, web-admin), Lambda functions |
| **Status** | Active but not called by frontends | Primary path for all new billing |

### Python Billing Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `GET /billing/plans/` | GET | List published plans |
| `GET /billing/plans/{plan_id}/` | GET | Get single plan |
| `GET /billing/charges/` | GET | List subscription charges |
| `POST /billing/subscriptions/` | POST | Create subscription (Stripe checkout) |
| `PUT /billing/subscriptions/` | PUT | Update subscription plan |
| `DELETE /billing/` | DELETE | Cancel subscription |
| `POST /billing/portal/` | POST | Create Stripe billing portal session |
| `POST /billing/sync/` | POST | Sync subscriptions |
| `GET /billing/` | GET | Get billing dashboard data |
| `POST /billing/webhook/stripe/` | POST | Stripe webhook handler |
| `POST /billing/webhook/shopify/` | POST | Shopify billing webhook handler |

### Billing Key Question: Are Webhooks Still Routed to Python?

The Stripe and Shopify billing webhooks (`/billing/webhook/stripe/` and `/billing/webhook/shopify/`) may still be the active webhook endpoints configured in Stripe Dashboard and Shopify Partner Dashboard. **This needs verification** — if webhooks are still pointed at `api.humanpowered.chat/billing/webhook/stripe/`, the Python API cannot be shut down without re-routing them.

The TypeScript billing library (`libs/liverecover/lambda/src/billing/`) also has webhook handling code, suggesting migration may be in progress or complete for some webhook types.

### Billing Database Tables (shared by both implementations)

- `plans` — Plan definitions (name, price, frequency, status)
- `subscriptions` — Active subscriptions (brand_id, plan_id, status, external_id)
- `subscription_payment_source` — Payment methods (Stripe customer ID, gateway type)
- `subscription_charges` — Invoice line items (usage, recurring)
- `plan_gateways` — Stripe price ID / Shopify variant mappings

---

## Accounts & Auth — Deep Dive

### Fully Replaced

The Python accounts API (18 endpoints) is **completely replaced** by TypeScript:

| Operation | Python API | TypeScript Replacement |
|-----------|-----------|----------------------|
| Login | `POST /users/auth/` (USERNAME grant) | `unAuthDataClient.auth.login()` → PostgREST |
| Signup | `POST /users/` + `POST /accounts/` | `unAuthDataClient.account.*` → PostgREST |
| JWT refresh | `POST /users/auth/` (REFRESH_TOKEN) | `unAuthDataClient.auth.refreshAuth()` |
| Password reset | `POST /users/auth/` (FORGOT + RECOVERY) | `unAuthDataClient.auth.forgetPassword()` / `resetPassword()` |
| Account setup | `POST /users/auth/` (SETUP) | `unAuthDataClient.auth.setupAccount()` |
| User CRUD | `GET/PATCH/DELETE /users/` | PostgREST direct queries |
| Tenant update | `PATCH /tenant/` | PostgREST direct |
| Permissions CRUD | `/permissions/` (6 endpoints) | PostgREST direct |
| WebAuthn | Not implemented | `unAuthDataClient.auth.addWebauthnPasskey()` |

### Auth Flow (Current)
```
User → Next.js Frontend → TypeScript auth client → PostgREST → PostgreSQL
                                                  ↓
                                          JWT tokens (7d access, 30d refresh)
                                          Stored in cookies (at, rt)
```

The Python API's auth is **not in this flow at all**.

---

## Contacts & Integrations — Deep Dive

### Contacts: One Critical External Dependency

Python contacts endpoints (8 routes) are replaceable via PostgREST **except**:

- **JustUno Integration**: JustUno JavaScript snippets on Shopify stores POST to `{PYTHON_API}/contacts/` with CORS allow-all-origins. This is a live external integration that cannot be switched without updating all brand JustUno configurations.

### Integrations: Setup May Still Use Python

The integration enable/disable flow (`POST/PATCH/DELETE /integrations/{id}/`) calls backend-specific `setup()` methods:
- **Shopify**: Has custom setup routes in Python
- **Twilio**: Has custom setup routes in Python
- **JustUno**: Generic setup (generates API key)
- **Email/Infobip**: Basic backends

**Verification needed:** Do the frontends call Python API for integration setup, or have these been migrated to PostgREST + TypeScript?

The web-client onboarding flow (`apps/web-client/app/account/(onboarding)/setup/action.ts`) appears to handle Shopify/BigCommerce integration setup directly via TypeScript (PostgREST + Shopify Admin API), suggesting the Python integration routes may also be dead for new setups.

---

## Workflows — Deep Dive

### Split Responsibility

| Concern | Handler |
|---------|---------|
| Workflow CRUD (list, create, update, delete) | PostgREST (frontends use `unAuthDataClient.workflow`) |
| Workflow execution (trigger, process, actions) | SST Lambda (FlowProcessor via SQS) |
| Workflow hydration (discount codes, templates) | **Python API** (1 deprecated endpoint via `ADMIN_API_URL/workflow`) |
| Link click tracking | Python API (`/workflows/{id}/goals/link_clicked/`) — **may still be live** |
| ASL export | Python API (`/workflows/{id}/export`) — unclear if used |

### Link Click Tracking — Needs Investigation

The `GET /workflows/{id}/goals/link_clicked/` endpoint tracks when a customer clicks a link in an SMS and redirects to the target URL. If SMS messages contain links pointing to `api.humanpowered.chat/workflows/{id}/goals/link_clicked/`, this endpoint is **live and cannot be removed** without updating all active message templates.

---

## Summary: Migration Roadmap

### Tier 0: Remove Now (Dead Code)

| Target | Lines of Code (est.) | Risk |
|--------|---------------------|------|
| `lr.legacy/` (entire module) | ~2000 | None |
| `lr.commerce/` routes | ~100 | None |
| `lr.insights/` routes | ~30 | None |
| `lr.conversations/` routes | ~200 | None |
| `lr.exports/` routes | ~80 | Low |
| Integration OAuth `NotImplementedError` route | ~10 | None |
| `billing_service.py` (dead HTTP client) | ~150 | None |

### Tier 1: Migrate Then Remove (Medium Effort)

| Target | Effort | Blocker |
|--------|--------|---------|
| Workflow hydration (`/workflow`) | Small — move discount gen to Lambda | Already deprecated in code |
| ASL export (`/workflows/{id}/export`) | Small — verify if used, port to TS | Check if any consumer exists |

### Tier 2: Migrate With Care (High Effort)

| Target | Effort | Blocker |
|--------|--------|---------|
| **ETL webhook processing** (`/integrations/{id}/webhook/checkout/` and `/order/`) | Large — core data pipeline | Rewrite checkout/order processing in TypeScript |
| **JustUno contacts** (`POST /contacts/`) | Medium — external integration | Must update JustUno configs for all brands OR set up proxy |
| **Link click tracking** (`/workflows/{id}/goals/link_clicked/`) | Medium — live URLs in SMS messages | Must verify if SMS templates reference this URL |
| **Integration setup** (Shopify, Twilio backend-specific routes) | Medium — verify if still called | May already be replaced by TS |
| **Billing webhooks** (`/billing/webhook/stripe/` and `/shopify/`) | Large — payment-critical | Must verify where Stripe/Shopify webhooks are pointed |

### Tier 3: Final Decommission

| Target | Prerequisite |
|--------|-------------|
| `lr.accounts/` (18 endpoints) | Already replaced — just remove code |
| `lr.brands/` (16 endpoints) | Already replaced — just remove code |
| `lr.billing/` (11 endpoints) | After webhook migration to TypeScript |
| `lr.contacts/` (8 endpoints) | After JustUno migration |
| `lr.workflows/` (7 endpoints) | After link tracking + hydration migration |
| `lr.integrations/` (6 endpoints) | After setup route verification |
| **Entire Python API** | After all Tier 2 items complete |

---

## Verification Checklist (Before Any Removal)

- [ ] **Stripe webhook URL**: Check Stripe Dashboard → Developers → Webhooks — is it pointed at `api.humanpowered.chat` or an SST Lambda?
- [ ] **Shopify billing webhook URL**: Check Shopify Partner Dashboard — where do billing events go?
- [ ] **JustUno webhook URLs**: Check JustUno dashboard for all brands — what URL do they POST contacts to?
- [ ] **SMS link URLs**: Check message templates in DynamoDB/DB — do any contain `api.humanpowered.chat/workflows/{id}/goals/link_clicked/`?
- [ ] **Integration setup calls**: Grep all frontend `fetch`/`axios` calls for `/integrations/` paths hitting Python API
- [ ] **ETL processor dependency**: Confirm no other Lambda besides ETL calls `API_V2_URL`
- [ ] **Docker Compose**: Confirm `web_agent` (experimental profile) and `cube` service are unused locally

---

## Files Reference

### Python API (to be deprecated)
- `apps/liverecover/api/lr/main.py` — FastAPI app entry
- `apps/liverecover/api/lr/conf/base.py` — INSTALLED_APPS, CORS config
- `apps/liverecover/api/lr/loader.py` — Dynamic route loader
- `apps/liverecover/api/lr/{module}/routes/` — All route files
- `apps/liverecover/api/lr/billing/commands/payment_processor.py` — Stripe/Shopify processors (1032 lines)

### TypeScript Replacements
- `libs/core/auth/src/data/data.ts` — Auth operations (login, JWT, password reset)
- `libs/core/account/src/data/data.ts` — Account/lead management
- `libs/core/billing/src/data/` — Billing CRUD + payment processors
- `libs/core/billing/src/data/payment/provider/stripe.ts` — Stripe processor (TS)
- `libs/core/billing/src/data/payment/provider/shopify.ts` — Shopify processor (TS)
- `libs/liverecover/lambda/src/billing/` — Lambda billing event handling

### ETL (Critical Path)
- `apps/function/src/etl/processor.ts` — ETL Lambda (calls Python API)
- `apps/function/src/etl/shared/shared.ts` — `routeToProcessorApi()` function

### Infrastructure
- `sst.config.ts` — Root SST orchestrator
- `libs/infra/secret.ts` — `ApiV2Url` SST secret definition
- `.env.development` / `.env.production` — `API_V2_URL` values
