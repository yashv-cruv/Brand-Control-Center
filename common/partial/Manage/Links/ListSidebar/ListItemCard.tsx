'use client';

import React, { memo, useMemo } from 'react';
import Card, { CardBody, type ICardProps } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import { TListVariant } from '../types';
import { ListIcon } from './ListIcon';

type ActionButtonProps = {
	onEdit?: () => void;
	isDisabled?: boolean;
	// onDelete?: () => void;
};

const ActionButton = memo(({ onEdit, isDisabled = false }: ActionButtonProps) => {
	return (
		<Dropdown direction='down'>
			<DropdownToggle hasIcon={false}>
				<Button className='ad-card-action'>
					<Icon icon='MoreHoriz' className='ad-card-menu fs-4 border-0' />
				</Button>
			</DropdownToggle>
			<DropdownMenu isAlignmentEnd>
				<DropdownItem>
					<Button
						icon='Edit'
						isLight
						className='px-3 py-0'
						onClick={onEdit}
						isDisable={isDisabled}>
						Edit List
					</Button>
				</DropdownItem>
				{/* <DropdownItem>
					<Button icon='Delete' isLight className='px-3 py-0' onClick={onDelete}>
						Delete List
					</Button>
				</DropdownItem> */}
			</DropdownMenu>
		</Dropdown>
	);
});

ActionButton.displayName = 'ListItemOptions';

type TListItemCardProps = {
	item: { id: string; title: string };
	isActive: boolean;
	variant: TListVariant;
	menuAction: (id: 'edit' | 'delete') => void;
	canEdit?: boolean;
} & Omit<ICardProps, 'children'>;

const ListItemCardComponent = ({
	item,
	isActive,
	variant,
	className = '',
	shadow = 'none',
	menuAction,
	canEdit = false,
	...props
}: TListItemCardProps) => {
	const cardClass = useMemo(
		() =>
			`border-radius-10 border ${
				isActive ? 'border-blue-900' : 'border-gray-300'
			} ${className}`.trim(),
		[isActive, className],
	);

	return (
		<Card className={cardClass} shadow={shadow} {...props}>
			<CardBody className='d-flex align-items-center gap-2 p-3'>
				<div className='d-flex align-items-center gap-2 flex-grow-1'>
					<ListIcon variant={variant} />
					<p className='fw-semibold m-0 wb-break-all text-overflow-clamp-1'>
						{item.title}
					</p>
				</div>

				{variant === 'custom' && (
					<ActionButton
						onEdit={() => menuAction('edit')}
						isDisabled={!canEdit}
						// onDelete={() => menuAction('delete')}
					/>
				)}
			</CardBody>
		</Card>
	);
};

export const ListItemCard = memo(ListItemCardComponent);

ListItemCard.displayName = 'ListItemCard';
