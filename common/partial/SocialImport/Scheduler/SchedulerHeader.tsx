import React, { FC } from 'react';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';

interface Props {
	isAllChecked?: boolean;
	schedulersLength: number;
	onAddScheduler: () => void;
}

const SchedulerHeader: FC<Props> = ({ isAllChecked, schedulersLength, onAddScheduler }) => {
	const isDisabled =
		schedulersLength === 1 ||
		!hasPermission('import', ['create', 'edit'], true) ||
		isAllChecked;

	return (
		<div className='d-flex justify-content-between mb-3'>
			<p className='text-gray-900 fs-16px fw-semibold'>Manage Schedulers</p>

			<Tooltips
				className={isAllChecked ? 'd-block me-3' : 'd-none'}
				placement='left'
				title='All handles are in use, add new handles or delete schedulers to add new'>
				<div>
					<Button
						isLight
						icon='Add'
						color='primary'
						isDisable={isDisabled}
						onClick={onAddScheduler}>
						Add Scheduler
					</Button>
				</div>
			</Tooltips>
		</div>
	);
};

export default SchedulerHeader;
