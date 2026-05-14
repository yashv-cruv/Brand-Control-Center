import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Collapse from '@components/bootstrap/Collapse';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Collapse> = {
	title: 'UI/Bootstrap/Collapse',
	component: Collapse,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Collapse>;

const CollapseDemo = () => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<div>
			<Button color='primary' onClick={() => setIsOpen(!isOpen)}>
				Toggle Collapse
			</Button>
			<Collapse isOpen={isOpen}>
				<div className='p-3 mt-2 border rounded' style={{ background: 'var(--bs-light)' }}>
					This content is collapsible. Click the button to show or hide it.
				</div>
			</Collapse>
		</div>
	);
};

const CollapseOpenDemo = () => {
	const [isOpen, setIsOpen] = useState(true);
	return (
		<div>
			<Button color='secondary' onClick={() => setIsOpen(!isOpen)}>
				{isOpen ? 'Hide' : 'Show'} Content
			</Button>
			<Collapse isOpen={isOpen}>
				<div className='p-3 mt-2 border rounded'>Starts expanded. Click to collapse.</div>
			</Collapse>
		</div>
	);
};

export const Default: Story = {
	render: () => <CollapseDemo />,
};

export const OpenByDefault: Story = {
	render: () => <CollapseOpenDemo />,
};
