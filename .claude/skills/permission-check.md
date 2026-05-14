# Permission Check Skill

Apply permission checks consistently to actions, buttons, and form fields in the brand-control-center codebase.

## When to Use

Invoke with `/permission-check` when:

- Adding a new button, action, or form that needs permission gating
- A feature is missing permission checks and should be restricted
- You want to audit which permissions are missing from a component

## Codebase Permission System

### Core Utilities (always import from here)

```typescript
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
```

**`hasPermission(module, action, checkAtLeastOne?)`**

- `module`: string key from `ROLE_CREATION_CONFIG` (e.g. `'ad_configuration'`, `'communities'`)
- `action`: `'create' | 'edit' | 'delete' | 'view'` — or an array of actions
- `checkAtLeastOne`: when `true` + array of actions, passes if ANY action is allowed (uses `some`)
- Returns: `boolean`

**`isReadOnlyField(module)`**

- Returns `true` when user has `view=true` but `edit=false`, `delete=false`, `create=false`
- Use this to disable form inputs/fields (not buttons)

### Available Permission Modules

Key modules (full list in `common/partial/PermissionsTable/helper.ts`):

| Module Key         | Description                |
| ------------------ | -------------------------- |
| `ad_configuration` | Ad Configuration & Presets |
| `placement`        | Placements                 |
| `embed`            | Embeds                     |
| `communities`      | Communities                |
| `groups`           | Groups                     |
| `brands`           | Brands                     |
| `creators`         | Creators                   |
| `emails`           | Email Communications       |
| `billing`          | Billing                    |
| `subscription`     | Subscriptions              |

## Implementation Patterns

### 1. Button — single action

```typescript
<Button isDisable={!hasPermission('ad_configuration', 'create')}>
  Add Preset
</Button>
```

### 2. Button — multiple actions (ANY of them)

```typescript
<Button isDisable={!hasPermission('emails', ['create', 'edit'], true)}>
  Send Email
</Button>
```

### 3. Button — combined with business logic

```typescript
<Button isDisable={!hasPermission('ad_configuration', 'delete') || isDefault}>
  Delete
</Button>
```

### 4. Form field (input/checkbox/toggle)

```typescript
const isReadOnly = isReadOnlyField('ad_configuration');

<Input disabled={isReadOnly} ... />
<Checks disabled={isReadOnly} ... />
```

### 5. Derive a canEdit flag for a whole form

```typescript
const isReadOnly = isReadOnlyField('ad_configuration');
const canEdit = !isReadOnly && !isDefaultPreset; // combine with business rules

// Use canEdit on all form fields
<Input disabled={!canEdit} ... />
```

### 6. Save/Submit button (combine permission + form state)

```typescript
<Button
  isDisable={
    !formik.dirty ||
    formik.isSubmitting ||
    !hasPermission('ad_configuration', presetId === 'new' ? 'create' : 'edit')
  }
>
  Save
</Button>
```

## Workflow

When `/permission-check` is invoked, do the following steps:

1. **Identify the target** — what component/file/action needs the permission check?
    - Ask the user if not specified: "Which component or action should I add permission checks to?"

2. **Determine the module** — map the feature to its module key.
    - Check `common/partial/PermissionsTable/helper.ts` → `ROLE_CREATION_CONFIG` if unsure.

3. **Identify what actions apply** — use `jointSelectionConfig` in the same file to confirm which of `create/edit/delete/view` are valid for this module.

4. **Read the target file** before making any changes.

5. **Apply the correct pattern**:
    - Buttons → `isDisable={!hasPermission(module, action)}`
    - Form fields/inputs → `disabled={isReadOnlyField(module)}` or `disabled={!canEdit}`
    - Save/Submit → combine `hasPermission` with form dirty/submitting state
    - New feature that creates → use `'create'`; edits existing → use `'edit'`; deletes → use `'delete'`

6. **Check for missing import** — add `import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';` if not present.

7. **Verify no duplicate logic** — if the file already derives `isReadOnly` or `canEdit`, reuse those variables instead of calling the utility again.

## Examples from This Codebase

- `AdConfiguration.tsx:497-499` — derives `isReadOnly` and `canEdit`
- `AdConfiguration.tsx:860-874` — save button with full permission + validation gate
- `Presets/PresetListItem.tsx:121-161` — create/edit/delete on preset list actions
- `pages/manage/communities/index.tsx:291` — create button
- `pages/grow/email/communications/index.tsx:170` — multi-action check
