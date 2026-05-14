import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ContinueWithGoogle from '@common/partial/Google/ContinueWithGoogle';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof ContinueWithGoogle> = {
	title: 'Components/Common/Auth/ContinueWithGoogle',
	component: ContinueWithGoogle,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
};

export default meta;
type Story = StoryObj<typeof ContinueWithGoogle>;

// ── Stories ───────────────────────────────────────────────────────────────────

/** Idle state — button ready to trigger Google SSO. */
export const Default: Story = {
	render: () => (
		<Frame>
			<ContinueWithGoogle isLoading={false} isSsoLoading={false} setIsSsoLoading={() => {}} />
		</Frame>
	),
};

/** SSO redirect in progress — spinner visible, button disabled. */
export const SsoLoading: Story = {
	render: () => (
		<Frame>
			<ContinueWithGoogle isLoading={false} isSsoLoading setIsSsoLoading={() => {}} />
		</Frame>
	),
};

/** Email login in progress — button disabled without spinner (sibling form is loading). */
export const EmailLoading: Story = {
	render: () => (
		<Frame>
			<ContinueWithGoogle isLoading isSsoLoading={false} setIsSsoLoading={() => {}} />
		</Frame>
	),
};

/** Both loading flags active simultaneously. */
export const BothLoading: Story = {
	render: () => (
		<Frame>
			<ContinueWithGoogle isLoading isSsoLoading setIsSsoLoading={() => {}} />
		</Frame>
	),
};

/** All visual states stacked for quick comparison. */
export const AllStates: Story = {
	render: () => (
		<Stack>
			<ContinueWithGoogle isLoading={false} isSsoLoading={false} setIsSsoLoading={() => {}} />
			<ContinueWithGoogle isLoading={false} isSsoLoading setIsSsoLoading={() => {}} />
			<ContinueWithGoogle isLoading isSsoLoading={false} setIsSsoLoading={() => {}} />
		</Stack>
	),
};

/**
 * Interactive — click the button to see the SSO loading state.
 * The API call will fail in Storybook (no backend), but the component
 * resets isSsoLoading on error, so the button recovers automatically.
 */
export const Interactive: Story = {
	render: () => {
		const [isSsoLoading, setIsSsoLoading] = useState(false);
		return (
			<Frame>
				<ContinueWithGoogle
					isLoading={false}
					isSsoLoading={isSsoLoading}
					setIsSsoLoading={setIsSsoLoading}
				/>
			</Frame>
		);
	},
};
