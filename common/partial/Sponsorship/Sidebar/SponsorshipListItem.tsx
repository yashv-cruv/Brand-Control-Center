/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable @typescript-eslint/naming-convention */

'use client';

import classNames from 'classnames';
import React, { useState } from 'react';
import { createUseStyles } from 'react-jss';

import { useBrandRouter } from '@hooks/useBrandRouter';
import { modalConfigs } from '@common/data/modalConfigs';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import GenericModal from '@components/GenericModal';
import Icon from '@components/icon/Icon';

import {
	TSponsorshipListItem,
	deleteSponsorshipAPI,
	duplicateSponsorshipAPI,
	updateSponsorshipStatusAPI,
} from '@lib/api/v2/sponsorship';

import { COLORS } from '@styles/colors';
import { hasPermission } from '@common/function/permissionUtils';
import { formatNumberCompact } from '@common/function/numberFormatter';
import { BrandHandle } from '../BrandHandle';
import { getApiErrorMessage, SPONSORSHIP_TYPE_LABELS } from '../constants';
import { dashboardPagesMenu } from '../../../../menu';

const useStyle = createUseStyles({
	container: {
		border: `1px solid ${COLORS.gray300}`,
		transition: 'border-color 0.3s ease',
		width: '290px',
		minWidth: '290px',
		'&:hover': {
			border: `1px solid ${COLORS.primary}`,
		},
	},
	cardHeight: {
		minHeight: '140px',
	},
});

const STATUS_CONFIG = {
	live: {
		className: 'bg-flamingo-200 border-flamingo-300 text-flamingo-900',
		dotClassName: 'bg-flamingo-900',
		label: 'Live',
	},
	pending: {
		className: 'bg-malachite-200 border-malachite-300 text-malachite-900',
		dotClassName: 'bg-malachite-900',
		label: 'Pending for Approval',
	},
	expired: {
		className: 'bg-gray-200 border-gray-300 text-gray-700',
		dotClassName: 'bg-gray-700',
		label: 'Expired',
	},
	scheduled: {
		className: 'bg-rico-200 border-rico-500 text-rico-900',
		dotClassName: 'bg-rico-900',
		label: 'Scheduled',
	},
	draft: {
		className: 'bg-white border-gray-300 text-gray-600',
		dotClassName: 'bg-gray-600',
		label: 'Draft',
	},
	paused: {
		className: 'bg-gray-200 border-gray-300 text-gray-700',
		dotClassName: 'bg-gray-700',
		label: 'Paused',
	},
};

export type TStatusType = keyof typeof STATUS_CONFIG;
export const StatusBadge = ({ statusType }: { statusType: TStatusType }) => {
	const status = STATUS_CONFIG[statusType];

	if (!status) return null;

	return (
		<div
			className={`d-flex align-items-center gap-2 px-2 py-1 width-fit-content border border-radius-8 ${status.className}`}>
			<div className={`${status.dotClassName} w-6px h-6px rounded`} />
			<span className='fs-10px fw-medium'>{status.label}</span>
		</div>
	);
};

// const METRIC_CONFIG = {
// 	views: { icon: 'RemoveRedEye', className: 'bg-flamingo-200' },
// 	users: { icon: 'Person', className: 'bg-neutral-400' },
// 	revenue: { icon: 'MonetizationOn', className: 'bg-rico-200' },
// };

// const MetricChip = ({
// 	metricType,
// 	prefix,
// 	value,
// }: {
// 	metricType: 'views' | 'users' | 'revenue';
// 	prefix?: string;
// 	value: number;
// }) => {
// 	const metric = METRIC_CONFIG[metricType];

// 	if (!metric) return null;

// 	return (
// 		<div className={`d-flex align-items-center gap-1 px-2 py-1 rounded ${metric.className}`}>
// 			<Icon icon={metric.icon} />
// 			<span className='fs-10px fw-medium'>
// 				{prefix}
// 				{value}
// 			</span>
// 		</div>
// 	);
// };

const InfoChip = ({ label, value }: { label: string; value: number }) => {
	return (
		<div className='d-flex align-items-center gap-1 bg-light-100 rounded width-fit-content p-1 px-2'>
			<span className='fs-10px fw-medium text-gray-600'>{label}:</span>
			<span className='fs-10px fw-medium'>${formatNumberCompact(value)}</span>
		</div>
	);
};

type ActionItem = { label: string; icon: string; action: string };

const ACTION_CONFIG: Record<string, ActionItem[]> = {
	draft: [
		{ label: 'Edit Draft', icon: 'Edit', action: 'edit-draft' },
		{ label: 'Schedule to LIVE', icon: 'CheckCircle', action: 'schedule-to-live' },
		{ label: 'Delete Draft', icon: 'Delete', action: 'delete-draft' },
	],
	live: [
		{ label: 'Edit Sponsorship', icon: 'Edit', action: 'edit-sponsorship' },
		{ label: 'Copy to Draft', icon: 'ContentCopy', action: 'copy-to-draft' },
		{ label: 'Pause Sponsorship', icon: 'RemoveCircle', action: 'pause-sponsorship' },
	],
	expired: [
		{ label: 'Edit Sponsorship', icon: 'Edit', action: 'edit-sponsorship' },
		{ label: 'Resume Sponsorship', icon: 'Refresh', action: 'resume-sponsorship' },
	],
	scheduled: [
		{ label: 'Edit Sponsorship', icon: 'Edit', action: 'edit-sponsorship' },
		{ label: 'Delete Sponsorship', icon: 'Delete', action: 'delete-sponsorship' },
	],
	paused: [
		{ label: 'Edit Sponsorship', icon: 'Edit', action: 'edit-sponsorship' },
		{ label: 'Resume Sponsorship', icon: 'Refresh', action: 'resume-sponsorship' },
	],
	default: [
		{ label: 'Edit Sponsorship', icon: 'Edit', action: 'edit-sponsorship' },
		{ label: 'Resume Sponsorship', icon: 'Refresh', action: 'resume-sponsorship' },
	],
};

type ModalState = {
	type:
		| 'delete-draft'
		| 'pause-sponsorship'
		| 'resume-sponsorship'
		| 'delete-sponsorship'
		| 'complete-sponsorship-before-live'
		| null;
	isOpen: boolean;
	isLoading: boolean;
};

const SponsorshipListItem: React.FC<
	TSponsorshipListItem & {
		onRefresh?: () => void;
		isSelected?: boolean;
		onSelect?: (id: string) => void;
		isPostDetailsPage?: boolean;
		isMonetizationSection?: boolean;
	}
> = (props) => {
	const classes = useStyle();
	const router = useBrandRouter();
	const {
		_id,
		status,
		title,
		start_date,
		end_date,
		brands,
		type,
		video_cpm,
		budget,
		onRefresh,
		is_ready_to_activate,
		isSelected,
		onSelect,
		isPostDetailsPage,
		isMonetizationSection,
	} = props;

	const [modal, setModal] = useState<ModalState>({
		type: null,
		isOpen: false,
		isLoading: false,
	});

	const closeModal = () => setModal({ type: null, isOpen: false, isLoading: false });

	const basePath = dashboardPagesMenu.monetize.subMenu.sponsorship.path;

	const handleAction = (action: string) => {
		switch (action) {
			case 'edit-draft':
			case 'edit-sponsorship':
				router.push(`${basePath}/${_id}/configuration`);
				break;
			case 'delete-draft':
				setModal({ type: 'delete-draft', isOpen: true, isLoading: false });
				break;
			case 'copy-to-draft':
				duplicateSponsorshipAPI(_id)
					.then(() => {
						showNotification('Success!', 'Copied to draft');
						onRefresh?.();
					})
					.catch(() => showNotification('Error!', 'Failed to copy to draft. Try again'));
				break;
			case 'pause-sponsorship':
				setModal({ type: 'pause-sponsorship', isOpen: true, isLoading: false });
				break;
			case 'resume-sponsorship':
				setModal({ type: 'resume-sponsorship', isOpen: true, isLoading: false });
				break;
			case 'delete-sponsorship':
				setModal({ type: 'delete-sponsorship', isOpen: true, isLoading: false });
				break;
			case 'schedule-to-live':
				if (end_date && new Date(end_date) < new Date()) {
					router.push(`${basePath}/${_id}/configuration`);
				} else if (is_ready_to_activate) {
					router.push(`${basePath}/${_id}/configuration/content-priority/review`);
				} else {
					setModal({
						type: 'complete-sponsorship-before-live',
						isOpen: true,
						isLoading: false,
					});
				}
				break;
			default:
				break;
		}
	};

	const handleProceed = () => {
		if (!modal.type) return;
		setModal((prev) => ({ ...prev, isLoading: true }));

		if (modal.type === 'delete-draft' || modal.type === 'delete-sponsorship') {
			deleteSponsorshipAPI(_id)
				.then(() => {
					closeModal();
					showNotification('Success!', 'Sponsorship deleted');
					onRefresh?.();
				})
				.catch(() => {
					setModal((prev) => ({ ...prev, isLoading: false }));
					showNotification('Error!', 'Failed to delete sponsorship. Try again');
				});
		} else if (modal.type === 'pause-sponsorship') {
			updateSponsorshipStatusAPI(_id, 'paused')
				.then(() => {
					closeModal();
					showNotification('Success!', 'Sponsorship paused');
					onRefresh?.();
				})
				.catch((error) => {
					const mapped = getApiErrorMessage(error?.response?.data?.code, {
						title: 'Error!',
						subtitle: 'Failed to pause sponsorship. Try again',
					});
					setModal((prev) => ({ ...prev, isLoading: false }));
					showNotification(mapped.title, mapped.subtitle);
				});
		} else if (
			modal.type === 'resume-sponsorship' ||
			modal.type === 'complete-sponsorship-before-live'
		) {
			router.push(`${basePath}/${_id}/configuration`);
			closeModal();
		}
	};

	const getModalConfig = () => {
		switch (modal.type) {
			case 'delete-draft':
				return modalConfigs.deleteSponsorshipDraft;
			case 'pause-sponsorship':
				return modalConfigs.pauseSponsorship;
			case 'resume-sponsorship':
				return modalConfigs.resumeSponsorship;
			case 'delete-sponsorship':
				return modalConfigs.deleteSponsorship;
			case 'complete-sponsorship-before-live':
				return modalConfigs.completeSponsorshipBeforeLive;
			default:
				return modalConfigs.deleteSponsorshipDraft;
		}
	};

	const canCreate = hasPermission('sponsorship', 'create');
	const canEdit = hasPermission('sponsorship', 'edit');
	const canDelete = hasPermission('sponsorship', 'delete');
	const canView = hasPermission('sponsorship', 'view');

	const ACTION_PERMISSION: Record<string, boolean> = {
		'edit-draft': canEdit || canView,
		'edit-sponsorship': canEdit || canView,
		'schedule-to-live': canEdit,
		'pause-sponsorship': canEdit,
		'resume-sponsorship': canEdit,
		'copy-to-draft': canCreate,
		'delete-draft': canDelete,
		'delete-sponsorship': canDelete,
		'complete-sponsorship-before-live': canEdit,
	};

	const actions = (ACTION_CONFIG[status] || ACTION_CONFIG.default).map((item) => ({
		...item,
		isDisabled: !(ACTION_PERMISSION[item.action] ?? true),
	}));

	return (
		<>
			{modal.isOpen && (
				<GenericModal
					isOpen={modal.isOpen}
					config={getModalConfig()}
					isLoading={modal.isLoading}
					onClose={closeModal}
					onProceed={handleProceed}
				/>
			)}
			<div
				className={classNames(
					'd-flex flex-column rounded-1 p-3 gap-2 cursor-pointer',
					classes.container,
					{ 'border-primary': isSelected },
					{ 'w-100': !isPostDetailsPage },
					{ [classes.cardHeight]: isMonetizationSection },
				)}
				onClick={() => onSelect?.(_id)}
				role='button'
				tabIndex={0}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') onSelect?.(_id);
				}}>
				{/* Header */}
				<div className='d-flex flex-fill align-items-stretch justify-content-between'>
					<div className='d-flex flex-column gap-2'>
						<StatusBadge
							statusType={
								status as
									| 'live'
									| 'pending'
									| 'expired'
									| 'draft'
									| 'scheduled'
									| 'paused'
							}
						/>
						{/* <div className='d-flex align-items-center gap-2'>
							<MetricChip metricType='views' value={0} />
							<MetricChip metricType='users' value={0} />
							<MetricChip metricType='revenue' prefix='$' value={0} />
						</div> */}
					</div>
					<Dropdown direction='start'>
						<DropdownToggle hasIcon={false}>
							<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
						</DropdownToggle>
						<DropdownMenu isAlignmentEnd>
							{actions.map(({ label, icon, action, isDisabled }) => (
								<DropdownItem key={action}>
									<Button
										icon={icon}
										rounded={1}
										isDisable={isDisabled}
										onClick={() => !isDisabled && handleAction(action)}>
										{label}
									</Button>
								</DropdownItem>
							))}
						</DropdownMenu>
					</Dropdown>
				</div>

				{/* Title */}
				<p className='fs-14px fw-semibold m-0'>{title}</p>

				{/* Metadata */}
				<div className='fs-10px fw-medium text-gray-900 m-0 d-flex align-items-center gap-2'>
					<span>{SPONSORSHIP_TYPE_LABELS[type] ?? type}</span>
					{start_date && end_date && (
						<>
							<div className='w-4px h-4px rounded bg-gray-600' />
							<span>
								{new Date(start_date).toLocaleDateString('en-US')} -{' '}
								{new Date(end_date).toLocaleDateString('en-US')}
							</span>
						</>
					)}
				</div>

				{/* Footer */}
				<div className='d-flex align-items-center gap-2'>
					{brands.length > 0 && (
						<BrandHandle avatar={brands[0].logo} name={brands[0].name} size='sm' />
					)}
					{video_cpm && <InfoChip label='CPM' value={video_cpm} />}
					{budget && <InfoChip label='Budget' value={budget} />}
				</div>
			</div>
		</>
	);
};

const GlobalAnalyticsCard = ({
	isSelected,
	onSelect,
	isPostDetailsPage,
}: {
	isSelected?: boolean;
	onSelect?: () => void;
	isPostDetailsPage?: boolean;
}) => {
	const classes = useStyle();
	return (
		<div
			className={classNames(
				'w-100 d-flex align-items-center rounded-1 p-3 gap-2 cursor-pointer',
				classes.container,
				{ 'border-primary': isSelected },
				{ 'd-none': isPostDetailsPage },
			)}
			onClick={onSelect}
			role='button'
			tabIndex={0}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') onSelect?.();
			}}>
			<Icon icon='Analytics' size='2x' color='primary' />
			<p className='fs-14px fw-semibold m-0'>Global Analytics</p>
		</div>
	);
};

export { SponsorshipListItem, GlobalAnalyticsCard };
