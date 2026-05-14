import React, { useEffect } from 'react';
import Button from '@components/bootstrap/Button';
import { CardFooterLeft, CardFooterRight } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import CommunityGroupDropdown from './CommunityDropdown/CommunityGroupDropdown';
import { useModal } from '../../context/modalHandlerContext';

/* -------------------------------------------------------------------------- */
/*                                   PROPS                                    */
/* -------------------------------------------------------------------------- */

interface ImportActionsFooterProps {
	onSchedule: () => void; // Trigger scheduler drawer/modal
	onImport: () => void; // Trigger import action
	isScheduleDisabled: boolean; // Disable schedule button
	isImportDisabled: boolean; // Disable import button
	isImportLoading: boolean; // Import loading state

	// Optional schedule button text & icon
	scheduleButtonText?: string;
	scheduleButtonIcon?: string;

	// Optional import button text & icon
	importButtonText?: string;
	importButtonIcon?: string;

	showScheduleButton?: boolean; // Control schedule button visibility
	communitySelection?: any; // Community & group selection hook data

	communityId?: string;
	groupId?: string;
}

/**
 * Import Actions Footer
 * ------------------------------------------------------------------
 * Import Actions Footer Sections:
 * - Community & Group Selection
 * - Action Buttons
 */
const ImportActionsFooter: React.FC<ImportActionsFooterProps> = ({
	onSchedule,
	onImport,
	isScheduleDisabled,
	isImportDisabled,
	isImportLoading,
	scheduleButtonText = 'Schedule',
	scheduleButtonIcon = 'History',
	importButtonText = 'Import',
	importButtonIcon = 'CustomImport',
	showScheduleButton = true,
	communitySelection,
	communityId,
	groupId,
}) => {
	/* -------------------------------------------------------------------------- */
	/* Analytics & Modals                                                         */
	/* -------------------------------------------------------------------------- */
	const { track } = useRudderEvents();
	const { openModal } = useModal();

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
		onCommunitySearch,
		loadNextPage,
		noOfCommunities,
		isInitialLoading,
		isSearching,
		loadingMore,
	} = communitySelection;

	/* -------------------------------------------------------------------------- */
	/* Restore selected community/group if parent from params                     */
	/* -------------------------------------------------------------------------- */
	useEffect(() => {
		if (communityId && selectedCommunityIds?.length === 0) {
			setSelectedCommunityIds([communityId]);
			if (groupId) {
				setSelectedGroupIds([groupId]);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communityId, groupId, selectedCommunityIds]);

	return (
		<>
			{/* -------------------- Community & Group Selection -------------------- */}
			<CardFooterLeft className='col d-flex align-items-center'>
				<span className='fw-semibold flex-shrink-0 text-gray-800 fs-16px'>Import in</span>

				<CommunityGroupDropdown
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
					isOpenPosition='top'
					/* Create new community action */
					onCreateNewCommunity={() => {
						openModal('community');
						track('NewCommunityClicked', {});
					}}
					/* Create new group action */
					onCreateNewGroup={(community) => {
						const communityDetials = community?.id
							? JSON.stringify({
									id: community.id,
									name: community.name,
									type: community.type,
								})
							: undefined;
						openModal('group', communityDetials);
						track('NewGroupClicked', {});
					}}
				/>
			</CardFooterLeft>

			{/* ------------------------ Action Buttons ------------------------ */}
			<CardFooterRight>
				{/* Schedule Button */}
				{showScheduleButton && (
					<Button
						color='primary'
						isLight
						icon={scheduleButtonIcon}
						rounded={1}
						className='padding-top-8 padding-bottom-8'
						onClick={onSchedule}
						isDisable={isScheduleDisabled}>
						{scheduleButtonText}
					</Button>
				)}

				{/* Import Button */}
				<Button
					icon={!isImportLoading ? importButtonIcon : ''}
					isDisable={isImportDisabled}
					type='button'
					color='primary'
					rounded={1}
					className='px-3'
					onClick={onImport}>
					{/* Loading indicator */}
					{isImportLoading && <Spinner isSmall className='me-2' />}
					{importButtonText}
				</Button>
			</CardFooterRight>
		</>
	);
};

export default ImportActionsFooter;
