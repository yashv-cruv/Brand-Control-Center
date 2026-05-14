import React from 'react';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { useStyles } from './helpers';
import { DropdownProps } from './types';

const Dropdown = (props: DropdownProps) => {
	const classes = useStyles();
	const { title, selectedItems, onClick } = props;

	const MAX_VISIBLE = 2;
	const visibleSelectedItems = selectedItems.slice(0, MAX_VISIBLE);
	const remainingCount = selectedItems.length - MAX_VISIBLE;

	return (
		<Button className={`input-group p-0 ${classes.dropdownBtn}`} onClick={onClick}>
			<div className='input-group d-flex'>
				<span className='input-group-text gap-1 fw-medium text-gray-600'>{title}</span>
				<div className='form-control text-start fw-medium' style={{ minWidth: '180px' }}>
					<div className='d-flex align-items-center justify-content-between gap-2'>
						<div className='d-flex align-items-center gap-2 flex-grow-1'>
							{visibleSelectedItems.map((item, index) => (
								<div
									key={`${item.name + index}`}
									className='d-flex align-items-center text-nowrap'>
									{Object.keys(item).includes('profile_image') && (
										<Avatar
											src={item.avatarImage || ''}
											size={20}
											className='me-2'
										/>
									)}
									<span className='text-truncate'>{item.name}</span>
								</div>
							))}
						</div>
						{remainingCount > 0 && <span>+{remainingCount}</span>}
						<Icon
							icon='KeyboardArrowDown'
							className='text-gray-600 flex-shrink-1 w-20px h-20px'
							size='lg'
						/>
					</div>
				</div>
			</div>
		</Button>
	);
};

export default Dropdown;
