import React, { useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { hasPermission } from '@common/function/permissionUtils';
import { getSourceLabel } from './functions';

/* -------------------------------------------------------------------------- */
/* PROPS                                   																	  */
/* -------------------------------------------------------------------------- */
interface Props {
	id: string; // Unique identifier for the scheduler (used for toggle input id)
	title: string; // Scheduler title displayed in the card header
	source?: string;
	enabled: boolean; // Indicates whether the scheduler is currently enabled
	onToggle?: (checked: boolean) => void; // Triggered when the enable/disable switch is toggled
	onEdit?: () => void; // Triggered when edit action is clicked
	onDelete?: () => void; // Triggered when delete action is clicked

	/**
	 * Human-readable frequency label
	 * (e.g. "Daily", "Weekly")
	 */
	frequencyLabel: string;

	/**
	 * Time display label
	 * (e.g. "10:30 AM IST")
	 */
	timeLabel: string;

	communityGroupLabel: string; // Community and group selection label
	descriptionLabel: string; // Description or additional context label
	isEditLoading: boolean; // spinner for on edit scheduler
	importSource?: string;
}

/**
 * SchedulerCard
 ------------------------------------------------------------------
 * Displays a summary card for a scheduler configuration.
 * Includes:
 * - Enable/disable toggle
 * - Edit and delete actions
 * - Frequency, time, community/group, and description details
 * ------------------------------------------------------------------
 * Scheduler Card Sections:
 * - Header section with toggle and actions
 * - Scheduler details
 */
const SchedulerCard: React.FC<Props> = ({
	id,
	title,
	enabled,
	onToggle,
	onEdit,
	onDelete,
	frequencyLabel,
	timeLabel,
	communityGroupLabel,
	descriptionLabel,
	isEditLoading,
	source,
	importSource,
}) => {
	// Controls hover state to:
	// - Highlight the card background
	// - Show edit & delete actions only on hover
	const [isHovered, setIsHovered] = useState(false);

	return (
		<div
			className={classNames('border p-3 border-gray-300 border-radius-12 mb-3', {
				'bg-gray-100': isHovered,
			})}
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}>
			<div className='row'>
				{/* -------------- Header section with toggle and actions -------------- */}
				<div className='col-12 d-flex justify-content-between mb-3'>
					<ChecksGroup className='d-flex align-items-center gap-2'>
						<Checks
							id={id}
							type='switch'
							checked={enabled}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								onToggle?.(e.target.checked)
							}
							className='w-40px h-24px cursor-pointer'
						/>
						<span className='text-gray-900 fw-semibold fs-14px d-flex align-items-center'>
							{title}
							{importSource === 'direct_import' && (
								<small className='bg-primary fw-medium fs-12px text-white px-2 rounded ms-2 text-uppercase'>
									{getSourceLabel(source)}
								</small>
							)}
						</span>
					</ChecksGroup>

					{/* Edit & Delete actions visible on hover card */}
					{isHovered && (
						<div className='d-flex align-items-center gap-3'>
							{isEditLoading ? (
								<Spinner isSmall color='primary' />
							) : (
								<Button
									className='w-auto p-0'
									isLink
									onClick={onEdit}
									isDisable={!hasPermission('import', ['edit'], true)}>
									<Icon icon='Edit' className='text-gray-600 fs-20px' size='2x' />
								</Button>
							)}
							<Button
								className='w-auto p-0'
								isLink
								onClick={onDelete}
								isDisable={!hasPermission('import', ['delete'], true)}>
								<Icon icon='Delete' className='text-gray-600 fs-20px' size='2x' />
							</Button>
						</div>
					)}
				</div>

				{/* -------------- Scheduler details -------------- */}
				<div className='col-12 margin-left-45 d-flex gap-2 flex-wrap'>
					{frequencyLabel && (
						<span className='bg-light-100 text-gray-600 fw-medium px-3 py-1 rounded fs-12px'>
							{frequencyLabel}
						</span>
					)}
					{timeLabel && (
						<span className='bg-light-100 text-gray-600 fw-medium px-3 py-1 rounded fs-12px'>
							{timeLabel}
						</span>
					)}
					{communityGroupLabel && (
						<span className='bg-light-100 text-gray-600 fw-medium px-3 py-1 rounded fs-12px'>
							{communityGroupLabel}
						</span>
					)}
					{descriptionLabel && (
						<div className='d-flex align-items-center gap-2'>
							<span className='text-gray-300 border-end h-19px me-1'>&nbsp;</span>
							<span className='bg-light-100 text-gray-600 fw-medium px-3 py-1 rounded fs-12px'>
								{descriptionLabel}
							</span>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default SchedulerCard;
