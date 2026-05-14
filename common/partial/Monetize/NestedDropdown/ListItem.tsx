import React from 'react';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { useStyles } from './helpers';
import { ListItemProps } from './types';

const ListItem = (props: ListItemProps) => {
	const classes = useStyles();

	const {
		id,
		avatarImage,
		title,
		checked,
		onChange,
		handleOpenChild,
		hasNestedDropdown,
		isLoading,
	} = props;

	return (
		<div
			id={id}
			className={`w-100 d-flex align-items-center justify-content-between border-radius-8 ${classes.listItem}`}
			style={{ padding: '4px 8px', marginTop: '4px' }}>
			<div className='d-flex align-items-center gap-2'>
				<input
					id={id}
					type='checkbox'
					className='flex-shrink-0'
					checked={checked}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						onChange(e.target.checked);
					}}
				/>
				<label htmlFor={id} className='d-flex align-items-center gap-2'>
					{avatarImage && (
						<Avatar
							src={avatarImage.url}
							size={24}
							onError={(e) => onImageError(e, 'community')}
						/>
					)}
					<span className='text-overflow-clamp-1 text-start fs-12px'>{title}</span>
				</label>
			</div>
			{hasNestedDropdown &&
				(isLoading ? (
					<Spinner isSmall color='primary' className='flex-shrink-0' />
				) : (
					<Icon
						icon='KeyboardArrowRight'
						className='fs-20px text-gray-600 flex-shrink-0 '
						onClick={handleOpenChild}
					/>
				))}
		</div>
	);
};

export default ListItem;
