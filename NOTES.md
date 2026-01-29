---
time-spent: ~2.5 hours
---

# Notes

**1.a — Admin role**
- Centralized `isAdmin` in middleware/layout rather than prop-drilling per page; keeps auth logic single-source and scales as routes grow.
- I would consider React Query (or similar) for shared admin check so it’s fetched once and cached across pages instead of per-route.

**1.b — Tool filtering**
- Used `useMemo` so filtered tools aren’t recomputed on every render.

**2 — Grade levels**
- **Schema:** Decided to use new tables for teacher↔grade and tool↔grade (many-to-many) instead of adding columns. This supports multiple grades per entity and future flexibility.
- Migrations follow existing patterns (UUIDs, timestamps).
- **MultiSelectDropdown:** Built as reusable, accessible (ARIA), and extensible; used in both admin and tools contexts.
- **GradeLevelSelector:** Reusable wrapper; can plug into “filter tools by grade” with minimal change.
- **API:** Grade list + update routes with existing auth/permission checks; again, followed the patterns in place to validate the user.
- **TODOs:** Page reload after updating the grade-level on tools and teachers is for verification only. For production: optimistic update or refetch + success toast, no full reload.
