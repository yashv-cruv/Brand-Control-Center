import React, { FC } from 'react';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { hasPermission } from '@common/function/permissionUtils';

interface SchedulerStatusToggleProps {
	index: number;
	name: string;
	checked: boolean;
	setFieldValue: (field: string, value: any) => void;
	disabled?: boolean; // optional override
}

const SchedulerStatusToggle: FC<SchedulerStatusToggleProps> = ({
	index,
	name,
	checked,
	setFieldValue,
	disabled,
}) => {
	const isDisabled = disabled ?? !hasPermission('import', ['create', 'edit'], true);

	return (
		<ChecksGroup className='d-flex align-items-center gap-2'>
			<Checks
				id={`scheduler-${index}-status`}
				name={`schedulers.${index}.status`}
				type='switch'
				checked={checked}
				onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
					setFieldValue(`schedulers.${index}.status`, e.target.checked);
				}}
				disabled={isDisabled}
				className='w-40px h-24px cursor-pointer'
			/>
			<span className='text-gray-900 fw-semibold fs-14px'>{name}</span>
		</ChecksGroup>
	);
};

export default SchedulerStatusToggle;
