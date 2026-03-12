# vyg-cx-attio-notes-sync

**Goal:** Enable CX team to manually sync dashboard notes to Attio company records with brand name matching and correction.
**Success:** CX team can click 'Sync to Attio' on any dashboard, notes appear on the correct Attio company record, and brand name mismatches can be corrected inline.
**Repo:** repos/private/vyg-cx
**Branch:** feature/vyg-cx-attio-notes-sync

## Overview

Manual sync button to push CX dashboard notes to Attio company records. Flow: user clicks "Sync to Attio" → search Attio by brand name → if found, create combined note on company record and show success → if not found, show inline input to correct brand name and retry → cache Attio record ID in KV for future syncs.

## Quality Gates

- Manual test (verify sync works end-to-end)

## User Stories

### US-001: Attio API client and brand mapping cache
**Description:** As a developer, I want a server-side Attio API client and a KV-based brand-to-Attio-record mapping cache so that the sync feature has reliable infrastructure.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] lib/attio.ts exports searchCompany(brandName) that calls Attio REST API
- [ ] lib/attio.ts exports createNote(recordId, content) via POST /v2/notes
- [ ] ATTIO_API_KEY env var read from process.env with descriptive error if missing
- [ ] KV key 'attio:brand-map' stores brand-to-Attio record mappings
- [ ] getCachedMapping() and setCachedMapping() helpers using KV

### US-002: Sync notes API endpoint
**Description:** As a dashboard user, I want a POST /api/success/notes/sync endpoint that resolves the Attio company record and creates a combined note.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Accepts { brandId, brandName, storageKey }
- [ ] Checks KV cache first, skips Attio search if cached
- [ ] Searches Attio by brandName if not cached
- [ ] Returns not_found error if no Attio match
- [ ] Combines all notes into formatted string
- [ ] Creates one Attio note on matched company record
- [ ] Returns success with attioRecordId, attioName, notesCount

### US-003: Sync to Attio button in note system component
**Description:** As a CX team member, I want a 'Sync to Attio' button that syncs notes and shows success/failure feedback.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] NoteList accepts optional brandName and storageKey props
- [ ] "Sync to Attio" button appears when brandName is provided
- [ ] Loading state while syncing
- [ ] Green checkmark on success
- [ ] Inline text input for brand name correction on not_found
- [ ] Red error message on other failures
- [ ] Corrected name cached for future syncs

### US-004: Wire sync button into all 6 dashboard pages
**Description:** As a CX team member, I want the Attio sync button on all dashboard pages with notes.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] Action board passes brandName + storageKey
- [ ] Health dashboard passes brand name + storageKey
- [ ] Cancelled dashboard passes brand name + storageKey
- [ ] Success dashboard passes brand name + storageKey
- [ ] Churn dashboard passes brand name + storageKey
- [ ] Filtered dashboard passes brand name + storageKey

### US-005: Add ATTIO_API_KEY to Vercel environment
**Description:** As a developer, I want ATTIO_API_KEY configured in Vercel.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] ATTIO_API_KEY set in all Vercel environments
- [ ] .env.local.example updated with placeholder
- [ ] Clear error message if key is missing

## Non-Goals

- Auto-sync on every note add (manual only)
- Syncing notes back from Attio to vyg-cx
- Backfilling older emails to Attio (separate task)
- Syncing notes to contact records (company records only)

## Technical Considerations

- Attio REST API v2 for company search and note creation
- Brand name matching may not be exact — the name correction flow handles this
- KV cache prevents repeated Attio lookups for the same brand
- Combined note format keeps Attio timeline clean vs individual notes
- Each dashboard has different data shapes for brand name (task.brandName vs brand.name etc.)

## Open Questions

- What Attio API scopes are needed? (likely: read companies, write notes)
- Rate limits on Attio API for bulk syncs across many brands?
