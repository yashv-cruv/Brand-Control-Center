import React, { FC } from 'react';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import { bccCbMemberInviteAPI } from '@lib/api/onbordingstep';
import UserInvitation from '@components/UserInvitation';

interface IAddMembersProps {
	isCanvasOpen: boolean;
	setIsCanvasOpen(isOpen: boolean): void;
	communityId?: string;
	resetPage(): void;
}

const AddMembersOffCanvas: FC<IAddMembersProps> = ({
	isCanvasOpen,
	setIsCanvasOpen,
	communityId,
	resetPage,
}) => {
	const reactNodes = {
		cancelChildren: (
			<Button
				type='button'
				color='primary'
				isLink
				className='mx-2'
				onClick={() => setIsCanvasOpen(false)}>
				Cancel
			</Button>
		),
	};

	return (
		<OffCanvas
			setOpen={setIsCanvasOpen}
			isOpen={isCanvasOpen}
			titleId='add-members-canvas'
			placement='end'
			isBodyScroll>
			<OffCanvasHeader setOpen={setIsCanvasOpen}>
				<OffCanvasTitle id='add-members-canvas' className='fw-semibold text-gray-900'>
					Add Members
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='h-100'>
				<UserInvitation
					workflowName='added-as-community-member'
					modalType='community'
					reactNodes={reactNodes}
					apiCallFunction={bccCbMemberInviteAPI}
					listOfCommunityIds={[communityId]}
					fileUploadConfig={{
						maxFileSize: 50,
						uploadPath: 'uploads/brands/community_members_invitation/',
						types: ['csv'],
					}}
					submitBtnText='Add Members'
					resetPage={() => {
						if (resetPage) resetPage();
					}}
					onSuccess={() => {
						setIsCanvasOpen(false);
					}}
					payloadConfig={{
						nickname: { is_community_invite: true, community_id: communityId },
					}}
				/>
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default AddMembersOffCanvas;
