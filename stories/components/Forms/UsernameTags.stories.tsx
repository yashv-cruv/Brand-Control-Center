import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import UsernameTags from '@components/post-onboard/UsernameTags';
import { Frame } from '../../_utils';

// Note: live search (>= 3 chars) calls getUsernameSuggestionAPI — won't resolve in Storybook.
// Pre-filled chip stories demonstrate the rendered state without network.

const meta: Meta<typeof UsernameTags> = {
	title: 'Components/Forms/UsernameTags',
	component: UsernameTags,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof UsernameTags>;

export const Default: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<UsernameTags chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithExistingChips: Story = {
	render: () => {
		const initial = [
			{ value: 'johndoe', label: 'johndoe' },
			{ value: 'janedoe', label: 'janedoe' },
		];
		const [chips, setChips] = useState<any[]>(initial);
		return (
			<Frame>
				<UsernameTags chips={chips} onChipAdd={setChips} required={() => {}} />
			</Frame>
		);
	},
};

export const WithMetadata: Story = {
	render: () => {
		const [chips, setChips] = useState<any[]>([]);
		return (
			<Frame>
				<UsernameTags
					chips={chips}
					onChipAdd={setChips}
					required={() => {}}
					metadata={{ community_id: 'demo-community' }}
				/>
			</Frame>
		);
	},
};
