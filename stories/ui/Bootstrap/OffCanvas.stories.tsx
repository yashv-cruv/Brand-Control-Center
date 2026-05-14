import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import OffCanvas, {
	OffCanvasHeader,
	OffCanvasTitle,
	OffCanvasBody,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof OffCanvas> = {
	title: 'UI/Bootstrap/OffCanvas',
	component: OffCanvas,
	parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof OffCanvas>;

type Placement = 'start' | 'end' | 'top' | 'bottom';

interface DemoProps {
	placement: Placement;
	buttonLabel: string;
	buttonColor: React.ComponentProps<typeof Button>['color'];
	title: string;
	body: ReactNode;
	titleId: string;
	customWidth?: string;
}

const OffCanvasDemo = ({
	placement,
	buttonLabel,
	buttonColor,
	title,
	body,
	titleId,
	customWidth,
}: DemoProps) => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<div style={{ padding: '2rem' }}>
			<Button color={buttonColor} onClick={() => setIsOpen(true)}>
				{buttonLabel}
			</Button>
			<OffCanvas
				isOpen={isOpen}
				setOpen={setIsOpen}
				placement={placement}
				titleId={titleId}
				customWidth={customWidth}>
				<OffCanvasHeader setOpen={setIsOpen}>
					<OffCanvasTitle id={titleId}>{title}</OffCanvasTitle>
				</OffCanvasHeader>
				<OffCanvasBody>{body}</OffCanvasBody>
			</OffCanvas>
		</div>
	);
};

export const End: Story = {
	render: () => (
		<OffCanvasDemo
			placement='end'
			buttonLabel='Open (End)'
			buttonColor='primary'
			title='Side Panel'
			titleId='oc-end'
			body={
				<>
					<p>This panel slides in from the right.</p>
					<p>Use it for filters, details, or secondary navigation.</p>
				</>
			}
		/>
	),
};

export const Start: Story = {
	render: () => (
		<OffCanvasDemo
			placement='start'
			buttonLabel='Open (Start)'
			buttonColor='secondary'
			title='Left Panel'
			titleId='oc-start'
			body={<p>This panel slides in from the left.</p>}
		/>
	),
};

export const Top: Story = {
	render: () => (
		<OffCanvasDemo
			placement='top'
			buttonLabel='Open (Top)'
			buttonColor='info'
			title='Top Panel'
			titleId='oc-top'
			body={<p>This panel slides in from the top. Width capped at 50vw by component.</p>}
		/>
	),
};
