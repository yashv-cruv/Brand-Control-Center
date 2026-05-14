'use client';

import React from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import { UserActivity } from './UserActivity';

interface UserActivityDrawerProps {
	open: boolean;
	setOpen: (open: boolean) => void;
}

export const UserActivityDrawer: React.FC<UserActivityDrawerProps> = ({ open, setOpen }) => {
	const handleClose = () => {
		setOpen(false);
	};

	return (
		<OffCanvas setOpen={handleClose} isOpen={open}>
			<OffCanvasHeader setOpen={handleClose}>
				<OffCanvasTitle id='userActivity' className='fw-semibold text-gray-900'>
					User Activity
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<UserActivity />
			</OffCanvasBody>
		</OffCanvas>
	);
};
