import React, { FC } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import UserInvitation from '@components/UserInvitation';
import Button from '@components/bootstrap/Button';
import { bccCbInviteAPI } from '@lib/api/onbordingstep';

interface AddCommunityBuildersModalProps {
	isOpenAddCB: boolean;
	setIsOpenAddCB(val: boolean): void;
	resetPage?: () => void;
}

const AddCommunityBuildersModal: FC<AddCommunityBuildersModalProps> = ({
	isOpenAddCB,
	setIsOpenAddCB,
	resetPage,
}) => {
	const reactNodes = {
		headerChildren: (
			<OffCanvasHeader className='p-0 pb-4' setOpen={setIsOpenAddCB}>
				<OffCanvasTitle id='upcomingEdit'>Add Creator</OffCanvasTitle>
			</OffCanvasHeader>
		),
		cancelChildren: (
			<Button
				type='button'
				color='primary'
				isLink
				className='mx-2'
				onClick={() => setIsOpenAddCB(false)}>
				Cancel
			</Button>
		),
	};

	return (
		<OffCanvas
			setOpen={setIsOpenAddCB}
			isOpen={isOpenAddCB}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasBody className='h-100'>
				<UserInvitation
					workflowName='added-as-creator'
					modalType='member'
					reactNodes={reactNodes}
					apiCallFunction={bccCbInviteAPI}
					fileUploadConfig={{
						maxFileSize: 50,
						uploadPath: 'uploads/brands/cb_invitation/',
						types: ['csv'],
					}}
					resetPage={() => {
						if (resetPage) resetPage();
					}}
					onSuccess={() => {
						setIsOpenAddCB(false);
					}}
					payloadConfig={{ nickname: { is_cb_invite: true } }}
				/>
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default AddCommunityBuildersModal;
