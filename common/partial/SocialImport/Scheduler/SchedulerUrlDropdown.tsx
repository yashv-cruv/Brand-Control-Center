import React, { FC } from 'react';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';

type Props = {
	setUrlType: (val: 'rss' | 'xml' | 'json') => void;
	disabled?: boolean;
};

const SchedulerUrlDropdown: FC<Props> = ({ setUrlType, disabled }) => {
	return (
		<Dropdown direction='down'>
			<DropdownToggle hasIcon={false}>
				<Button
					color='primary'
					icon='Add'
					isDisable={disabled || !hasPermission('import', ['create', 'edit'], true)}
					isOutline>
					Add URL
				</Button>
			</DropdownToggle>

			<DropdownMenu isAlignmentEnd>
				<DropdownItem onClick={() => setUrlType('rss')}>Add RSS/MRSS</DropdownItem>

				<DropdownItem onClick={() => setUrlType('xml')}>Add XML</DropdownItem>

				<DropdownItem onClick={() => setUrlType('json')}>Add JSON</DropdownItem>
			</DropdownMenu>
		</Dropdown>
	);
};

export default SchedulerUrlDropdown;
