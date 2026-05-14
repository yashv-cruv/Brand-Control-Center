'use client';

import React from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import { COLORS } from '@styles/colors';
import { hasPermission } from '@common/function/permissionUtils';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { IPresetListItem } from './types';
import { PLATFORMS } from '../PlatformTabs';
import { dashboardPagesMenu } from '../../../../../menu';

const DefaultPresetBadge: React.FC = () => (
	<span className='bg-gray-100 border-radius-8 text-gray-600 fw-medium px-2 py-1 fs-12px flex-shrink-0'>
		<Icon icon='LockOutline' size='md' />
		Default
	</span>
);

const useStyles = createUseStyles({
	listItem: {
		border: `1px solid ${COLORS.gray300}`,
		transition: 'border-color 0.3s ease',
		cursor: 'pointer',
		'&:hover': {
			// border: `1px solid ${COLORS.gray500}`,
			boxShadow: `0 2px 8px ${COLORS.gray500}33`, // 33 for 20% opacity
		},
	},
	platformIcon: {
		width: 32,
		height: 32,
		borderRadius: 6,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		cursor: 'default',
	},
	platformIconActive: {
		backgroundColor: COLORS.blue200,
	},
	platformIconInactive: {
		backgroundColor: COLORS.gray200,
		opacity: 0.35,
	},
});

const PresetListItem: React.FC<IPresetListItem> = ({
	id,
	name,
	description,
	isDefault,
	platforms,
	onDelete,
	onDuplicate,
}) => {
	const classes = useStyles();
	const router = useBrandRouter();

	const handleCardClick = () => {
		router.push(`/${dashboardPagesMenu.settings.subMenu.configuration.path}/${id}`);
	};

	const stopClickPropagation = (e: React.MouseEvent) => {
		e.stopPropagation();
	};

	return (
		<div
			onClick={handleCardClick}
			className={classNames(
				'd-flex justify-content-between mb-3 p-3 rounded-1',
				classes.listItem,
			)}>
			<div className='d-flex flex-column flex-grow-1 align-items-start gap-3 pe-3'>
				<div className='d-flex align-items-center gap-2'>
					<p className='fs-16px fw-semibold text-gray-900 m-0 text-overflow-clamp-1 wb-break-all'>
						{name}
					</p>
					{isDefault && <DefaultPresetBadge />}
				</div>
				<p className='fs-12px text-gray-700 m-0 wb-break-all'>{description}</p>
			</div>

			<div className='border-start px-4' style={{ minWidth: '200px' }}>
				{/* <p className='fs-12px fw-semibold text-gray-600 mb-3 text-uppercase'>Platforms</p> */}
				<div className='d-flex gap-2'>
					{PLATFORMS.map(({ id: platformId, label, renderIcon }) => {
						const isActive = platforms.includes(platformId);
						return (
							<Tooltips
								key={platformId}
								title={label}
								placement='top'
								className='mb-2'>
								<div
									onClick={stopClickPropagation}
									className={classNames(classes.platformIcon, {
										[classes.platformIconActive]: isActive,
										[classes.platformIconInactive]: !isActive,
									})}>
									{renderIcon()}
								</div>
							</Tooltips>
						);
					})}
				</div>
			</div>

			<div
				className='d-flex align-items-start gap-1 border-start ps-4 flex-shrink-0'
				onClick={stopClickPropagation}>
				<Tooltips title='Duplicate Preset' placement='top' className='mb-3'>
					<Button
						icon='ContentCopy'
						color='dark'
						isLight
						rounded={1}
						isDisable={!hasPermission('ad_configuration', 'create')}
						onClick={() => onDuplicate?.(id, name)}
					/>
				</Tooltips>
				<Dropdown direction='start'>
					<DropdownToggle hasIcon={false}>
						<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
					</DropdownToggle>
					<DropdownMenu>
						<DropdownItem>
							<Button
								isLight
								rounded={1}
								icon='Edit'
								isDisable={!hasPermission('ad_configuration', 'edit')}
								tag='a'
								to={router.generatePath(
									`/${dashboardPagesMenu.settings.subMenu.configuration.path}/${id}`,
								)}>
								Edit Preset
							</Button>
						</DropdownItem>

						<DropdownItem isDivider />
						<DropdownItem>
							<Button
								isLight
								rounded={1}
								icon='Delete'
								isDisable={
									!hasPermission('ad_configuration', 'delete') || isDefault
								}
								onClick={() => onDelete?.(id, name)}>
								Delete Preset
							</Button>
						</DropdownItem>
					</DropdownMenu>
				</Dropdown>
			</div>
		</div>
	);
};

export { PresetListItem };
