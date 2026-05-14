import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import { CardBody, CardFooter } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import GenericModal from '@components/GenericModal';
import { ITabs, TransformedBrandData } from '@common/partial/SocialImport/type';
import {
	getCheckedBrands,
	getCheckedValues,
	transformCheckedBrands,
	transformConsumerBrandSocials,
	transformMyBrandData,
} from '@common/partial/SocialImport/functions';
import { hasPermission } from '@common/function/permissionUtils';
import { modalConfigs } from '@common/data/modalConfigs';
import { useOptionsStore } from '@providers/store';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getCurateSocialHandleAPI } from '@lib/api/curate-post';
import { getSocialImportDetailsAPI, socialImportAPI } from '@lib/api/social-imports';
import { getSchedulersListAPI } from '@lib/api/scheduler';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import AddConsumer from '../OnboardSteps/ConsumerBrands/AddConsumerModal';
import { dashboardPagesMenu } from '../../../menu';
import TreeCheckbox from './CheckboxTree';
import SocialMediaModal from './SocialMedia';
import { transformSocialData } from '../OnboardSteps/ConsumerBrands/function';
import { TransformedSocialData } from '../OnboardSteps/ConsumerBrands/type';
import SchedulerModal from './Scheduler/SchedulerModal';
import ImportActionsFooter from '../ImportActionsFooter';
import { useCommunitySelection } from '../CommunityDropdown/useCommunitySelection';
import { CommunityGroupMap } from '../CommunityDropdown/type';
import { SchedulerList } from './Scheduler/type';
/* ------------------------------------------------------------------ */
/* PROPS                                                              */
/* ------------------------------------------------------------------ */
interface Props {
	communityId?: string;
	groupId?: string;
}

/**
 * Manage Brand
 * ------------------------------------------------------------------
 * Import Content from Social Handles Sections:
 * - Add consumer brand modal
 * - Social media handle modal
 * - Scheduler drawer
 * - Handles-in-use warning modal
 * - Social handle as per brand
 * - Footer actions (community and group selection)
 */
const ManageBrand = ({ communityId, groupId }: Props) => {
	/* ------------------------------------------------------------------ */
	/* Hooks & utilities                                                   */
	/* ------------------------------------------------------------------ */
	const { track } = useRudderEvents();
	const router = useBrandRouter();
	const brandId = useOptionsStore.getState().brand?.brand_id;
	const { setSelectedCommunityIds, setSelectedLoopIds } = useEeUploadStore();

	/* ------------------------------------------------------------------ */
	/* Tabs configuration                                                 */
	/* ------------------------------------------------------------------ */
	const TABS: ITabs = {
		TAB1: 'All',
		TAB2: 'My Brand',
		TAB3: 'Consumer brands',
	};

	const [activeTab, setActiveTab] = useState(TABS.TAB1);

	/* ------------------------------------------------------------------ */
	/* UI & loading states                                                */
	/* ------------------------------------------------------------------ */
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingImport, setIsLoadingImport] = useState(false);
	const [isSocialLoading, setIsSocialLoading] = useState(false);

	const [isOpenAddConsumer, setIsOpenAddConsumer] = useState(false);
	const [isOpenSocialMedia, setIsOpenSocialMedia] = useState(false);
	const [isOpenScheduler, setIsOpenScheduler] = useState(false);
	const [openHandlesInUse, setOpenHandlesInUse] = useState(false);
	const [clearCheked, setClearCheked] = useState(false);

	/* ------------------------------------------------------------------ */
	/* Brand & social data states                                         */
	/* ------------------------------------------------------------------ */
	const [allBrands, setAllBrands] = useState<TransformedBrandData[]>([]);
	const [myBrands, setMyBrands] = useState<TransformedBrandData[]>([]);
	const [consumerBrand, setConsumerBrand] = useState<TransformedBrandData[]>([]);
	const [filterSocialMedia, setFilterSocialMedia] = useState<TransformedBrandData[]>([]);
	const [socialMediaHandles, setSocialMediaHandles] = useState<TransformedSocialData[]>([]);
	const [schedulerList, setSchedulerList] = useState<SchedulerList[]>([]);
	const [communityGroupMaps, setCommunityGroupMaps] = useState<CommunityGroupMap[]>([]);

	/* ------------------------------------------------------------------ */
	/* Community & Group selection hook                                   */
	/* ------------------------------------------------------------------ */
	const communitySelection = useCommunitySelection({
		initialSourceId: '',
		limit: 10,
		sourecePlatform: 'DS',
		enabledApiCall: (isOpenScheduler && communityGroupMaps.length === 0) || clearCheked,
	});

	/* ------------------------------------------------------------------ */
	/* Derived selections                                                 */
	/* ------------------------------------------------------------------ */

	// Selected social handle IDs
	const checkedValues = getCheckedValues(filterSocialMedia);

	// Selected parent brands
	const checkedBrands = getCheckedBrands(filterSocialMedia);

	// Transformed brand list for analytics
	const transformedCheckedBrands = transformCheckedBrands(checkedBrands);

	/* ------------------------------------------------------------------ */
	/* Fetch schedules details                                            */
	/* ------------------------------------------------------------------ */
	const fetchSchedulesList = () => {
		getSchedulersListAPI()
			.then((res) => {
				if (res.code === 200) {
					setSchedulerList(res.data);
				}
			})
			.catch(() => {
				console.log('Something went wrong', 'while fetching the schedule lis.');
			});
	};

	/* ------------------------------------------------------------------ */
	/* Fetch existing social import details                               */
	/* ------------------------------------------------------------------ */
	const getImportDetails = useCallback(() => {
		setIsLoading(true);

		getSocialImportDetailsAPI()
			.then((response) => {
				const res = response.data;

				// Transform brand socials
				const transformMyBrand = transformMyBrandData(res?.brand_socials);
				const transformConsumerBrand = transformConsumerBrandSocials(
					res?.consumer_brand_socials,
				);

				setMyBrands(transformMyBrand);
				setConsumerBrand(transformConsumerBrand);

				// Merge all brands for "All" tab
				setAllBrands([...transformMyBrand, ...transformConsumerBrand]);
			})
			.catch((error: any) => {
				console.log('ERROR FROM GET BRAND LIST', error);
			})
			.finally(() => setIsLoading(false));

		// initial featch scheduled list
		fetchSchedulesList();
	}, []);

	// Initial load
	useEffect(() => {
		getImportDetails();
	}, [getImportDetails]);

	/* ------------------------------------------------------------------ */
	/* Trigger social import                                              */
	/* ------------------------------------------------------------------ */
	const socialImport = () => {
		const payload = {
			brand_id: brandId,
			social_ids: checkedValues ?? [],
			// community_ids: communitySelection.selectedCommunityIds ?? [],
			// loop_ids: communitySelection.selectedGroupIds ?? [],
			community_group_mapping: communitySelection.communityGroupMapping,
		};

		setIsLoadingImport(true);

		socialImportAPI(payload)
			.then((response) => {
				if (response.code === 200) {
					showNotification(
						'Videos are being imported',
						<>
							Your videos are being imported from your social handles.{' '}
							<Link
								href={router.generatePath(
									dashboardPagesMenu.curate.subMenu.dlSocialImport.path,
								)}
								className='text-white'>
								here
							</Link>
						</>,
					);
					router.push(
						`${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&status=processing`,
					);
					// Reset community and group selection after successful import
					setSelectedCommunityIds([]);
					setSelectedLoopIds([]);
					track('SocialimportInitiated', {
						import_brands: transformedCheckedBrands,
						total_brand_counts: transformedCheckedBrands?.length,
						...(communitySelection.selectedCommunityIds && {
							community: communitySelection.selectedCommunityIds,
						}),
						...(communitySelection.selectedGroupIds && {
							loop: communitySelection.selectedGroupIds,
						}),
					});
				}
			})
			.catch(() => {
				showNotification('Oops, something went wrong!', 'Failed to import social import');
			})
			.finally(() => setIsLoadingImport(false));
	};

	/* ------------------------------------------------------------------ */
	/* Fetch available social media handles                               */
	/* ------------------------------------------------------------------ */
	const handleSocialHandle = () => {
		setIsSocialLoading(true);

		getCurateSocialHandleAPI()
			.then((res) => {
				const transformedArray = transformSocialData(res.data);
				if (transformedArray) {
					setSocialMediaHandles(transformedArray);
					setIsOpenSocialMedia(true);
				}
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => setIsSocialLoading(false));
	};

	/* ------------------------------------------------------------------ */
	/* Selected parent handles for scheduler                              */
	/* ------------------------------------------------------------------ */
	// console.log("filterSocialMedia", filterSocialMedia)
	// const checkedParents = filterSocialMedia
	// 	.filter((parent) => parent.children?.some((child) => child.checked))
	// 	.map((parent) => {
	// 		const totalChildren = parent.children.length;
	// 		const checkedChildren = parent.children.filter((child) => child.checked).length;

	// 		return {
	// 			...parent,
	// 			checked: checkedChildren === totalChildren,
	// 			mixed: checkedChildren > 0 && checkedChildren < totalChildren,
	// 		};
	// 	});
	const checkedParents = filterSocialMedia
		.map((parent) => {
			// keep ONLY editable children
			const editableChildren = parent.children?.filter((child) => child.editable) ?? [];

			// remove parent if no editable children exist
			if (editableChildren.length === 0) return null;

			const checkedEditableChildren = editableChildren.filter((child) => child.checked);

			// remove parent if none of editable children are checked
			if (checkedEditableChildren.length === 0) return null;

			return {
				...parent,
				children: editableChildren, // ✅ non-editable removed
				checked: checkedEditableChildren.length === editableChildren.length,
				mixed:
					checkedEditableChildren.length > 0 &&
					checkedEditableChildren.length < editableChildren.length,
			};
		})
		.filter(Boolean);

	/* ------------------------------------------------------------------ */
	/* Preserve selected communities when scheduler closes                */
	/* ------------------------------------------------------------------ */
	useEffect(() => {
		if (!isOpenScheduler && communitySelection) {
			setCommunityGroupMaps(communitySelection.communityGroupMapping);
			setClearCheked(false);
		}
	}, [communitySelection, isOpenScheduler]);

	/* ------------------------------------------------------------------ */
	/* Loader state                                                       */
	/* ------------------------------------------------------------------ */
	if (isLoading) {
		return (
			<CardBody
				isScrollable
				className='text-center justify-content-center align-items-center d-flex'>
				<Spinner color='primary' />
			</CardBody>
		);
	}

	/* ------------------------------------------------------------------ */
	/* Render                                                             */
	/* ------------------------------------------------------------------ */
	return (
		<>
			{/* --------------------- Add consumer brand modal -------------------- */}
			<AddConsumer
				isOpenAddConsumer={isOpenAddConsumer}
				setIsOpenAddConsumer={setIsOpenAddConsumer}
				onResponse={(res) => res && getImportDetails()}
			/>

			{/* -------------------- Social media handle modal -------------------- */}
			<SocialMediaModal
				isOpen={isOpenSocialMedia}
				setIsOpen={setIsOpenSocialMedia}
				socialMediaHandles={socialMediaHandles}
				onResponse={() => getImportDetails()}
			/>

			{/* ------------------------- Scheduler drawer ------------------------- */}
			<SchedulerModal
				isOpen={isOpenScheduler}
				setIsOpen={setIsOpenScheduler}
				checkedParents={checkedParents}
				socialsData={allBrands as []}
				allBrands={allBrands}
				schedulerList={schedulerList}
				communitySelection={communitySelection}
				communityGroupMaps={communityGroupMaps}
				onResponse={() => {
					fetchSchedulesList();
					getImportDetails();
					setClearCheked(true);
				}}
				onCloseModal={() => {
					setClearCheked(true);
					communitySelection.resetSelection();
					getImportDetails();
				}}
				onUpdate={() => {
					fetchSchedulesList();
				}}
				onResetCommunityList={() => {
					setCommunityGroupMaps([]);
				}}
				importSource='social_import'
			/>

			{/* --------------------- Handles-in-use warning modal ------------------- */}
			<GenericModal
				config={modalConfigs.schedulerHandlesInUse}
				isOpen={openHandlesInUse}
				onClose={() => setOpenHandlesInUse(false)}
			/>

			{/* ---------------------  Social handle as per brand ---------------------- */}
			<CardBody isScrollable>
				{/* Tabs + content layout */}
				<div className='row h-100'>
					{/* Sidebar tabs */}
					<div className='col-lg-2 pe-4 position-relative border-end'>
						<div className='row gap-2 position-sticky top-0 d-block'>
							{Object.values(TABS).map((tab) => (
								<div key={tab} className='col-12'>
									<Button
										color={activeTab === tab ? 'info' : undefined}
										className='w-100 p-3 text-start px-2'
										isLight={activeTab === tab}
										onClick={() => setActiveTab(tab)}>
										{tab}
									</Button>
								</div>
							))}
						</div>
					</div>

					{/* Tab content */}
					<div className='col-lg-10 ps-4'>
						{activeTab === TABS.TAB1 && (
							<TreeCheckbox
								initialItems={allBrands}
								kind='allBrands'
								OnSetItems={setFilterSocialMedia}
								onClickAddBrandMedia={() => setIsOpenAddConsumer(true)}
								onClickAddSocialMedia={handleSocialHandle}
								isSocialLoading={isSocialLoading}
								removeCheked={clearCheked}
							/>
						)}

						{activeTab === TABS.TAB2 && (
							<TreeCheckbox
								initialItems={myBrands}
								kind='myBrand'
								OnSetItems={setFilterSocialMedia}
								onClickAddBrandMedia={() => setIsOpenAddConsumer(true)}
								onClickAddSocialMedia={handleSocialHandle}
								isSocialLoading={isSocialLoading}
								removeCheked={clearCheked}
							/>
						)}

						{activeTab === TABS.TAB3 && (
							<TreeCheckbox
								initialItems={consumerBrand}
								kind='consumerBrand'
								OnSetItems={setFilterSocialMedia}
								onClickAddBrandMedia={() => setIsOpenAddConsumer(true)}
								removeCheked={clearCheked}
							/>
						)}
					</div>
				</div>
			</CardBody>

			{/* ----------------- Footer actions (community and group selection) ---------------- */}
			<CardFooter className='border-top gap-3 align-items-start'>
				<ImportActionsFooter
					onSchedule={() => setIsOpenScheduler(true)}
					onImport={socialImport}
					isScheduleDisabled={
						// checkedParents.length > 0 &&
						// communitySelection.selectedCommunityIds.length === 0 ||
						!hasPermission('import', ['create', 'edit'], true)
					}
					scheduleButtonText={
						checkedParents.length === 0 && schedulerList?.length > 0
							? `Schedules(${schedulerList?.length})`
							: 'Schedule'
					}
					isImportDisabled={
						isLoadingImport ||
						checkedValues.length === 0 ||
						communitySelection.selectedCommunityIds.length === 0 ||
						!hasPermission('import', ['create', 'edit'], true)
					}
					isImportLoading={isLoadingImport}
					communitySelection={communitySelection}
					communityId={communityId}
					groupId={groupId}
				/>
			</CardFooter>
		</>
	);
};

export default ManageBrand;
