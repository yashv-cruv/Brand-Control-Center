# Test Fix Skill

Run tests, parse failures, and fix them — specifically for the brand-control-center project using Vitest.

## When to Use

Invoke with `/test-fix` when:

- You've made code changes and want to verify nothing is broken
- Tests are failing and you need help diagnosing and fixing them
- You want to run tests for a specific file or folder after an implementation

## Test Runner

This project uses **Vitest**. Use these npm scripts directly — do NOT check `package.json`:

```bash
# Run all tests (CI mode, no watch)
npm run test:run

# Run tests for a specific file or folder pattern
npm run test:run -- common/partial/Settings/AdConfiguration

# Run with verbose output
npm run test:run -- --reporter=verbose

# Run with coverage
npm run test:coverage

# Watch mode (development only)
npm run test:watch
```

## Common Failure Patterns & Fixes

### 1. Mock not returning a Promise

**Symptom:** `TypeError: .then is not a function` or `Cannot read properties of undefined (reading 'data')`

**Fix:** Wrap mock return value in `Promise.resolve()` or use `mockResolvedValue`:

```typescript
// Wrong
vi.mocked(someApiCall).mockReturnValue({ data: {...} });

// Correct
vi.mocked(someApiCall).mockResolvedValue({ data: {...} });
// or
vi.mocked(someApiCall).mockReturnValue(Promise.resolve({ data: {...} }));
```

### 2. Named export not mocked / `isReadOnlyField` not exported

**Symptom:** `SyntaxError: The requested module ... does not provide an export named 'isReadOnlyField'`

**Fix:** Ensure the mock exports the same named functions as the real module:

```typescript
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn().mockReturnValue(true),
	isReadOnlyField: vi.fn().mockReturnValue(false),
}));
```

### 3. Module import not found

**Symptom:** `Error: Cannot find module 'X'`

**Fix:** Check the path alias in `tsconfig.json` / `vitest.config.ts`. Common aliases in this project:

- `@common/` → `common/`
- `@lib/` → `lib/`
- `@components/` → `components/`

### 4. React act() warning / state update not wrapped

**Symptom:** `Warning: An update to X inside a test was not wrapped in act(...)`

**Fix:** Wrap async interactions in `act` or use `waitFor`:

```typescript
import { act, waitFor } from '@testing-library/react';

await waitFor(() => {
	expect(screen.getByText('Save')).toBeInTheDocument();
});
```

### 5. Formik not triggering validation in test

**Symptom:** Submit button still enabled / validation errors not showing

**Fix:** Trigger blur or change events before checking validation state:

```typescript
fireEvent.blur(screen.getByLabelText('Description'));
await waitFor(() => {
	expect(screen.getByText('Description is required')).toBeInTheDocument();
});
```

### 6. Mock not resetting between tests

**Symptom:** Test passes in isolation but fails when run together

**Fix:** Add `beforeEach` reset or use `clearMocks: true` in vitest config:

```typescript
beforeEach(() => {
	vi.clearAllMocks();
});
```

## Workflow

When `/test-fix` is invoked:

1. **Determine scope** — which file(s) to test?
    - If the user just changed a file, run tests for that file/folder.
    - If no scope given, run `npm run test:run` for the whole suite.

2. **Run the tests:**

    ```bash
    npm run test:run -- [optional-path]
    ```

3. **Parse the output** — identify:
    - Which test file failed
    - The error type (TypeError, SyntaxError, assertion failure, etc.)
    - The line number and stack trace

4. **Diagnose the root cause** using the common failure patterns above.

5. **Read the failing test file** before making any changes.

6. **Apply the fix** — most common fixes in this project:
    - Missing `mockResolvedValue` instead of `mockReturnValue`
    - Missing named export in `vi.mock()` factory
    - Missing `await waitFor(...)` around async state updates
    - Mock not accounting for `isReadOnlyField` or `hasPermission` from `@common/function/permissionUtils`

7. **Re-run the tests** to confirm the fix:

    ```bash
    npm run test:run -- [same-path]
    ```

8. **Repeat** until all tests pass.

## Test File Locations

Tests in this project are co-located with source files or in `__tests__` subdirectories:

- `common/partial/Settings/AdConfiguration/__tests__/` — AdConfiguration tests
- `common/partial/Settings/AdConfiguration/Presets/__tests__/` — Preset tests
- Tests follow the pattern: `ComponentName.test.tsx` or `ComponentName.spec.tsx`

## Mock Setup Pattern Used in This Project

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@common/function/permissionUtils', () => ({
  hasPermission: vi.fn().mockReturnValue(true),
  isReadOnlyField: vi.fn().mockReturnValue(false),
}));

vi.mock('@lib/api/someApi', () => ({
  getSomeData: vi.fn().mockResolvedValue({ data: { items: [] } }),
}));

describe('ComponentName', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render correctly', async () => {
    render(<ComponentName />);
    await waitFor(() => {
      expect(screen.getByText('Expected Text')).toBeInTheDocument();
    });
  });
});
```
