# Custom Fields Implementation

## Backend Changes

### 1. Database Schema Update (`lib/database.ts`)

- Add `custom_fields` JSON column to tasks table (stores array of custom field objects)
- Add database migration in `initialize()` method using `ALTER TABLE` if column doesn't exist
- Each custom field object structure: `{ id, name, value, type, visibleOnCard }`

### 2. Type Definitions (`lib/types.ts`)

- Add `CustomFieldType` type: `'string' | 'number' | 'boolean' | 'date'`
- Add `CustomField` interface with properties: `id`, `name`, `value`, `type`, `visibleOnCard`
- Update `Task` interface to include `customFields?: CustomField[]`

### 3. Database Methods (`lib/database.ts`)

- Update `getAllTasks()` to parse `custom_fields` JSON column
- Update `getTaskById()` to parse `custom_fields` JSON column
- Update `createTask()` to handle empty `customFields` array
- Update `updateTask()` to serialize `customFields` to JSON

### 4. API Routes (`app/api/tasks/[id]/route.ts`)

- Update PUT endpoint to accept and validate custom fields in request body
- Add validation for field types and values

## Frontend Changes

### 5. Custom Fields Manager Component (`app/components/CustomFieldsManager.tsx`)

- Create new component for managing custom fields in task modal
- Include:
- List of existing custom fields with edit/delete actions
- Form to add new field (name input, type selector, value input based on type)
- Eye icon toggle button for each field to control `visibleOnCard`
- Date picker UI for date type fields
- Checkbox UI for boolean type fields
- Number input for number type fields

### 6. Task Modal Updates (`app/components/TaskModal.tsx`)

- Import and integrate `CustomFieldsManager` component
- Add custom fields state management
- Pass custom fields to save handler
- Display custom fields section below priority field

### 7. Task Card Updates (`app/components/TaskCard.tsx`)

- Filter and display only visible custom fields (`visibleOnCard: true`)
- Format field values based on type:
- Dates: Use `toLocaleDateString()`
- Booleans: Show checkmark icon (✓/✗)
- Numbers: Format with proper localization
- Strings: Display as-is, truncate if too long
- Style custom fields section to remain compact and clean

## Key Implementation Details

- Custom fields stored as JSON array in SQLite: `custom_fields TEXT DEFAULT '[]'`
- Each field gets unique ID (UUID) for reliable editing/deletion
- Visibility toggle is per-field, stored as `visibleOnCard` boolean
- Date values stored as ISO 8601 strings for consistency
- Boolean values stored as actual booleans in JSON
- Clean, compact UI maintaining existing design system