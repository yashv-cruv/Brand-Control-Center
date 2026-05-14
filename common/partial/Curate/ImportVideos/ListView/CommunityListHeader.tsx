import { useCallback, useRef, useState } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useModal } from '../../../../../context/modalHandlerContext';
import { useCurateActivity } from '../../Context/Activity';
import { fetchCommunityDetails } from '../../Context/Activity/helpers';
import { getFilterStatusForEvent } from '../helpers';

const useStyles = createUseStyles({
	textBody: {
		fontSize: '14px',
	},
	textSubtitle: {
		fontSize: '12px',
	},
	textTitle: {
		fontSize: '16px',
		fontWeight: 500,
	},
	dropdownToggleIconUp: {
		rotate: '90deg',
	},
	dropdownToggleIconDown: {
		rotate: '270deg',
	},
	socialLinksIcon: {
		height: 24,
		width: 24,
		color: '#6C757D',
	},
	selectAllCheckbox: {
		'&.form-check-input': {
			'--bs-form-check-bg': '#fff',
		},
	},
});

export const CommunityListHeader = ({ currentCommunityId }: { currentCommunityId: string }) => {
	const {
		communities,
		filterConfig,
		setFilterConfig,
		setCommunityDetails,
		navigateCommunity,
		setSelectedVideos,
	} = useCurateActivity();
	const classes = useStyles();
	const { openModal } = useModal();
	const { track } = useRudderEvents();

	const abortControllerRef = useRef<AbortController | null>(null);
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);

	const activeCommunityIndex = communities.findIndex((i) => i.id === currentCommunityId);

	const updateCommunity = useCallback(
		async (communityId: string) => {
			// Avoid unnecessary state updates if the same community is selected
			if (communityId === filterConfig?.communityId) return;

			setIsDropdownOpen(false);

			const updatedConfig = { ...filterConfig, communityId };
			setFilterConfig(updatedConfig);

			// Abort previous API request if still pending
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}

			const controller = new AbortController();
			abortControllerRef.current = controller;

			try {
				const response = await fetchCommunityDetails(updatedConfig, {
					signal: controller.signal,
				});
				setCommunityDetails(response);
			} catch (error) {
				console.error('Failed to fetch community details:', error);
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[filterConfig],
	);

	const handleChangeCommunity = (id: string) => {
		updateCommunity(id);
		setSelectedVideos({}); // Reset group wise post selection
	};

	const handleNavigation = (direction: 'next' | 'previous') => {
		const targetCommunityId = navigateCommunity(direction);
		setSelectedVideos({}); // Reset group wise post selection
		if (targetCommunityId) {
			updateCommunity(targetCommunityId);
		}
	};

	return (
		<div className='align-items-center bg-white d-flex justify-content-between px-2 pb-4 pt-0 position-sticky top-0 z-1'>
			<Dropdown
				isOpen={isDropdownOpen}
				setIsOpen={(open: boolean) => {
					setIsDropdownOpen(open);
					if (open) {
						track('CommunitiesDdClicked', {
							status_type: getFilterStatusForEvent(filterConfig.statusFilter),
						});
					}
				}}
				className='user-select-none'>
				<DropdownToggle hasIcon={false}>
					<div role='button' className='d-flex align-items-center gap-1'>
						<span className='fw-semibold'>Communities</span>
						<Button
							className={
								isDropdownOpen
									? classes.dropdownToggleIconUp
									: classes.dropdownToggleIconDown
							}
							icon='ArrowBackIos'
							color='dark'
							isLink
							onClick={() => setIsDropdownOpen(!isDropdownOpen)}
						/>
					</div>
				</DropdownToggle>
				<DropdownMenu
					className='scrollbar-hidden pb-0'
					style={{ maxHeight: 350, overflow: 'auto', zIndex: 3 }}>
					{communities.map((com) => (
						<DropdownItem key={com.id} onClick={() => handleChangeCommunity(com.id)}>
							<div
								className={classNames(
									'd-flex align-items-start p-2 justify-content-between mb-2',
									{
										'bg-l10-primary': com.id === currentCommunityId,
									},
								)}>
								<div className='d-flex'>
									<Avatar
										className='flex-shrink-1'
										size={24}
										src={
											getWebpUrlForImage(com.profile_image) ||
											defaultImg('community')
										}
										onError={(e) => onImageError(e, 'community')}
									/>
									<div className='d-flex flex-column ms-2'>
										<p className='fw-medium fs-6 m-0 text-black'>{com.name}</p>
										<p className='fw-medium fs-normal m-0 text-black-50'>
											@{com.handle}
										</p>
									</div>
								</div>
								<div className='bg-gray-100 p-2 rounded-4 d-flex gap-2 align-items-center ms-3'>
									<Avatar
										src={
											getWebpUrlForImage(com.destination_brand.logo) ||
											defaultImg('community')
										}
										size={20}
										placeholder={defaultImg('community')}
										onError={(e) => onImageError(e, 'user')}
									/>
									<span className='small text-gray-900'>
										{com.destination_brand.name}
									</span>
								</div>
							</div>
						</DropdownItem>
					))}
					<Button
						onClick={() => openModal('community')}
						color='primary'
						isOutline
						className='py-3 border-0 border-top text-gray-800 w-100 mt-3 text-start bg-transparent rounded-0 d-flex align-items-center shadow'>
						<span className='w-24px h-24px bg-primary-subtle d-flex align-items-center justify-content-center border-radius-8 me-3'>
							<Icon icon='Add' size='lg' color='primary' />
						</span>
						<span className='small'>Create a new Community</span>
					</Button>
				</DropdownMenu>
			</Dropdown>

			<div className='d-flex align-items-center gap-3'>
				<p className='m-0 fw-medium text-gray-600'>
					Showing {activeCommunityIndex + 1} of {communities.length} communities
				</p>
				<Button
					icon='ArrowBackFilled'
					color='light'
					className='bg-gray-100'
					isLight
					isDisable={activeCommunityIndex === 0}
					onClick={() => handleNavigation('previous')}
				/>
				<Button
					icon='ArrowForwardFilled'
					color='light'
					className='bg-gray-100'
					isLight
					isDisable={activeCommunityIndex === communities.length - 1}
					onClick={() => handleNavigation('next')}
				/>
			</div>
		</div>
	);
};
