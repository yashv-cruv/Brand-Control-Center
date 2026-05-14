// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable prefer-destructuring */
import React, { FC } from 'react';
import { useFormikContext } from 'formik';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { WEEKLY_DAYS, MONTHLY, HOURSE } from '@common/data/timeUtils';
import CommunityGroupDropdown from '@common/partial/CommunityDropdown/CommunityGroupDropdown';
import { CommunityGroupMap } from '@common/partial/CommunityDropdown/type';
import TreeCheckbox from '../CheckboxTree';
import DayTimeZoneRow from './DayTimeZoneRow';
import FrequencyRadios from './FrequencyRadios';
import { FormValues } from './type';
import { getPostingInfoMessage } from './functions';
import SchedulerNameField from './SchedulerNameField';

/* -------------------------------------------------------------------------- */
/* PROPS                                   																	  */
/* -------------------------------------------------------------------------- */
interface Props {
	index: number; // Index of scheduler in Formik schedulers array
	initialName: string;
	checkedParents: any[]; // Pre-selected parent social handles (used by TreeCheckbox)
	onSetItems: (items: any[]) => void; // Callback to update selected social handles
	communitySelection?: any; // Community & group selection hook data
	communityGroupMaps?: CommunityGroupMap[]; // Default selected community-group mapping
	isEditMode?: boolean; // edit scheduler
	isRemoveLastHandle?: boolean; // create scheduler
	importSource: 'social_import' | 'direct_import' | 'clipit'; // import method
}

/**
 * Scheduler Item
 * ------------------------------------------------------------------
 * Schedule Item Sections:
 * - Scheduler name input
 * - Selected Social Handles
 * - Import frequency configuration
 * - Import day, time, and timezone
 * - Monthly import warning
 * - Community & group selection
 * - Posting type configuration
 * - Scheduled posting settings
 * - Contextual informational messages
 *
 * Each SchedulerItem maps to one entry inside `values.schedulers[index]`.
 */

const SchedulerItem: FC<Props> = ({
	index,
	initialName,
	onSetItems,
	checkedParents,
	communitySelection,
	communityGroupMaps,
	isEditMode,
	isRemoveLastHandle,
	importSource = 'social_import',
}) => {
	/* -------------------------------------------------------------------------- */
	/* Community selection destructuring                                          */
	/* -------------------------------------------------------------------------- */
	const {
		communities,
		selectedCommunityIds,
		setSelectedCommunityIds,
		selectedGroupIds,
		setSelectedGroupIds,
		communityGroupMapping,
		setSelectedCommunityGroups,
		noOfCommunities,
		onCommunitySearch,
		loadNextPage,
		isInitialLoading,
		isSearching,
		loadingMore,
	} = communitySelection;

	/* -------------------------------------------------------------------------- */
	/* Formik context & helpers                                                   */
	/* -------------------------------------------------------------------------- */
	const { values, errors, setFieldValue } = useFormikContext<FormValues>();
	const schedulerError = errors.schedulers?.[index];

	// Selected frequencies & posting type
	const importFrequency = values.schedulers[index].importFrequency;
	const postFrequency = values.schedulers[index].postFrequency;
	const postingType = values.schedulers[index].postingType;

	// Display alert massage for as per select only below dat
	const isShowAlert =
		values?.schedulers[index].importDay === 29 ||
		values?.schedulers[index].importDay === 30 ||
		values?.schedulers[index].importDay === 31;

	/* -------------------------------------------------------------------------- */
	/* Posting info helper message                                                */
	/* -------------------------------------------------------------------------- */
	const postingInfoMessage = getPostingInfoMessage({
		postingType,
		importFrequency,
		postFrequency,
		values,
	});

	/* -------------------------------------------------------------------------- */
	/* Import day dropdown configuration                                          */
	/* Adjusts label, options, and disabled state based on frequency              */
	/* -------------------------------------------------------------------------- */
	const importDayConfig = (() => {
		switch (importFrequency) {
			case 'hourly':
				return { label: 'Repeat Every', options: HOURSE, disabled: false };
			case 'daily':
				return { label: 'Day', options: [], disabled: true };
			case 'weekly':
				return { label: 'Day', options: WEEKLY_DAYS, disabled: false };
			case 'monthly':
				return { label: 'Day', options: MONTHLY, disabled: false };
			default:
				return { label: 'Day', options: [], disabled: true };
		}
	})();

	/* -------------------------------------------------------------------------- */
	/* Post day dropdown configuration                                            */
	/* Used only when posting type is scheduled                                   */
	/* -------------------------------------------------------------------------- */
	const postDayConfig = (() => {
		switch (postFrequency) {
			case 'postDaily':
				return { label: 'Day', options: [], disabled: true };
			case 'postWeekly':
				return { label: 'Day', options: WEEKLY_DAYS, disabled: false };
			case 'postMonthly':
				return { label: 'Day', options: MONTHLY, disabled: false };
			default:
				return { label: 'Day', options: [], disabled: true };
		}
	})();

	/* ------------------------------------------------------------------ */
	/* Render                                                             */
	/* ------------------------------------------------------------------ */
	return (
		<>
			{/* -------------------------- Scheduler name input -------------------------- */}
			{importSource === 'social_import' && (
				<SchedulerNameField
					index={index}
					isEditMode={isEditMode}
					initialName={initialName}
					method={importSource}
				/>
			)}

			{/* ------------------------ Selected Social Handles ------------------------ */}
			<div className='col-12 my-b'>
				{checkedParents && importSource === 'social_import' && (
					<TreeCheckbox
						initialItems={checkedParents}
						kind='allBrands'
						OnSetItems={onSetItems}
						isTitleHeader={false}
						isSelectAll={false}
						isAlert={false}
						isSearch={false}
						isAddNewSocialHandle={false}
						isEmptyView={false}
						gridItemClassname='col-6'
						isLastItemDisable={isEditMode && checkedParents.length === 1}
						isRemoveLastHandle={isRemoveLastHandle}
					/>
				)}
			</div>

			{/* -------------------------- Import frequency configuration -------------------------- */}
			<div className='col-12 mb-4'>
				<p className='fs-14px text-gray-800 fw-medium mb-3'>Import frequency</p>
				<FrequencyRadios
					index={index}
					name='importFrequency'
					options={[
						{ id: 'hourly', label: 'Hourly', value: 'hourly' },
						{ id: 'daily', label: 'Daily', value: 'daily' },
						{ id: 'weekly', label: 'Weekly', value: 'weekly' },
						{ id: 'monthly', label: 'Monthly', value: 'monthly' },
					]}
					onChange={(e: any) => {
						if (e.target.value === 'hourly') {
							setFieldValue(`schedulers.${index}.postingType`, 'draft');
						}
					}}
				/>
			</div>

			{/* --------------------------- Import day, time, and timezone --------------------------- */}
			<DayTimeZoneRow
				index={index}
				dayField='importDay'
				timeField='importTime'
				timeZoneField='importTimeZone'
				dayConfig={importDayConfig}
			/>

			{/* ---------------------- Monthly import warning ---------------------- */}
			{importFrequency === 'monthly' && isShowAlert && (
				<div className='col-12 mb-4'>
					<Alert className='d-flex flex-nowrap align-items-start border-radius-8 small bg-l10-warning d-flex gap-2 border border-warning-subtle fw-medium text-gray-700 py-2'>
						<Icon icon='Info' color='warning' className='fs-4' />
						The selected day doesn’t exist in some months. The import will run on the
						last available day.
					</Alert>
				</div>
			)}

			{/* -------------------- Community & group selection -------------------- */}
			<div className='col-12 mb-4'>
				<p className='fs-14px text-gray-800 fw-medium mb-2'>
					Import in<span className='text-danger'>*</span>
				</p>
				<CommunityGroupDropdown
					defaultSelected={communityGroupMaps}
					communities={communities}
					selectedCommunityIds={selectedCommunityIds}
					setSelectedCommunityIds={setSelectedCommunityIds}
					selectedGroupIds={selectedGroupIds}
					setSelectedGroupIds={setSelectedGroupIds}
					communityGroupMapping={communityGroupMapping}
					setSelectedCommunityGroups={setSelectedCommunityGroups}
					onCommunitySearch={onCommunitySearch}
					loadNextPage={loadNextPage}
					noOfCummunities={noOfCommunities}
					isInitialLoading={isInitialLoading}
					isSearching={isSearching}
					loadingMore={loadingMore}
				/>
			</div>

			<hr className='text-gray-300 opacity-100' />

			{/* ----------------------------- Posting type configuration ----------------------------- */}
			<div className='col-12 mb-4'>
				<p className='fs-14px text-gray-800 fw-medium mb-3'>Posting</p>
				<FrequencyRadios
					index={index}
					name='postingType'
					direction='column'
					options={[
						{
							id: 'draft',
							label: 'Save as drafts (manual posting)',
							value: 'draft',
							description:
								'Fetched content will be saved as drafts and can be reviewed and published later from the Activity Dashboard.',
						},
						{
							id: 'auto_publish',
							label: 'Auto publish immediately',
							value: 'auto_publish',
							description:
								'Fetched content will be published automatically as soon as it is available.',
						},
						{
							id: 'scheduled',
							label: 'Schedule publishing',
							value: 'scheduled',
							disabled: importFrequency === 'hourly',
							description:
								'Set a specific date and time for the fetched content to be published automatically.',
						},
					]}
				/>
			</div>

			{/* ------------------------- Scheduled posting settings ------------------------- */}
			{values.schedulers[index].postingType === 'scheduled' && (
				<>
					<div className='col-12 mb-4'>
						<p className='fs-14px text-gray-800 fw-medium mb-3'>Post Frequency</p>
						<FrequencyRadios
							index={index}
							name='postFrequency'
							options={[
								{
									id: 'postDaily',
									label: 'Daily',
									value: 'postDaily',
									disabled:
										importFrequency === 'weekly' ||
										importFrequency === 'monthly',
								},
								{
									id: 'postWeekly',
									label: 'Weekly',
									value: 'postWeekly',
									disabled: importFrequency === 'monthly',
								},
								{ id: 'postMonthly', label: 'Monthly', value: 'postMonthly' },
							]}
						/>
					</div>

					<DayTimeZoneRow
						index={index}
						dayField='postDay'
						timeField='postTime'
						timeZoneField='postTimeZone'
						dayConfig={postDayConfig}
						isEditMode
					/>
					{/* Display validation error */}
					{typeof schedulerError === 'object' && schedulerError?.postTime && (
						<div className='mb-3 small text-danger'>{schedulerError.postTime}</div>
					)}
				</>
			)}

			{/* ------------------------- Contextual informational messages ------------------------- */}
			{postingInfoMessage && (
				<div className='col-12 mb-4'>
					<Alert className='d-flex flex-nowrap align-items-start border-radius-8 small bg-l10-warning d-flex gap-2 border border-warning-subtle fw-medium text-gray-700 py-2'>
						<Icon icon='Info' color='warning' className='fs-4' />
						{postingInfoMessage}
					</Alert>
				</div>
			)}
		</>
	);
};

export default SchedulerItem;
