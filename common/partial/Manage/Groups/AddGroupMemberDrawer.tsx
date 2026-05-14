import React, { FC } from 'react';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import UserInvitation from '@components/UserInvitation';
import { bccCbCollaboratorInviteAPI } from '@lib/api/onbordingstep';

interface IAddGroupMemberProps {
	groupId: string;
	isCanvasOpen: boolean;
	setIsCanvasOpen(isOpen: boolean): void;
	resetPage(type: number): void;
	metadata: {
		groupCommunityName: string;
		groupName: string;
	};
}

const AddGroupMemberDrawer: FC<IAddGroupMemberProps> = ({
	groupId,
	isCanvasOpen,
	setIsCanvasOpen,
	resetPage,
	metadata,
}) => {
	const onClose = () => {
		setIsCanvasOpen(false);
	};

	return (
		<OffCanvas
			setOpen={setIsCanvasOpen}
			isOpen={isCanvasOpen}
			titleId='add-collaborators-canvas'
			placement='end'
			tag='div'>
			<OffCanvasHeader setOpen={onClose}>
				<OffCanvasTitle id='add-collaborators-canvas' className='fs-4 fw-semibold'>
					Add Members
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<UserInvitation
					workflowName='added-as-group-member'
					modalType='group_loop'
					reactNodes={{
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
					}}
					submitBtnText='Add Members'
					apiCallFunction={bccCbCollaboratorInviteAPI}
					listOfLoops={groupId ? [groupId] : []}
					fileUploadConfig={{
						maxFileSize: 50,
						uploadPath: 'uploads/brands/loop_collaborators_invitation/',
						types: ['csv'],
					}}
					resetPage={(type) => {
						resetPage(type);
					}}
					onSuccess={() => {
						setIsCanvasOpen(false);
					}}
					payloadConfig={{ nickname: { is_loop_invite: true, chat_id: groupId } }}
					brandMetaData={metadata}
				/>
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default AddGroupMemberDrawer;
