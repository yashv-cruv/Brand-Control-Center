# BCC Storybook — How to Add a Story

## Quick start

```bash
pnpm storybook        # dev on http://localhost:6008
pnpm build-storybook  # static build → storybook-static/
```

---

## Where does my story go?

Two top-level buckets — pick by what the component **does**:

| Bucket        | Goes here                                                 | Examples                            |
| ------------- | --------------------------------------------------------- | ----------------------------------- |
| `ui/`         | Small primitives. Used directly. Minimal external deps.   | Button, Badge, Spinner, Input, Icon |
| `components/` | Composed from UI primitives. May need mock data/handlers. | Avatar, Tabs, GenericModal, Wizard  |

Then pick a **subfolder**:

```
stories/
  ui/
    Bootstrap/    ← Bootstrap primitives (Button, Card, Modal, …)
    Forms/        ← Form primitives (Input, Select, Textarea, …)
    Icon/         ← Icon, SVG icons
  components/
    Common/       ← Avatar, Tabs, Logo, BrandProfileImage, …
    Forms/        ← OTPInput, MentionsInput, ContentEditableInput, …
    Feature/      ← GenericModal, Wizard, UserInvitation, …
```

---

## Naming convention

The story `title` field controls Storybook's sidebar tree. Mirror the folder path:

| Folder                                          | `title`                       |
| ----------------------------------------------- | ----------------------------- |
| `stories/ui/Bootstrap/Button.stories.tsx`       | `'UI/Bootstrap/Button'`       |
| `stories/ui/Forms/Input.stories.tsx`            | `'UI/Forms/Input'`            |
| `stories/components/Common/Avatar.stories.tsx`  | `'Components/Common/Avatar'`  |
| `stories/components/Feature/Wizard.stories.tsx` | `'Components/Feature/Wizard'` |

---

## Template — copy this for any new story

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import MyComponent from '@components/path/to/MyComponent';

const meta: Meta<typeof MyComponent> = {
	title: 'UI/Bootstrap/MyComponent', // ← match folder path
	component: MyComponent,
	// `tags: ['autodocs']` and `layout: 'centered'` are global defaults (.storybook/preview.tsx)
	// Only override layout if you need 'padded' or 'fullscreen'
	args: {
		// default props for all stories
	},
};

export default meta;
type Story = StoryObj<typeof MyComponent>;

// One story per visual state — args drives Controls panel
export const Default: Story = {
	args: {
		/* ... */
	},
};

export const Disabled: Story = {
	args: { isDisable: true },
};

// For composed views, use `render`
export const AllVariants: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem' }}>
			<MyComponent variant='a' />
			<MyComponent variant='b' />
		</div>
	),
};
```

---

## What's already provided

### Path aliases

All tsconfig aliases work — `@components/*`, `@hooks/*`, `@styles/*`, `@type/*`, etc.

### ThemeContext

Every story is wrapped in `ThemeContext.Provider`. Use the **toolbar paintbrush icon** to toggle light/dark — `useDarkMode()` will return the selected mode.

### Next.js mocks

Storybook runs in plain Vite, so these Next.js modules are mocked (in `.storybook/mocks/`):

| Import            | Behaviour                                     |
| ----------------- | --------------------------------------------- |
| `next/link`       | Renders a plain `<a href>`                    |
| `next/image`      | Renders a plain `<img>`                       |
| `next/router`     | Returns inert router (push/replace no-op)     |
| `next/navigation` | Same                                          |
| `crypto`          | No-op stub (helpers.ts uses `createCipheriv`) |

If your component pulls in something that fails to resolve, add a stub in `.storybook/mocks/` and alias it in `.storybook/main.ts → viteFinal.resolve.alias`.

### Bootstrap CSS

`styles/styles.scss` is imported globally — Bootstrap classes (`btn`, `badge`, `card`, etc.) work out of the box.

---

## Common gotchas

- **`React is not defined`** → Stories using `render: () => <JSX />` need `import React from 'react';` at the top. Vite doesn't auto-import.
- **`Module "X" externalized for browser`** → A Node built-in leaked into client code. Add a stub in `.storybook/mocks/` and alias in `main.ts`.
- **Component not appearing in sidebar** → Check the `title` field matches the folder path (case-sensitive).
- **Dark mode not applying** → The component must read `useDarkMode()` (or `useContext(ThemeContext)`) — Bootstrap classes alone don't switch.

---

## Adding a new mock

1. Create `.storybook/mocks/my-thing.ts` with the API the component imports
2. In `.storybook/main.ts`, add to `viteFinal.resolve.alias`:
    ```ts
    'package-name': path.resolve(__dirname, './mocks/my-thing.ts'),
    ```
3. Restart Storybook (`Ctrl+C` → `pnpm storybook`)
