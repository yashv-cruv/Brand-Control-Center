import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import EmailTag from '@components/post-onboard/EmailTag';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof EmailTag> = {
	title: 'Components/Common/EmailTag',
	component: EmailTag,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof EmailTag>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame width={480}>
				<EmailTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithPreloadedChips: Story = {
	render: () => {
		const initial = [
			{ value: 'alice@example.com', label: 'alice@example.com' },
			{ value: 'bob@example.com', label: 'bob@example.com' },
		];
		const [chips, setChips] = useState<any[]>(initial);
		return (
			<Frame width={480}>
				<EmailTag chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const Interactive: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		const [error, setError] = useState<string | null>(null);
		return (
			<Stack width={480}>
				<EmailTag
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					onError={setError}
				/>
				{error && (
					<p style={{ fontSize: 13, color: '#dc3545', margin: 0 }}>Error: {error}</p>
				)}
				<p style={{ fontSize: 13, margin: 0 }}>
					Added emails:{' '}
					{chips.length === 0 ? 'none' : chips.map((c) => c.label).join(', ')}
				</p>
			</Stack>
		);
	},
};

export const Disabled: Story = {
	render: () => {
		const chips = [{ value: 'readonly@example.com', label: 'readonly@example.com' }];
		return (
			<Frame width={480}>
				<EmailTag chips={chips} required={() => {}} disabled />
			</Frame>
		);
	},
};

export const ApiError: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame width={480}>
				<EmailTag
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					apiError='is not allowed to join this workspace'
				/>
			</Frame>
		);
	},
};

export const EmailAlreadyExists: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame width={480}>
				<EmailTag chips={chips} onChipAdd={setChips} required={() => {}} isExists />
			</Frame>
		);
	},
};

export const PreventAction: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([
			{ value: 'locked@example.com', label: 'locked@example.com' },
		]);
		return (
			<Frame width={480}>
				<EmailTag
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					shouldPreventAction
				/>
			</Frame>
		);
	},
};
