import type { Meta, StoryObj } from '@storybook/react';
import UserInvitation from '@components/UserInvitation';

const meta: Meta<typeof UserInvitation> = {
	title: 'Components/Feature/UserInvitation',
	component: UserInvitation,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof UserInvitation>;

const successApi = () =>
	new Promise<any>((res) =>
		setTimeout(() => res({ code: 200, message: 'Invitation sent!' }), 800),
	);

export const Default: Story = {
	render: () => (
		<div style={{ width: 520, minHeight: 320 }}>
			<UserInvitation
				modalType='community'
				apiCallFunction={successApi}
				workflowName='added-as-community-member'
				submitBtnText='Invite'
			/>
		</div>
	),
};

export const MemberInvitation: Story = {
	render: () => (
		<div style={{ width: 520, minHeight: 320 }}>
			<UserInvitation
				modalType='member'
				apiCallFunction={successApi}
				workflowName='added-as-creator'
				submitBtnText='Add Creator'
			/>
		</div>
	),
};

export const LoopCollaborator: Story = {
	render: () => (
		<div style={{ width: 520, minHeight: 320 }}>
			<UserInvitation
				modalType='loop'
				apiCallFunction={successApi}
				workflowName='added-as-group-member'
				submitBtnText='Add Collaborator'
				selectedLoops={[{ loop_id: 'l1', name: 'My Loop' }]}
				listOfLoops={['l1']}
			/>
		</div>
	),
};
