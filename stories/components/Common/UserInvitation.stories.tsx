import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import UserInvitation from '@components/UserInvitation';
import { Frame } from '../../_utils';

const meta: Meta<typeof UserInvitation> = {
	title: 'Components/Common/UserInvitation',
	component: UserInvitation,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof UserInvitation>;

// ── Mock API helpers ──────────────────────────────────────────────────────────

const successApi = () =>
	new Promise<any>((res) =>
		setTimeout(() => res({ code: 200, message: 'Invitation sent successfully!' }), 800),
	);

const errorApi = () =>
	new Promise<any>((_, rej) =>
		setTimeout(
			() =>
				rej({ response: { data: { message: 'Something went wrong. Please try again.' } } }),
			800,
		),
	);

// ── Demo wrapper ──────────────────────────────────────────────────────────────

const Demo = ({
	apiCallFunction = successApi,
	...props
}: Partial<React.ComponentProps<typeof UserInvitation>>) => (
	<Frame width={560}>
		<UserInvitation
			apiCallFunction={apiCallFunction}
			workflowName='added-as-community-member'
			{...props}
		/>
	</Frame>
);

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo modalType='community' />,
};

export const MemberType: Story = {
	render: () => <Demo modalType='member' />,
};

export const LoopType: Story = {
	render: () => <Demo modalType='loop' />,
};

export const CommunityMembers: Story = {
	render: () => <Demo modalType='community_members' />,
};

export const GroupLoop: Story = {
	render: () => <Demo modalType='group_loop' />,
};

export const WithReactNodes: Story = {
	render: () => (
		<Demo
			modalType='community'
			reactNodes={{
				headerChildren: (
					<div className='mb-3 p-3 bg-light rounded'>
						<strong>Invite to: My Community</strong>
						<p className='mb-0 text-muted small'>3 members currently</p>
					</div>
				),
				cancelChildren: (
					<button
						type='button'
						className='btn btn-outline-secondary mt-2'
						onClick={() => alert('Cancelled')}>
						Cancel
					</button>
				),
			}}
		/>
	),
};

export const CustomSubmitText: Story = {
	render: () => <Demo modalType='community' submitBtnText='Send Invitations' />,
};

export const ApiError: Story = {
	render: () => <Demo modalType='community' apiCallFunction={errorApi} />,
};

export const WithSuccessCallback: Story = {
	render: () => {
		const [successCount, setSuccessCount] = useState(0);
		return (
			<Frame width={560}>
				<UserInvitation
					apiCallFunction={successApi}
					workflowName='added-as-community-member'
					modalType='community'
					onSuccess={() => setSuccessCount((c) => c + 1)}
				/>
				{successCount > 0 && (
					<p className='mt-3 text-success small'>
						onSuccess fired {successCount} time{successCount > 1 ? 's' : ''}
					</p>
				)}
			</Frame>
		);
	},
};
