import type { Meta, StoryObj } from '@storybook/react';
import PrismCode from '@components/extras/PrismCode';
import { Stack } from '../../_utils';

const meta: Meta<typeof PrismCode> = {
	title: 'Components/Extras/PrismCode',
	component: PrismCode,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof PrismCode>;

const jsSnippet = `function greet(name) {
  return \`Hello, \${name}!\`;
}
console.log(greet('World'));`;

const tsSnippet = `interface User {
  id: number;
  name: string;
  email: string;
}

const getUser = async (id: number): Promise<User> => {
  const res = await fetch(\`/api/users/\${id}\`);
  return res.json();
};`;

const scssSnippet = `.button {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  background-color: var(--bs-primary);
  color: #fff;
  border-radius: 0.375rem;

  &:hover {
    opacity: 0.9;
  }
}`;

const jsxSnippet = `const Card = ({ title, children }) => (
  <div className="card">
    <div className="card-header">{title}</div>
    <div className="card-body">{children}</div>
  </div>
);`;

export const Default: Story = {
	render: () => <PrismCode code={jsSnippet} language='javascript' />,
};

export const TypeScript: Story = {
	render: () => <PrismCode code={tsSnippet} language='typescript' />,
};

export const SCSS: Story = {
	render: () => <PrismCode code={scssSnippet} language='scss' />,
};

export const JSX: Story = {
	render: () => <PrismCode code={jsxSnippet} language='jsx' />,
};

export const WithLineNumbers: Story = {
	render: () => <PrismCode code={tsSnippet} language='typescript' plugins='line-numbers' />,
};

export const RoundedVariants: Story = {
	render: () => (
		<Stack gap='1rem'>
			<PrismCode code={jsSnippet} language='javascript' rounded='default' />
			<PrismCode code={jsSnippet} language='javascript' rounded='pill' />
			<PrismCode code={jsSnippet} language='javascript' rounded={0} />
		</Stack>
	),
};
