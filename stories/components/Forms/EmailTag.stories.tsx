import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import EmailTag from '@components/post-onboard/EmailTag';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof EmailTag> = {
	title: 'Components/Forms/EmailTag',
	component: EmailTag,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof EmailTag>;

export const Default: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<EmailTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithExistingChips: Story = {
	render: () => {
		const initial = [
			{ value: 'alice@example.com', label: 'alice@example.com' },
			{ value: 'bob@example.com', label: 'bob@example.com' },
		];
		const [chips, setChips] = useState<any[]>(initial);
		return (
			<Frame>
				<EmailTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => {
		const initial = [{ value: 'readonly@example.com', label: 'readonly@example.com' }];
		const [chips] = useState<any[]>(initial);
		return (
			<Frame>
				<EmailTag chips={chips} onChipAdd={() => {}} required={() => {}} disabled />
			</Frame>
		);
	},
};

export const WithApiError: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<EmailTag
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					apiError='is already registered'
				/>
			</Frame>
		);
	},
};

export const WithErrorCallback: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		const [errorMsg, setErrorMsg] = useState<string | null>(null);
		return (
			<Stack gap='0.5rem'>
				<EmailTag
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					onError={setErrorMsg}
				/>
				{errorMsg && <small style={{ color: 'var(--bs-danger)' }}>Error: {errorMsg}</small>}
			</Stack>
		);
	},
};
