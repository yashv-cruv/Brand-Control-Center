import React, { useState } from 'react';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { duplicatePlacementAPI } from '@lib/api/placement';
import { usePlacementStore } from './store';
import { dashboardPagesMenu } from '../../../../menu';

interface Placement {
	_id: string;
	name: string;
	no_of_styles: number;
	type: string;
	is_live: boolean;
	is_custom: boolean;
}

interface PlacementCardProps {
	placement: Placement;
	selectedPlacement: string;
	setSelectedPlacement: (id: string) => void;
	setDeleteItemModal: (modalData: { name: string; id: string }) => void;
	setIsDeleteModalOpen: (isOpen: boolean) => void;
}

const ActiveBadge = () => {
	return (
		<span
			className='w-8px h-8px rounded-circle flex-shrink-0'
			style={{ backgroundColor: '#77CE1A' }}
		/>
	);
};

const PlacementCard: React.FC<PlacementCardProps> = ({
	placement,
	selectedPlacement,
	setSelectedPlacement,
	setDeleteItemModal,
	setIsDeleteModalOpen,
}: PlacementCardProps) => {
	const router = useBrandRouter();
	const { setIsRedirection, setIsFormikDirty } = usePlacementStore();

	const [isDuplicating, setIsDuplicating] = useState(false);
	const isCustomized = placement?.is_custom;

	const STYLE_PLACEMENT_URL = router.generatePath(
		`${dashboardPagesMenu.grow.subMenu.placement.path}/${placement._id}/style`,
		{ type: 'isEdit' },
	);
	const CONFIGURE_PLACEMENT_URL = router.generatePath(
		`${dashboardPagesMenu.grow.subMenu.placement.path}/${placement._id}/configure`,
		{ type: 'isEdit' },
	);

	// const STYLE_PLACEMENT_URL = `/grow/on-site/placement/${placement._id}/style?type=isEdit`;
	// const CONFIGURE_PLACEMENT_URL = `/grow/on-site/placement/${placement._id}/configure?type=isEdit`;

	const copyCodeToClipboard = (id: string) => {
		navigator.clipboard
			.writeText(id)
			.then(() => {
				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' /> Placement
						ID copied
					</>,
					'',
				);
			})
			.catch((err) => {
				console.error('Failed to copy code: ', err);
			});
	};

	const handleDuplicatePlacement = async () => {
		if (isDuplicating) return;

		setIsDuplicating(true);
		try {
			const response = await duplicatePlacementAPI(placement._id);
			if (response.code === 200 && response.data?._id) {
				// showNotification('Success!', 'Placement duplicated successfully');
				router.push(
					`${dashboardPagesMenu.grow.subMenu.placement.path}/${response.data._id}/style`,
				);
			} else {
				showNotification('Error!', 'Failed to duplicate placement');
			}
		} catch (error) {
			console.error('Failed to duplicate placement: ', error);
			showNotification('Error!', 'Failed to duplicate placement');
		} finally {
			setIsDuplicating(false);
		}
	};

	const handleKeyDown = (e: any) => {
		if (e.key === 'Enter' || e.key === ' ') {
			setSelectedPlacement(placement._id);
		}
	};

	const getStyleCount = () => {
		return `${placement.no_of_styles} Style${placement.no_of_styles !== 1 ? 's' : ''}`;
	};

	const getPlacementType = () => {
		if (placement?.type === 'grid') return 'Grid';
		if (placement?.type === 'feed') return 'Feed';
		if (placement?.type === 'dynamic') return 'Dynamic';
		return 'Carousel';
	};

	return (
		<div
			className={classNames('card p-3 rounded-1 border d-flex gap-2 shadow-none mb-3', {
				'border-primary': placement._id === selectedPlacement,
			})}
			key={placement._id}
			onClick={() => setSelectedPlacement(placement._id)}
			onKeyDown={handleKeyDown}
			role='button'
			tabIndex={0}>
			<div
				className={classNames('d-flex gap-2 justify-content-between', {
					'align-items-center': isCustomized,
				})}>
				<div className='d-flex flex-column flex-grow-1 gap-2'>
					{isCustomized && (
						<div className='bg-primary-subtle border border-1 border-primary-subtle px-2 border-radius-8 text-primary width-fit-content'>
							<span className='fs-12px fw-medium'>Customized</span>
						</div>
					)}
					<div className='d-flex align-items-center flex-grow-1 gap-1'>
						<h5 className='fw-semibold text-overflow-clamp-1 name wb-break-all m-0 pe-1'>
							{placement.name}
						</h5>
						{placement.is_live && <ActiveBadge />}
					</div>
					<p className='text-gray-900 mb-0'>
						{getStyleCount()}
						<span className='text-gray-500 mx-2'>&#8226;</span>
						{getPlacementType()}
					</p>
				</div>
				<Dropdown direction='start'>
					<DropdownToggle hasIcon={false}>
						<Button className='ad-card-action'>
							<Icon icon='MoreHoriz' className='ad-card-menu fs-4 border-0' />
						</Button>
					</DropdownToggle>
					<DropdownMenu className='py-2'>
						{!isCustomized && (
							<>
								<DropdownItem className='px-2'>
									<Button
										icon={isReadOnlyField('onsite') ? 'RemoveRedEye' : 'Create'}
										isLight
										className='px-3 py-0'
										isDisable={!hasPermission('onsite', ['edit', 'view'], true)}
										tag='a'
										to={STYLE_PLACEMENT_URL}
										onClick={() => {
											setIsRedirection(false);
											setIsFormikDirty(false);
										}}>
										{isReadOnlyField('onsite') ? 'View Style' : 'Edit Style'}
									</Button>
								</DropdownItem>
								<DropdownItem className='px-2'>
									<Button
										icon={isReadOnlyField('onsite') ? 'RemoveRedEye' : 'Create'}
										isLight
										className='px-3 py-0'
										isDisable={!hasPermission('onsite', ['edit', 'view'], true)}
										tag='a'
										to={CONFIGURE_PLACEMENT_URL}
										onClick={() => {
											setIsRedirection(false);
											setIsFormikDirty(false);
										}}>
										{isReadOnlyField('onsite')
											? 'View Configuration'
											: 'Edit Configuration'}
									</Button>
								</DropdownItem>

								<DropdownItem className='px-2'>
									<Button
										icon='CustomDuplicate'
										isLight
										className='px-3 py-0'
										isDisable={
											!hasPermission('onsite', ['create', 'edit']) ||
											isDuplicating
										}
										onClick={handleDuplicatePlacement}>
										Duplicate Placement
									</Button>
								</DropdownItem>
							</>
						)}

						<DropdownItem className='px-2'>
							<Button
								icon='ContentCopy'
								isLight
								className='px-3 py-0'
								onClick={() => copyCodeToClipboard(placement._id)}>
								Copy Placement ID
							</Button>
						</DropdownItem>

						{!isCustomized && (
							<DropdownItem className='px-2'>
								<Button
									isLight
									className='px-3 py-0'
									isDisable={!hasPermission('onsite', 'delete')}
									onClick={() => {
										setDeleteItemModal({
											name: '',
											id: placement._id,
										});
										setIsDeleteModalOpen(true);
									}}>
									<Icon icon='Delete' className='me-1' />
									Delete Placement
								</Button>
							</DropdownItem>
						)}
					</DropdownMenu>
				</Dropdown>
			</div>
		</div>
	);
};

export default PlacementCard;
