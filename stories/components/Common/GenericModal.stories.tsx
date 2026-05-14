import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import GenericModal from '@components/GenericModal';
import Button from '@components/bootstrap/Button';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof GenericModal> = {
	title: 'Components/Common/GenericModal',
	component: GenericModal,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof GenericModal>;

const deleteConfig = {
	id: 'delete-modal',
	title: 'Delete Item',
	message: 'Are you sure you want to delete this item? This action cannot be undone.',
	buttons: [
		{ name: 'Cancel', action: 'close', color: 'light', isLight: true },
		{ name: 'Delete', action: 'proceed', color: 'danger' },
	],
};

const confirmConfig = {
	id: 'confirm-modal',
	title: 'Confirm Action',
	message: 'Do you want to proceed with this action?',
	buttons: [
		{ name: 'Cancel', action: 'close', isLink: true },
		{ name: 'Confirm', action: 'proceed', color: 'primary' },
	],
};

export const Default: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='danger' onClick={() => setIsOpen(true)}>
					Open Delete Modal
				</Button>
				<GenericModal
					isOpen={isOpen}
					config={deleteConfig}
					items={{ name: 'My Campaign', id: 'item-123' }}
					onClose={() => setIsOpen(false)}
					onProceed={(id) => {
						console.log('Proceeding with:', id);
						setIsOpen(false);
					}}
				/>
			</Frame>
		);
	},
};

export const ConfirmAction: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='primary' onClick={() => setIsOpen(true)}>
					Open Confirm Modal
				</Button>
				<GenericModal
					isOpen={isOpen}
					config={confirmConfig}
					onClose={() => setIsOpen(false)}
					onProceed={() => setIsOpen(false)}
				/>
			</Frame>
		);
	},
};

export const Loading: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='danger' onClick={() => setIsOpen(true)}>
					Open Loading Modal
				</Button>
				<GenericModal
					isOpen={isOpen}
					config={deleteConfig}
					items={{ name: 'Campaign', id: 'item-123' }}
					isLoading
					onClose={() => setIsOpen(false)}
					onProceed={() => {}}
				/>
			</Frame>
		);
	},
};

export const WithApiCall: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		const [status, setStatus] = useState('');

		const apiConfig = {
			id: 'api-modal',
			title: 'Publish Community',
			message: 'This will publish the community and make it visible to all users.',
			buttons: [
				{ name: 'Cancel', action: 'close', isLink: true },
				{ name: 'Publish', action: 'apiCall', color: 'success', icon: 'Publish' },
			],
		};

		return (
			<Stack gap='0.5rem'>
				<Button color='success' onClick={() => setIsOpen(true)}>
					Publish
				</Button>
				{status && <small style={{ color: 'var(--bs-success)' }}>{status}</small>}
				<GenericModal
					isOpen={isOpen}
					config={apiConfig}
					items={{ id: 'community-456' }}
					onClose={() => setIsOpen(false)}
					onApiCall={(id) => {
						setStatus(`Published community ${id}`);
						setIsOpen(false);
					}}
				/>
			</Stack>
		);
	},
};

export const SmallSize: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='secondary' onClick={() => setIsOpen(true)}>
					Small Modal
				</Button>
				<GenericModal
					isOpen={isOpen}
					size='sm'
					config={confirmConfig}
					onClose={() => setIsOpen(false)}
					onProceed={() => setIsOpen(false)}
				/>
			</Frame>
		);
	},
};
