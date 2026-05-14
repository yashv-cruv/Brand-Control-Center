import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Toasts, { Toast, ToastContainer } from '@components/bootstrap/Toasts';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Toasts> = {
	title: 'UI/Bootstrap/Toasts',
	component: Toasts,
};

export default meta;
type Story = StoryObj<typeof Toasts>;

export const Default: Story = {
	render: () => (
		<Toast onDismiss={() => {}}>
			<Toasts title='Notification' icon='Notifications' iconColor='primary' time='just now'>
				Your action was completed successfully.
			</Toasts>
		</Toast>
	),
};

const DismissDemo = () => {
	const [visible, setVisible] = useState(true);
	return (
		<div>
			{!visible && (
				<Button color='primary' onClick={() => setVisible(true)}>
					Show Toast
				</Button>
			)}
			{visible && (
				<Toast onDismiss={() => setVisible(false)}>
					<Toasts title='Success' icon='CheckCircle' iconColor='success' time='2 min ago'>
						File uploaded successfully.
					</Toasts>
				</Toast>
			)}
		</div>
	);
};

export const WithDismiss: Story = {
	render: () => <DismissDemo />,
};

export const Stacked: Story = {
	render: () => (
		<ToastContainer>
			<Toast onDismiss={() => {}}>
				<Toasts title='Info' icon='Info' iconColor='info' time='just now'>
					New update available.
				</Toasts>
			</Toast>
			<Toast onDismiss={() => {}}>
				<Toasts title='Warning' icon='Warning' iconColor='warning' time='1 min ago'>
					Storage is almost full.
				</Toasts>
			</Toast>
			<Toast onDismiss={() => {}}>
				<Toasts title='Error' icon='Error' iconColor='danger' time='5 min ago'>
					Failed to sync data.
				</Toasts>
			</Toast>
		</ToastContainer>
	),
};
