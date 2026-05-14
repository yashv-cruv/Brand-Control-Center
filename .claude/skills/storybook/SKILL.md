# Storybook Story Generation Skill

Generate Storybook 8 stories for Brand Control Center components, following established patterns in `stories/`.

## Trigger

Invoke with `/storybook` when:

- User asks to "write stories for X"
- User asks to "add storybook for X"
- User provides a component path and wants stories

---

## Step 0 — Pre-flight

Before writing any story, run these checks in parallel:

```bash
# 1. Verify component exists and read its full source
cat <component-path>

# 2. Check if story already exists
find stories/ -name "<ComponentName>.stories.tsx"

# 3. Check if component is re-exported or depends on context/hooks
grep -r "<ComponentName>" src/ --include="*.ts" --include="*.tsx" -l | head -10
```

If a story already exists, ask the user whether to extend it or replace it.

---

## Project Layout

```
stories/
├── _utils.tsx            ← shared helpers (Frame, Stack, onValue, useTouchedField)
├── ui/                   ← primitive wrappers (Bootstrap, Forms, Icon)
│   ├── Bootstrap/
│   ├── Forms/
│   └── Icon/
└── components/           ← composed components
    ├── Common/
    ├── Forms/
    └── Feature/
```

**Placement rule:**
| Component type | Story folder |
|---|---|
| Bootstrap/UI primitive | `stories/ui/Bootstrap/` or `stories/ui/Forms/` |
| Generic reusable component | `stories/components/Common/` |
| Form-specific component | `stories/components/Forms/` |
| Feature/domain component | `stories/components/Feature/` |

**Title rule** — title must mirror folder path:

- `stories/ui/Forms/Input.stories.tsx` → `title: 'UI/Forms/Input'`
- `stories/components/Common/Avatar.stories.tsx` → `title: 'Components/Common/Avatar'`
- `stories/components/Feature/UserInvitation.stories.tsx` → `title: 'Components/Feature/UserInvitation'`

---

## File Template

```tsx
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ComponentName from '@components/path/to/ComponentName';
import { Frame, Stack, onValue } from '../../_utils';  // adjust relative path depth

const meta: Meta<typeof ComponentName> = {
  title: 'Components/Feature/ComponentName',   // mirror folder path
  component: ComponentName,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',                           // 'padded' | 'centered' | 'fullscreen'
  },
};

export default meta;
type Story = StoryObj<typeof ComponentName>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
  render: () => (
    <Frame>
      <ComponentName {/* required props */} />
    </Frame>
  ),
};
```

**Rules:**

- No React import (vite config sets `jsx: 'automatic'`)
- `export default meta` before story exports
- Every file has a `Default` story as first export
- Named exports = PascalCase story names (`WithIcon`, `Disabled`, `ApiError`)
- No `args` object unless the component is purely props-driven with no state
- Prefer `render: () => (...)` for interactive/stateful stories

---

## Path Aliases (always use these, never relative src paths)

| Alias         | Resolves to     |
| ------------- | --------------- |
| `@components` | `../components` |
| `@hooks`      | `../hooks`      |
| `@lib`        | `../lib`        |
| `@type`       | `../type`       |
| `@assets`     | `../assets`     |
| `@common`     | `../common`     |
| `@layout`     | `../layout`     |
| `@providers`  | `../providers`  |
| `@styles`     | `../styles`     |

Import `_utils` via relative path from story file location:

- `stories/ui/*/*.stories.tsx` → `../../_utils`
- `stories/components/*/*.stories.tsx` → `../../_utils`

---

## \_utils.tsx — Available Helpers

```tsx
// Wrap input/change event and extract value
onValue(set: (v: string) => void) → ChangeEventHandler

// Controlled field with touch tracking
useTouchedField(initial?: string) → { value, setValue, isTouched, setTouched, onChange }

// Max-width wrapper div
Frame({ width?: number, children }) → JSX   // default 400px

// Flex column with gap
Stack({ gap?: string, width?: number, children }) → JSX  // default gap=1rem, width=400px
```

Use `Frame` for single components. Use `Stack` when showing multiple variants vertically.

---

## What Stories to Write

Analyze the component's props/interface, then generate stories for:

| Category        | Stories to include                                        |
| --------------- | --------------------------------------------------------- |
| **Default**     | Minimal required props, simplest working state            |
| **Variants**    | Each significant prop variant (color, size, type, mode)   |
| **States**      | Disabled, loading, error, empty, success                  |
| **Interactive** | Controlled state via `useState`, user input               |
| **Edge cases**  | Long text, empty data, async success/failure              |
| **Composition** | Component inside a parent/wrapper if it's designed for it |

For Feature components (complex, async, multi-prop):

- Create a local `Demo` wrapper component inside the story file to avoid prop repetition
- Write separate stories for each major `modalType`/`mode`/`variant`
- Mock API calls inline:
    ```tsx
    const successApi = () => new Promise<any>((res) => setTimeout(() => res({ code: 200 }), 800));
    const errorApi = () =>
    	new Promise<any>((_, rej) =>
    		setTimeout(() => rej({ response: { data: { message: 'Error.' } } }), 800),
    	);
    ```

---

## Layout Parameters

```tsx
parameters: {
	layout: 'padded';
} // default — adds comfortable padding
parameters: {
	layout: 'centered';
} // centered in viewport, good for small components
parameters: {
	layout: 'fullscreen';
} // no padding, fills viewport
```

Use `centered` for icons, badges, spinners, small UI primitives.
Use `padded` for forms, cards, modals (shown inline), feature components.
Use `fullscreen` for page-level components or navigation.

---

## Dark Mode

ThemeContext is automatically injected via `withTheme` decorator in `.storybook/preview.tsx`.
Stories get dark mode for free via the toolbar toggle — **no manual dark mode handling needed**.

To read dark mode status in a story (rare):

```tsx
import { useContext } from 'react';
import ThemeContext from '@common/data/ThemeContext'; // or wherever context lives
const { darkModeStatus } = useContext(ThemeContext);
```

---

## Next.js Mocks (already handled by Storybook config)

These are pre-mocked — import them normally in stories:

- `next/link` → renders as `<a>`
- `next/image` → renders as `<img>`
- `next/router` → `useRouter()` returns no-ops
- `next/navigation` → `usePathname()` returns `'/'`, `useParams()` returns `{}`
- `crypto` → stubs for `randomUUID`, `randomBytes`, `createCipheriv`

---

## Controlled State Pattern

For interactive demos, always use `useState` inside `render`:

```tsx
export const Controlled: Story = {
	render: () => {
		const [value, setValue] = useState('');
		return (
			<Frame>
				<SomeInput value={value} onChange={(e) => setValue(e.target.value)} />
				<p style={{ marginTop: '0.5rem', fontSize: 13 }}>Value: {value}</p>
			</Frame>
		);
	},
};
```

For touched/validation state, use `useTouchedField` from `_utils`:

```tsx
const { value, isTouched, onChange } = useTouchedField('');
const isInvalid = isTouched && value.length < 3;
```

---

## Color Palettes (for AllColors-style stories)

Bootstrap colors: `primary | secondary | success | info | warning | danger | light | dark`
Extended colors: `brand | brand-two | storybook`

For AllColors stories, use `Stack` and map over the palette array:

```tsx
const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const;

export const AllColors: Story = {
	render: () => (
		<Stack>
			{colors.map((color) => (
				<Component key={color} color={color} />
			))}
		</Stack>
	),
};
```

---

## Checklist Before Writing

- [ ] Read the full component source — understand all props, their types, defaults
- [ ] Read the component's TypeScript interface (usually `IComponentNameProps`)
- [ ] Check if the component uses `useContext` (ThemeContext is handled; other contexts need wrappers)
- [ ] Check if the component fetches data or needs mock API functions
- [ ] Check if the component has child sub-components (`CardHeader`, `ModalBody`, etc.)
- [ ] Confirm the correct `stories/` subfolder and `title` path
- [ ] Use path aliases (`@components/...`), not relative `../../../` src paths
- [ ] Every story has at minimum: Default + one meaningful variant

---

## Quality Bar (Codex Validation Criteria)

Stories must pass these checks:

1. **Compiles** — no TS errors, no missing imports
2. **Renders** — every story renders without runtime error
3. **No React import** — `jsx: 'automatic'` handles it
4. **Correct title** — matches `stories/` folder path exactly
5. **`export default meta`** — before named story exports
6. **`tags: ['autodocs']`** — present in meta for autodoc generation
7. **Alias imports** — `@components`, `@hooks`, etc. — never relative src paths
8. **No hardcoded API URLs** — use inline mock functions for async stories
9. **Dark mode safe** — no hardcoded light-only colors outside of intentional demos
10. **Default story first** — `Default` export is always the first named export

---

## Example: Simple UI Component

```tsx
// stories/ui/Forms/Input.stories.tsx
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Input from '@components/bootstrap/forms/Input';
import { Frame, Stack, onValue } from '../../_utils';

const meta: Meta<typeof Input> = {
	title: 'UI/Forms/Input',
	component: Input,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
	render: () => {
		const [value, setValue] = useState('');
		return (
			<Frame>
				<Input value={value} onChange={onValue(setValue)} placeholder='Type here…' />
			</Frame>
		);
	},
};

export const Sizes: Story = {
	render: () => (
		<Stack>
			<Input size='sm' placeholder='Small' />
			<Input placeholder='Default' />
			<Input size='lg' placeholder='Large' />
		</Stack>
	),
};

export const Disabled: Story = {
	render: () => (
		<Frame>
			<Input value='Cannot edit' disabled />
		</Frame>
	),
};
```

---

## Example: Feature Component with Async

```tsx
// stories/components/Feature/SomeFeature.stories.tsx
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SomeFeature from '@components/SomeFeature';
import { Frame } from '../../_utils';

const meta: Meta<typeof SomeFeature> = {
	title: 'Components/Feature/SomeFeature',
	component: SomeFeature,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof SomeFeature>;

const successApi = () => new Promise<any>((res) => setTimeout(() => res({ code: 200 }), 800));
const errorApi = () =>
	new Promise<any>((_, rej) =>
		setTimeout(() => rej({ response: { data: { message: 'Something went wrong.' } } }), 800),
	);

const Demo = (props: Partial<React.ComponentProps<typeof SomeFeature>>) => (
	<Frame width={480}>
		<SomeFeature apiCallFunction={successApi} {...props} />
	</Frame>
);

export const Default: Story = {
	render: () => <Demo mode='create' />,
};

export const EditMode: Story = {
	render: () => <Demo mode='edit' itemId='item-123' />,
};

export const ApiError: Story = {
	render: () => <Demo mode='create' apiCallFunction={errorApi} />,
};
```
