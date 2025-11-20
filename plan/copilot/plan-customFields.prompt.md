## Plan: Add Custom Fields to Task System

Add dynamic custom properties to tasks with flexible types (string, number, boolean, date) and per-field visibility controls. Store custom fields in a JSON column in the SQLite database, extend the API to handle custom field CRUD operations, and update the UI with inline field editors in `TaskModal` and selective visibility badges on `TaskCard`.

### Steps

1. **Extend database schema** — Add `custom_fields` JSON TEXT column to `tasks` table via migration; update `Database` class in `lib/database.ts` to serialize/deserialize JSON and handle existing tasks with null/empty custom fields.

2. **Update type definitions** — Add `CustomField` interface (`{ id, name, type, value, visible }`) and `customFields` array to `Task` type in `lib/types.ts`; ensure type safety for string/number/boolean/date values.

3. **Modify API endpoints** — Update `GET/POST/PUT` handlers in `app/api/tasks/route.ts` and `app/api/tasks/[id]/route.ts` to accept, validate, and return `customFields`; validate field types match their declared schema.

4. **Build custom field editor UI** — In `app/components/TaskModal.tsx`, add a "Custom Fields" section with add/edit/delete controls, type selector dropdown, appropriate input components (text, number, checkbox, date picker), and visibility toggle eye icons.

5. **Display visible fields on cards** — Update `app/components/TaskCard.tsx` to render custom fields where `visible: true` with formatted values (e.g., format dates as "MMM DD, YYYY", booleans as ✓/✗, truncate long strings); keep layout compact with badges or inline labels.

6. **Add validation and error handling** — Implement client and server-side validation for field names (non-empty, unique per task), value types (match declared type), and gracefully handle malformed JSON in database; maintain optimistic update rollback pattern.

### Further Considerations

1. **Date input approach** — Use native HTML5 `<input type="date">` for simplicity, or install a library like `react-datepicker` for richer UI? Native is recommended for consistency.

2. **Custom field limits** — Should there be a maximum number of custom fields per task (e.g., 10-20) to prevent UI clutter and maintain performance?

3. **Default visibility** — Should newly created custom fields default to `visible: false` or `visible: true` on task cards?
