import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import AdPlacementConflictModal, {
	ConflictType,
} from '@common/partial/Settings/AdConfiguration/AdPlacementConflictModal';
import { Stack } from '../../../_utils';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof AdPlacementConflictModal> = {
	title: 'Components/Feature/Settings/AdPlacementConflictModal',
	component: AdPlacementConflictModal,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof AdPlacementConflictModal>;

const Demo = ({ conflictType }: { conflictType: ConflictType }) => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<>
			<Button color='primary' onClick={() => setIsOpen(true)}>
				Open — {conflictType}
			</Button>
			<AdPlacementConflictModal
				isOpen={isOpen}
				conflictType={conflictType}
				onClose={() => setIsOpen(false)}
				onConfirm={() => setIsOpen(false)}
			/>
		</>
	);
};

export const Placements: Story = {
	render: () => <Demo conflictType='placements' />,
};

export const Embeds: Story = {
	render: () => <Demo conflictType='embeds' />,
};

export const Both: Story = {
	render: () => <Demo conflictType='both' />,
};

export const AllVariants: Story = {
	render: () => (
		<Stack gap='0.75rem'>
			<Demo conflictType='placements' />
			<Demo conflictType='embeds' />
			<Demo conflictType='both' />
		</Stack>
	),
};
