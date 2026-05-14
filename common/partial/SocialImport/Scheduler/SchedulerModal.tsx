import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import * as Yup from 'yup';
import { FieldArray, Form, Formik } from 'formik';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import showNotification from '@components/extras/showNotification';
import { getCurrentTimeZoneOption } from '@common/data/timeUtils';
import { useOptionsStore } from '@providers/store';
import GenericModal from '@components/GenericModal';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import { modalConfigs } from '@common/data/modalConfigs';
import { CommunityGroupMap } from '@common/partial/CommunityDropdown/type';
import {
	deleteSchedulerAPI,
	getSchedulerAPI,
	postSchedulerAPI,
	updateSchedulerAPI,
} from '@lib/api/scheduler';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import SchedulerCard from './SchedulerCard';
import { FormValues, PostFrequency, Scheduler, SchedulerList, PostFrequencyEdit } from './type';
import {
	capitalize,
	formatCommunityGroupLabel,
	mapSocialItemsToHandlesByBrand,
	mergeHandlesByBrand,
	buildBrandSocialPayload,
	formatTimeTo12Hour,
	mapPostingFrequency,
	parseTimeFrom12Hour,
	mapPostingFrequencyEdit,
	getUploadSource,
	getSourceLabel,
} from './functions';
import { TAuthorisationFormValues, TQueryParamsFormValues, TransformedBrandData } from '../type';
import schedulerMessages from './toastMsg';
import SchedulerHeader from './SchedulerHeader';
import RssFeedForm from './RssFeedField';
import SchedulerStatusToggle from './SchedulerStatusToggle';
import SchedulerHandleSelector from './SchedulerHandleSelector';
import SchedulerFormSection from './SchedulerFormSection';
import SchedulerNameField from './SchedulerNameField';
import SchedulerUrlDropdown from './SchedulerUrlDropdown';
import { initialQueryParamsValues } from '../QueryParameter';
import { initialAuthorisationValues } from '../Authorisation';

/* -------------------------------------------------------------------------- */
/* PROPS                                                                      */
/* -------------------------------------------------------------------------- */
interface Props {
	isOpen: boolean; // whether modal is open
	setIsOpen(val: boolean): void; // function to close modal
	checkedParents?: any; // pre-selected social items
	socialsData?: []; // raw social data to add handle dropdown
	allBrands?: TransformedBrandData[]; // list of all brands
	schedulerList?: SchedulerList[]; // already exist scheduler list
	communitySelection: any; // community and group dropdown hooks
	communityGroupMaps: CommunityGroupMap[]; // by default selected community and group
	onResponse: () => void; // notify parent component while create, delete
	onCloseModal: () => void; // notify parent component while close modal
	onUpdate: () => void; // notify parent component while update switch toggle from card
	onResetCommunityList?: () => void; // notify parent to reset community list when add new scheduler
	importSource: 'social_import' | 'direct_import' | 'clipit'; // to identify from which source scheduler modal is open, default is "social_import"
	parameterValues?: TQueryParamsFormValues;
	authValues?: TAuthorisationFormValues;
	selectedSource?: 'rss' | 'json' | 'xml'; // to identify which source is selected while open scheduler from direct import
	initialMapping?: Record<string, string>; // to set initial field mapping in field validation modal
	initialUrlValue?: string; // to set initial url value in field validation modal
	onSetSchedulerId?: (id: string) => void; // to set scheduler id in parent component while edit scheduler
}

// Get the user's current time zone for scheduling
const defaultTimeZone = getCurrentTimeZoneOption();

/**
 * Creates a new scheduler object
 * @param index - used to generate scheduler name
 * @returns Scheduler object
 */
const createNewScheduler = (index: number, existingCount?: number): Scheduler => ({
	id: crypto.randomUUID(),
	name: `Scheduler ${existingCount && existingCount > 0 ? existingCount + 1 : index + 1}`,
	rssUrl: '',
	status: true,
	handles: [],

	// Import
	importFrequency: 'daily',
	importDay: '',
	importTime: '11:00',
	importTimeZone: defaultTimeZone?.value ?? '',

	// Posting
	postingType: 'auto_publish',
	postFrequency: 'postDaily',
	postDay: '',
	postTime: '15:00',
	postTimeZone: defaultTimeZone?.value ?? '',
});

/**
 * Parse raw social data into a format suitable for the dropdown
 * @param data - raw socials array
 * @returns parsed array with brands and socials
 */
const parseSocialData = (data: any[] = []): any[] => {
	return data.map((item) => ({
		brand: {
			brandId: item.brandId,
			logo: item.logo,
			name: item.label,
			brandType: '',
		},
		socials: item.children
			// remove disabled (editable === false) because handle has been alredy submitted
			.filter((handle: any) => handle.editable)
			.map((handle: any) => ({
				socialId: handle.value,
				handle: handle.label,
				platform: handle.platform,
				disabled: false, // since we filtered already
				checked: handle.checked, // preserve checked state
			})),
	}));
};

/**
 * Scheduler Modal Drawer
 * ------------------------------------------------------------------
 * Scheduler Modal Drawer Sections:
 * - Clear Scheduler modal
 * - Posting change confirmation modal
 * - Delete scheduler confirmation modal
 * - Add Scheduler drawer
 */
const SchedulerModal: FC<Props> = ({
	isOpen,
	setIsOpen,
	checkedParents,
	socialsData,
	allBrands,
	schedulerList,
	communitySelection,
	communityGroupMaps,
	onResponse,
	onCloseModal,
	onUpdate,
	onResetCommunityList,
	importSource,
	parameterValues,
	authValues,
	selectedSource,
	initialMapping,
	initialUrlValue,
	onSetSchedulerId,
}) => {
	// Global brand state from store
	const brand = useOptionsStore((state) => state.brand);
	const { track } = useRudderEvents();

	/* ---------------------------------------------------------------------- */
	/* Local states                                                           */
	/* ---------------------------------------------------------------------- */
	const isDismissOnly = useRef(false);

	const scrollToEditForm = useCallback((node: HTMLDivElement | null) => {
		if (node) {
			setTimeout(() => {
				node.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}, 100);
		}
	}, []);
	const [socialItems, setSocialItems] = useState<any[]>([]);
	const [openDeleteScheduler, setOpenDeleteScheduler] = useState<{
		open: boolean;
		itemToDelete: any;
		name: string;
	}>({
		open: false,
		itemToDelete: null,
		name: '',
	});
	const [handlesByBrand, setHandlesByBrand] = useState<Record<number, string[]>>({});
	const [isRemoveLastHandle, isSetRemoveLastHandle] = useState(false);
	const [pendingRemove, setPendingRemove] = useState<{
		socialItems: any[];
		handlesByBrand: Record<number, string[]>;
	} | null>(null);
	const [isEditMode, setIsEditMode] = useState(false);
	const [showPostingConfirm, setShowPostingConfirm] = useState(false);
	const [originalPostingType, setOriginalPostingType] = useState<any | null>(null);
	const [isLoadingCreate, setIsLoadingCreate] = useState(false);
	const [isLoadingDelete, setIsLoadingDelete] = useState(false);
	const [isApiLoading, setIsApiLoading] = useState(false);
	const [isEditLoading, setIsEditLoading] = useState(false);
	const [initialFormikValues, setInitialFormikValues] = useState<FormValues>({
		schedulers: [],
	});
	const [schedulerId, setSchedulerId] = useState<any>('');
	const [communityGroupSelected, setCommunityGroupSelected] = useState<CommunityGroupMap[]>([]);
	const [payloadValues, setPayloadValues] = useState<any>([]);
	const [urlType, setUrlType] = useState<'rss' | 'json' | 'xml' | null>(null);
	const [queryParamsValues, setQueryParamsValues] = useState<TQueryParamsFormValues>();
	const [authorisationValues, setAuthorisationValues] = useState<TAuthorisationFormValues>();
	const [initialFieldMapping, setInitialFieldMapping] = useState({});
	const [fieldMapping, setFieldMapping] = useState<any>({});
	const [hasAuthorisationError, setHasAuthorisationError] = useState(false);
	const [hasQueryParamError, setHasQueryParamError] = useState(false);
	const [urlValue, setUrlValue] = useState('');

	// set initial mapping values from FileUploader.tsx
	useEffect(() => {
		setInitialFieldMapping(initialMapping ?? {});
	}, [initialMapping]);

	// Reset form and local states when modal is closed
	useEffect(() => {
		if (selectedSource && initialUrlValue) setUrlType(selectedSource as 'rss' | 'json' | 'xml');
		if (initialUrlValue) {
			setUrlValue(initialUrlValue);
		} else {
			setSocialItems([]);
			setInitialFormikValues({ schedulers: [] });
			setUrlType(null);
		}
	}, [selectedSource, initialUrlValue]);

	/* ---------------------------------------------------------------------- */
	/* Sync Authorization Values From Incoming Parameter Values               */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		const query = parameterValues?.query_params;

		if (!query?.size?.value || !(query?.page?.value || query?.offset?.value)) {
			setQueryParamsValues(queryParamsValues);
			return;
		}

		setQueryParamsValues(parameterValues);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [parameterValues]);

	// Sync Authorization Values From Incoming Authorization Values
	useEffect(() => {
		if (authValues) setAuthorisationValues(authValues);
	}, [authValues]);

	/* ---------------------------------------------------------------------- */
	/* Initialize Selected community from  + import in footer                 */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (communityGroupMaps) setCommunityGroupSelected(communityGroupMaps);
	}, [communityGroupMaps]);

	/* ---------------------------------------------------------------------- */
	/* Initialize socialItems + handlesByBrand                                */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (checkedParents?.length > 0) {
			// Set initial social items
			setSocialItems(checkedParents);

			// Build initial handlesByBrand from pre-selected children
			const nextHandlesByBrand = checkedParents.reduce(
				(acc: Record<number, string[]>, parent: any) => {
					// eslint-disable-next-line prefer-destructuring
					const brandId = parent?.brandId;

					if (!brandId || !parent?.children?.length) return acc;

					const checkedChildIds = parent?.children
						.filter((child: any) => child?.checked)
						.map((child: any) => child?.value);

					if (checkedChildIds?.length) {
						acc[brandId] = checkedChildIds;
					}

					return acc;
				},
				{},
			);

			setUrlType(urlType);

			setHandlesByBrand(nextHandlesByBrand);
		}
	}, [checkedParents, urlType]);

	/* ---------------------------------------------------------------------- */
	/* Prepare handles payload                                                */
	/* ---------------------------------------------------------------------- */

	let socialHandles: any[] = [];

	if (importSource === 'social_import') {
		// Map socialItems to handlesByBrand
		const socialMapped = mapSocialItemsToHandlesByBrand(socialItems);

		// Merge with local handlesByBrand state
		const finalHandlesByBrand = mergeHandlesByBrand(handlesByBrand, socialMapped);

		// Build API-ready payload
		socialHandles = buildBrandSocialPayload(finalHandlesByBrand);
	}

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const timeToMinutes = (time: string) => {
		const isAmPm = /AM|PM/i.test(time);

		let hours = 0;
		let minutes = 0;

		if (isAmPm) {
			const [timePart, modifier] = time.split(' ');
			// eslint-disable-next-line prefer-const
			let [h, m] = timePart.split(':').map(Number);

			if (modifier.toUpperCase() === 'PM' && h !== 12) {
				h += 12;
			}
			if (modifier.toUpperCase() === 'AM' && h === 12) {
				h = 0;
			}

			hours = h;
			minutes = m;
		} else {
			const [h, m] = time.split(':').map(Number);
			hours = h;
			minutes = m;
		}

		return hours * 60 + minutes;
	};

	/* ---------------------------------------------------------------------- */
	/* FORM VALIDATION SCHEMA                                                 */
	/* ---------------------------------------------------------------------- */
	const SchedulerSchema = Yup.object({
		schedulers: Yup.array().of(
			Yup.object({
				name: Yup.string()
					.required('Required')
					.min(3, 'Scheduler name must be between 3 to 24 characters.')
					.max(24, 'Scheduler name must be between 3 to 24 characters.')
					.matches(
						/^[A-Za-z0-9]+( [A-Za-z0-9]+)*$/,
						'Invalid scheduler name. space is  not allow ',
					),

				importDay: Yup.string().when('importFrequency', {
					is: 'daily',
					then: (schema) => schema.notRequired(),
					otherwise: (schema) => schema.required('Day is required'),
				}),

				importTime: Yup.string().required('Time is required'),

				importTimeZone: Yup.string().required('Time zone is required'),

				postDay: Yup.string().when(['postingType', 'postFrequency'], {
					is: (postingType: any, postFrequency: any) =>
						postingType === 'scheduled' && postFrequency !== 'postDaily',
					then: (schema) => schema.required('Day is required'),
					otherwise: (schema) => schema.notRequired(),
				}),

				postTime: Yup.string().test(
					'min-4-hours-gap',
					'Post time must be at least 4 hours after import time',
					// eslint-disable-next-line func-names
					function (postTime) {
						const { importTime, postingType, importDay, postDay, importFrequency } =
							// eslint-disable-next-line react/no-this-in-sfc
							this.parent;

						if (postingType !== 'scheduled') return true;
						if (!importTime || !postTime) return true;

						// If not daily and days are different → skip validation
						if (importFrequency !== 'daily' && importDay !== postDay) {
							return true;
						}

						const importMinutes = timeToMinutes(importTime);
						let postMinutes = timeToMinutes(postTime);

						// Handle next-day scenario
						if (postMinutes < importMinutes) {
							postMinutes += 24 * 60; // add 24 hours
						}

						return postMinutes - importMinutes >= 240;
					},
				),

				postTimeZone: Yup.string().when('postingType', {
					is: 'scheduled',
					then: (schema) => schema.required('Time zone is required'),
					otherwise: (schema) => schema.notRequired(),
				}),
			}),
		),
	});

	const schedulerEvent = (
		eventName: string,
		schedulerName: string,
		rest?: Record<string, any>,
	) => {
		track(eventName, {
			scheduler_name: schedulerName,
			source_type: importSource,
			...rest,
		});
	};

	/* ---------------------------------------------------------------------- */
	/* FORM SUBMIT HANDLER                                                    */
	/* ---------------------------------------------------------------------- */
	const handleSubmit = async (values: FormValues) => {
		if (isEditMode && originalPostingType?.postingType !== values.schedulers[0]?.postingType) {
			setPayloadValues(values);
			setShowPostingConfirm(true);
			return;
		}

		const scheduler = values.schedulers[0];

		// Build import frequency object
		const frequency = {
			frequency_type: scheduler.importFrequency,
			time_to_run: formatTimeTo12Hour(scheduler.importTime),
			time_zone: scheduler.importTimeZone,

			...(scheduler.importFrequency === 'hourly' &&
				scheduler.importDay && {
					interval_hours: scheduler.importDay,
				}),

			...(scheduler.importFrequency === 'weekly' && {
				day_of_week: scheduler.importDay,
			}),

			...(scheduler.importFrequency === 'monthly' && {
				day_of_month: scheduler.importDay,
			}),
		};

		// Build posting schedule object
		const posting = {
			posting_type: scheduler.postingType,

			...(scheduler.postingType === 'scheduled' && {
				frequency: {
					frequency_type: mapPostingFrequency(scheduler.postFrequency as PostFrequency),
					time_to_run: formatTimeTo12Hour(scheduler.postTime ?? ''),
					time_zone: scheduler.postTimeZone,

					...(scheduler.postFrequency === 'postDaily' &&
						scheduler.postDay && {
							interval_hours: scheduler.postDay,
						}),

					...(scheduler.postFrequency === 'postWeekly' && {
						day_of_week: scheduler.postDay,
					}),

					...(scheduler.postFrequency === 'postMonthly' && {
						day_of_month: scheduler.postDay,
					}),
				},
			}),
		};

		const importConfig = {
			direct_import: {
				url: urlValue,
				orientation: 'both',
				...(authorisationValues?.is_authorisation_available && {
					authorization:
						authorisationValues?.authorization?.type === 'bearer'
							? {
									type: authorisationValues?.authorization?.type,
									token: authorisationValues?.authorization?.token,
								}
							: {
									type: authorisationValues?.authorization?.type,
									username: authorisationValues?.authorization?.username,
									password: authorisationValues?.authorization?.password,
								},
				}),
				field_mapping: Object.keys(initialFieldMapping).length
					? initialFieldMapping
					: fieldMapping,
				is_query_available: queryParamsValues?.is_query_available,
				is_authorization_available: authorisationValues?.is_authorisation_available,
				is_field_mapping_available: true,
				...(queryParamsValues?.is_query_available && {
					query_params: queryParamsValues?.query_params,
				}),
			},
		};

		const apiSource = getUploadSource(urlType ?? 'rss');

		// Build final API payload
		const payload = {
			brand_id: brand?.brand_id,
			title: scheduler.name,
			status: scheduler.status ? 'active' : 'disabled',
			community_group_mapping: communitySelection.communityGroupMapping,
			frequency,
			posting,
			...(importSource === 'social_import' && {
				source: 'social_import',
				import_config: {
					socials: socialHandles,
				},
			}),
			...(importSource === 'direct_import' && {
				source: apiSource,
				import_config: importConfig,
			}),
			imported_by: useOptionsStore?.getState()?.user?.email,
		};

		setIsLoadingCreate(true);
		try {
			const res = isEditMode
				? await updateSchedulerAPI(payload, schedulerId)
				: await postSchedulerAPI(payload);

			if (isEditMode ? res.code !== 200 : res.code !== 201) {
				schedulerEvent(
					isEditMode ? 'SchedulerUpdateFailed' : 'SchedulerCreationFailed',
					payload.title,
				);
				showNotification('Failed!', "Couldn't save the scheduler. Please try again.");
				return;
			}

			if (res.code === 201 || res.code === 200) {
				schedulerEvent(
					isEditMode ? 'SchedulerUpdated' : 'SchedulerCreated',
					payload.title,
					{ scheduler_id: res.data.scheduler_id },
				);
				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
						{isEditMode
							? `${scheduler.name} updated successfully.`
							: `${scheduler.name} created successfully.`}
					</>,
					'',
				);
				// communitySelection.resetSelection();
				setIsOpen(false);
				setSocialItems([]);
				setUrlType(null);
				setQueryParamsValues(initialQueryParamsValues);
				setAuthorisationValues(initialAuthorisationValues);
				onResponse();
			} else {
				showNotification(schedulerMessages.schedulerActions.create.failed, '');
			}
		} catch {
			// showNotification(schedulerMessages.schedulerActions.create.failed, '');
			schedulerEvent(
				isEditMode ? 'SchedulerUpdateFailed' : 'SchedulerCreationFailed',
				payload.title,
			);
		} finally {
			setIsLoadingCreate(false);
			setIsEditMode(false);
		}
	};

	/* -------------------------------------------------------------------------- */
	/* HANDLE EDIT SCHEDULER                                                      */
	/* - Fetch scheduler details by ID                                            */
	/* - Populate form values for edit mode                                      */
	/* - Pre-fill socials, posting, and import configuration                      */
	/* -------------------------------------------------------------------------- */
	const handleEdit = (
		id: string | number, // id only
	) => {
		if (!id) return;

		onSetSchedulerId?.(id as string);
		setSchedulerId(id);
		setIsEditLoading(true);

		// Clear previous scheduler's data immediately to prevent stale flash
		setSocialItems([]);
		setHandlesByBrand({});
		setInitialFormikValues({ schedulers: [] });

		// Reset only the selection state (not communities list/config)
		// so previous scheduler's communities don't persist in the dropdown
		communitySelection.setSelectedCommunityIds([]);
		communitySelection.setSelectedGroupIds([]);
		communitySelection.setSelectedCommunityGroups([]);

		getSchedulerAPI({ schedule_id: id })
			.then((res) => {
				if (res.code !== 200) return;

				const schedulerData = res.data;

				// Enable edit mode
				setIsEditMode(true);

				// Preserve original posting type
				setOriginalPostingType({
					postingType: schedulerData?.posting?.posting_type,
				});

				// Prepare scheduler object
				const scheduler = {
					name: schedulerData?.title,
					status: schedulerData?.status === 'active',
					importFrequency: schedulerData?.frequency?.frequency_type,
					importDay:
						schedulerData?.frequency?.interval_hours ??
						schedulerData?.frequency?.day_of_week ??
						schedulerData?.frequency?.day_of_month,
					importTime: parseTimeFrom12Hour(schedulerData?.frequency?.time_to_run),
					importTimeZone: schedulerData?.frequency?.time_zone,
					postingType: schedulerData?.posting?.posting_type,
					postFrequency: mapPostingFrequencyEdit(
						schedulerData?.posting?.frequency?.frequency_type as PostFrequencyEdit,
					),
					postDay:
						schedulerData?.posting?.frequency?.interval_hours ??
						schedulerData?.posting?.frequency?.day_of_week ??
						schedulerData?.posting?.frequency?.day_of_month,
					postTime: parseTimeFrom12Hour(schedulerData?.posting?.frequency?.time_to_run),
					postTimeZone: schedulerData?.posting?.frequency?.time_zone,
				};

				// Prepare socials
				const nextSocialItems = schedulerData?.socials?.map((social: any) => ({
					kind: 'my brand',
					value: social?.brand?.name,
					label: social?.brand?.name,
					brandId: social?.brand?.brand_id,
					logo: social?.brand?.logo,
					checked: true,
					handle: social?.brand?.handle,
					children: social?.social_data?.map((s: any) => ({
						value: s.social_id,
						label: s.handle,
						platform: s.platform,
						checked: true,
						editable: true,
					})),
				}));

				const source = getSourceLabel(schedulerData?.source);

				const nextRssItems: any = [
					{
						value: schedulerData?.direct_import?.url,
						label: `${source} Feed`,
						kind: source,
						children: [],
					},
				];

				if (importSource === 'social_import') {
					setSocialItems(nextSocialItems ?? []);
				} else {
					setSocialItems(nextRssItems ?? []);
					setUrlType(source);
					setQueryParamsValues({
						is_query_available:
							schedulerData?.direct_import?.is_query_available ?? false,
						query_params: schedulerData?.direct_import?.query_params,
					});
					setAuthorisationValues({
						is_authorisation_available:
							schedulerData?.direct_import?.is_authorization_available ?? false,
						authorization: schedulerData?.direct_import?.authorization,
					});
					setInitialFieldMapping(schedulerData?.direct_import?.field_mapping);
					setUrlValue(schedulerData?.direct_import?.url);
				}

				// ✅ Update Formik values
				setInitialFormikValues({
					// @ts-ignore
					schedulers: [scheduler],
				});

				const transformedCommunityGroups =
					schedulerData?.community_group_mapping?.map((community: any) => ({
						community_id: community.id,
						group_id: community.groups?.map((group: any) => group.id) ?? [],
					})) ?? [];

				setCommunityGroupSelected(transformedCommunityGroups);

				// Directly set community/group IDs on the selection hook
				// so the dropdown reflects this scheduler's selections immediately
				const communityIds = transformedCommunityGroups.map(
					(item: CommunityGroupMap) => item.community_id,
				);
				const groupIds = transformedCommunityGroups.flatMap(
					(item: CommunityGroupMap) => item.group_id,
				);
				communitySelection.setSelectedCommunityIds(communityIds);
				communitySelection.setSelectedGroupIds(groupIds);
			})
			.catch((err) => {
				console.error('Failed to fetch scheduler', err);
			})
			.finally(() => {
				setIsEditLoading(false);
			});
	};

	/* ---------------------------------------------------------------------- */
	/* HANDLE DELETE SCHEDULER                                                */
	/* ---------------------------------------------------------------------- */
	const handleDeleteScheduler = (id: string, name: string) => {
		setIsLoadingDelete(true);
		deleteSchedulerAPI({ schedule_id: id })
			.then(({ code }) => {
				if (code !== 200) {
					// TODO: [Tracking] - Add tracking event for scheduler delete failure
					showNotification('Failed!', "Couldn't delete the scheduler. Please try again.");
					return;
				}

				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' /> {name}{' '}
						deleted successfully.
					</>,
					'',
				);
				setOpenDeleteScheduler({ open: false, itemToDelete: null, name: '' });
				setSchedulerId('');
				setIsEditMode(false);
				setSocialItems([]);
				setHandlesByBrand({});
				setInitialFormikValues({ schedulers: [] });
				onUpdate();
				track('SchedulerDeleted', {
					scheduler_id: id,
					scheduler_name: name,
					source_type: importSource,
				});
			})
			.catch(() => {
				showNotification(schedulerMessages.schedulerActions.delete.failed, '');
			})
			.finally(() => {
				setIsLoadingDelete(false);
			});
	};

	/* ---------------------------------------------------------------------- */
	/* HANDLE MODAL CLOSE                                                     */
	/* ---------------------------------------------------------------------- */
	const handleClose = () => {
		setIsOpen(false);
		setIsEditMode(false);
		setHandlesByBrand({});
		setSocialItems([]);
		setInitialFormikValues({ schedulers: [] });
		onCloseModal();
		setUrlType(null);
		setQueryParamsValues(initialQueryParamsValues);
		setAuthorisationValues(initialAuthorisationValues);
		setInitialFieldMapping({});
		setFieldMapping({});
	};

	/* ---------------------------------------------------------------------- */
	/* Handles updates when scheduler social items (handles) are changed.     */
	/* @param items - Updated scheduler items from SchedulerItem component    */
	/* ---------------------------------------------------------------------- */
	const handleSchedulerItemsChange = (items: any[]) => {
		// STEP 1: detect LAST item removal
		const isLastItem =
			socialItems.length === 1 &&
			Object.keys(handlesByBrand).length === 1 &&
			items.every((item: any) => !item.children?.some((child: any) => child.checked));

		if (isLastItem && !isEditMode) {
			// stop here – ask confirmation
			setPendingRemove({
				socialItems: [],
				handlesByBrand: {},
			});
			isSetRemoveLastHandle(true);
			return; // do NOT update state yet
		}

		// 🟢 STEP 2: normal flow (not last item)
		const filteredItems = items.filter((item: any) =>
			item.children?.some((child: any) => child.checked),
		);

		setSocialItems((prev) => {
			if (JSON.stringify(prev) === JSON.stringify(filteredItems)) {
				return prev;
			}
			return filteredItems;
		});

		// Update handlesByBrand based on checked children
		setHandlesByBrand((prev) => {
			const next: Record<number, string[]> = { ...prev };

			items.forEach((item: any) => {
				// eslint-disable-next-line prefer-destructuring
				const brandId = item.brandId;
				if (!brandId) return;

				const checkedChildIds =
					item.children?.filter((c: any) => c.checked).map((c: any) => c.value) || [];

				if (checkedChildIds.length === 0) {
					// remove brand if no checked children
					delete next[brandId];
				} else {
					// update brand with checked children
					next[brandId] = checkedChildIds;
				}
			});

			return next;
		});
	};

	/* ---------------------------------------------------------------------- */
	/* SET INITIAL FORMIK VALUES SOCIAL IMPORT                                */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (isOpen) {
			setInitialFormikValues((prev) => {
				if (prev.schedulers.length) return prev;

				if (checkedParents?.length > 0 || schedulerList?.length === 0) {
					return {
						schedulers: [createNewScheduler(0, schedulerList?.length ?? 0)],
					};
				}

				return { schedulers: [] };
			});
		} else {
			if (!isDismissOnly.current) {
				setSocialItems([]);
				setHandlesByBrand({});
				setInitialFormikValues({ schedulers: [] });
			}
			isDismissOnly.current = false;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen]);

	/* ---------------------------------------------------------------------- */
	/* Update allBrands based on checked children inside socialItems          */
	/* ---------------------------------------------------------------------- */
	const updatedAllBrands = allBrands?.map((brandItem) => {
		// 1️⃣ Find matching brand from socialItems using brandId
		const matchedBrand = socialItems.find((item) => item.brandId === brandItem.brandId);

		// If no matching brand found, return original brand
		if (!matchedBrand) return brandItem;

		// 2️⃣ Get all checked child IDs from matched brand
		const selectedChildIds = matchedBrand.children
			.filter((child: any) => child.checked) // only checked children
			.map((child: any) => child.value); // extract their IDs

		// 3️⃣ Update children in allBrands
		const updatedChildren = brandItem.children.map((child) => {
			// If child exists in selected list → mark checked true
			if (selectedChildIds.includes(child.value)) {
				return { ...child, checked: true };
			}
			return child;
		});

		// 4️⃣ Calculate total & checked count for parent state
		const total = updatedChildren.length;
		const checkedCount = updatedChildren.filter((c) => c.checked).length;

		// 5️⃣ Return updated parent with recalculated checked & mixed state
		return {
			...brandItem,
			children: updatedChildren,
			checked: checkedCount === total, // true if all children checked
			mixed: checkedCount > 0 && checkedCount < total, // true if partially checked
		};
	});

	// 6️⃣ Check if ALL brands and ALL their children are checked
	const isAllChecked = updatedAllBrands?.every((brandItem) =>
		brandItem.children.every((child) => child.checked),
	);

	/* ---------------------------------------------------------------------- */
	/* RENDER MODAL                                                           */
	/* ---------------------------------------------------------------------- */
	return (
		<>
			{/* --------------------- Clear Scheduler modal -------------------- */}
			<GenericModal
				isOpen={isRemoveLastHandle}
				config={modalConfigs.clearScheduler}
				onClose={() => {
					isSetRemoveLastHandle(false);
				}}
				onProceed={() => {
					// remove selected social handles
					if (pendingRemove) {
						setSocialItems(pendingRemove.socialItems);
						setHandlesByBrand(pendingRemove.handlesByBrand);
					}

					setPendingRemove(null);
					isSetRemoveLastHandle(false);
				}}
			/>

			{/* ----------------- Posting change confirmation modal ---------------- */}
			<GenericModal
				isOpen={showPostingConfirm}
				config={modalConfigs.postingChanges}
				onClose={() => {
					setShowPostingConfirm(false);
				}}
				onProceed={async () => {
					const scheduler = payloadValues?.schedulers[0];

					// Build import frequency object
					const frequency = {
						frequency_type: scheduler.importFrequency,
						time_to_run: formatTimeTo12Hour(scheduler.importTime),
						time_zone: scheduler.importTimeZone,

						...(scheduler.importFrequency === 'hourly' &&
							scheduler.importDay && {
								interval_hours: scheduler.importDay,
							}),

						...(scheduler.importFrequency === 'weekly' && {
							day_of_week: scheduler.importDay,
						}),

						...(scheduler.importFrequency === 'monthly' && {
							day_of_month: scheduler.importDay,
						}),
					};

					// Build posting schedule object
					const posting = {
						posting_type: scheduler.postingType,

						...(scheduler.postingType === 'scheduled' && {
							frequency: {
								frequency_type: mapPostingFrequency(
									scheduler.postFrequency as PostFrequency,
								),
								time_to_run: formatTimeTo12Hour(scheduler.postTime ?? ''),
								time_zone: scheduler.postTimeZone,

								...(scheduler.postFrequency === 'postDaily' &&
									scheduler.postDay && {
										interval_hours: scheduler.postDay,
									}),

								...(scheduler.postFrequency === 'postWeekly' && {
									day_of_week: scheduler.postDay,
								}),

								...(scheduler.postFrequency === 'postMonthly' && {
									day_of_month: scheduler.postDay,
								}),
							},
						}),
					};

					const importConfig = {
						direct_import: {
							url: urlValue,
							orientation: 'both',
							...(authorisationValues?.is_authorisation_available && {
								authorization:
									authorisationValues?.authorization?.type === 'bearer'
										? {
												type: authorisationValues?.authorization?.type,
												token: authorisationValues?.authorization?.token,
											}
										: {
												type: authorisationValues?.authorization?.type,
												username:
													authorisationValues?.authorization?.username,
												password:
													authorisationValues?.authorization?.password,
											},
							}),
							field_mapping: Object.keys(initialFieldMapping).length
								? initialFieldMapping
								: fieldMapping,
							is_query_available: queryParamsValues?.is_query_available,
							is_authorization_available:
								authorisationValues?.is_authorisation_available,
							is_field_mapping_available: true,
							...(queryParamsValues?.is_query_available && {
								query_params: queryParamsValues?.query_params,
							}),
						},
					};

					const apiSource = getUploadSource(urlType ?? 'rss');

					const payload = {
						brand_id: brand?.brand_id,
						title: scheduler.name,
						status: scheduler.status ? 'active' : 'disabled',
						community_group_mapping: communitySelection.communityGroupMapping,
						frequency,
						posting,
						...(importSource === 'social_import' && {
							source: 'social_import',
							import_config: {
								socials: socialHandles,
							},
						}),
						...(importSource === 'direct_import' && {
							source: apiSource,
							import_config: importConfig,
						}),
						imported_by: useOptionsStore?.getState()?.user?.email,
					};

					setIsLoadingCreate(true);
					try {
						const res = await updateSchedulerAPI(payload, schedulerId);

						if (res.code === 201 || res.code === 200) {
							showNotification(
								<>
									<Icon icon='Check' color='success' size='lg' className='me-2' />
									{scheduler.name} updated successfully.
								</>,
								'',
							);
							communitySelection.resetSelection();
							setIsOpen(false);
							setSocialItems([]);
							onResponse();
							setQueryParamsValues(initialQueryParamsValues);
							setAuthorisationValues(initialAuthorisationValues);
							setUrlType(null);
						} else {
							showNotification(schedulerMessages.schedulerActions.edit.failed, '');
						}
					} catch {
						showNotification(schedulerMessages.schedulerActions.edit.failed, '');
					} finally {
						setIsLoadingCreate(false);
						setShowPostingConfirm(false);
					}
				}}
				isLoading={isLoadingCreate}
			/>

			{/* ----------------- Delete scheduler confirmation modal ---------------- */}
			<GenericModal
				isOpen={openDeleteScheduler.open}
				config={modalConfigs.deleteScheduler}
				items={{
					id: openDeleteScheduler?.itemToDelete,
				}}
				isLoading={isLoadingDelete}
				onClose={() =>
					setOpenDeleteScheduler({ open: false, itemToDelete: null, name: '' })
				}
				onProceed={(id: any) => handleDeleteScheduler(id, openDeleteScheduler.name)}
			/>

			{/* --------------------- Add Scheduler drawer -------------------- */}
			<OffCanvas
				setOpen={setIsOpen}
				isOpen={isOpen}
				titleId='scheduler'
				isBodyScroll
				placement='end'
				customWidth='720px'>
				<OffCanvasHeader
					setOpen={() => {
						isDismissOnly.current = true;
						handleClose();
					}}>
					<OffCanvasTitle id='scheduler' className='fw-semibold'>
						Scheduler
						<p className='small fs-12px text-gray-600 fw-normal'>
							Auto import new video posts from your social accounts into communities
							and groups on schedule.
						</p>
					</OffCanvasTitle>
				</OffCanvasHeader>
				<OffCanvasBody className='scheduler overflow-x-hidden'>
					<Formik
						initialValues={initialFormikValues}
						validationSchema={SchedulerSchema}
						enableReinitialize
						validateOnChange
						validateOnBlur
						onSubmit={handleSubmit}>
						{({ values, setFieldValue, errors }) => (
							<Form>
								<FieldArray name='schedulers'>
									{({ push }) => (
										<>
											{/* Header + Add Scheduler Button */}
											<SchedulerHeader
												isAllChecked={isAllChecked}
												schedulersLength={values.schedulers.length}
												onAddScheduler={() => {
													setSocialItems([]);
													setInitialFormikValues({ schedulers: [] });
													setUrlType(null);
													onResetCommunityList?.();

													const newIndex = values.schedulers.length;

													push(
														createNewScheduler(
															newIndex +
																(schedulerList &&
																schedulerList.length
																	? schedulerList.length
																	: 0),
														),
													);
												}}
											/>

											{/* Dynamic Scheduler Items (new scheduler only, not edit mode) */}
											{!isEditMode &&
												values.schedulers.map((scheduler, index) => {
													return (
														<div
															className='border p-3 border-gray-300 border-radius-12 mb-3'
															key={scheduler.id}>
															<div>
																<div className='d-flex justify-content-between w-100'>
																	{/* Active and Deactive scheduler */}
																	<SchedulerStatusToggle
																		index={index}
																		name={scheduler.name}
																		checked={
																			values.schedulers[index]
																				.status
																		}
																		setFieldValue={
																			setFieldValue
																		}
																	/>

																	{/* Social handle filer as per brand only for social import */}
																	{importSource ===
																		'social_import' && (
																		<SchedulerHandleSelector
																			socialsData={parseSocialData(
																				socialsData,
																			)}
																			handlesByBrand={
																				handlesByBrand
																			}
																			setHandlesByBrand={
																				setHandlesByBrand
																			}
																			setSocialItems={
																				setSocialItems
																			}
																			allBrands={allBrands}
																			isEditMode={isEditMode}
																			setPendingRemove={
																				setPendingRemove
																			}
																			isSetRemoveLastHandle={
																				isSetRemoveLastHandle
																			}
																			isAllChecked={
																				isAllChecked
																			}
																		/>
																	)}

																	{/* Dropdown items only for Direct Import */}
																	{importSource ===
																		'direct_import' &&
																		!urlType && (
																			<SchedulerUrlDropdown
																				setUrlType={
																					setUrlType
																				}
																			/>
																		)}
																</div>
															</div>

															{/* RSS Url from only for Direct Import */}
															{importSource === 'direct_import' &&
																urlType && (
																	<>
																		{/*  Scheduler name input  */}
																		<SchedulerNameField
																			index={index}
																			isEditMode={isEditMode}
																			initialName={
																				// eslint-disable-next-line no-unsafe-optional-chaining
																				initialFormikValues
																					?.schedulers[0]
																					?.name
																			}
																		/>
																		{/*  RSS form  */}
																		<RssFeedForm
																			urlType={urlType}
																			onFieldValue={(value) =>
																				setUrlValue(value)
																			}
																			onSubmit={(val) => {
																				setSocialItems(val);
																			}}
																			onCancel={() => {
																				setUrlType(null);
																				setSocialItems([]);
																			}}
																			socialItems={
																				socialItems
																			}
																			setFieldMapping={
																				setFieldMapping
																			}
																			onQueryParameterValues={(
																				valParam,
																			) =>
																				setQueryParamsValues(
																					valParam,
																				)
																			}
																			initialParameterValues={
																				queryParamsValues
																			}
																			onAuthValues={(
																				authVal,
																			) =>
																				setAuthorisationValues(
																					authVal,
																				)
																			}
																			initialAuthValues={
																				authorisationValues
																			}
																			initialFieldMapping={
																				initialFieldMapping
																			}
																			onHasAuthorisationError={(
																				hasError,
																			) =>
																				setHasAuthorisationError(
																					hasError,
																				)
																			}
																			onHasQueryParamError={(
																				hasError,
																			) =>
																				setHasQueryParamError(
																					hasError,
																				)
																			}
																			onIsApiLoading={
																				setIsApiLoading
																			}
																		/>
																	</>
																)}

															{/* Scheduler Items */}
															{socialItems &&
																socialItems.length > 0 && (
																	<SchedulerFormSection
																		index={index}
																		initialName={
																			initialFormikValues
																				?.schedulers[0]
																				?.name
																		}
																		socialItems={socialItems}
																		onSetItems={(items) => {
																			if (
																				importSource ===
																				'social_import'
																			) {
																				handleSchedulerItemsChange(
																					items,
																				);
																			}
																		}}
																		communitySelection={
																			communitySelection
																		}
																		communityGroupMaps={
																			communityGroupSelected
																		}
																		isEditMode={isEditMode}
																		isRemoveLastHandle={
																			isRemoveLastHandle
																		}
																		errors={errors}
																		isLoadingCreate={
																			isLoadingCreate
																		}
																		isApiLoading={isApiLoading}
																		setIsEditMode={
																			setIsEditMode
																		}
																		setSocialItems={
																			setSocialItems
																		}
																		setHandlesByBrand={
																			setHandlesByBrand
																		}
																		setInitialFormikValues={
																			setInitialFormikValues
																		}
																		checkedParents={
																			checkedParents
																		}
																		schedulerList={
																			schedulerList
																		}
																		handleClose={handleClose}
																		importSource={importSource}
																		hasAuthorisationError={
																			hasAuthorisationError
																		}
																		hasQueryParamError={
																			hasQueryParamError
																		}
																	/>
																)}
														</div>
													);
												})}

											{/* Render existing Scheduler Cards (with inline edit) */}
											{checkedParents?.length === 0 &&
												schedulerList?.map((item) => {
													// If this card is being edited, render the edit form in-place
													if (isEditMode && item.id === schedulerId) {
														// Show loading placeholder while fetching scheduler data
														if (
															isEditLoading ||
															values.schedulers.length === 0
														) {
															return (
																<div
																	key={`edit-loading-${item.id}`}
																	className='border p-3 border-gray-300 border-radius-12 d-flex justify-content-center align-items-center py-5'>
																	<Spinner color='primary' />
																</div>
															);
														}
														return values.schedulers.map(
															(scheduler, index) => (
																<div
																	ref={scrollToEditForm}
																	key={`edit-${item.id}`}
																	className='border p-3 border-gray-300 border-radius-12 mb-4'>
																	<div key={scheduler.id}>
																		<div className='d-flex justify-content-between w-100'>
																			<SchedulerStatusToggle
																				index={index}
																				name={
																					scheduler.name
																				}
																				checked={
																					values
																						.schedulers[
																						index
																					].status
																				}
																				setFieldValue={
																					setFieldValue
																				}
																			/>
																			<div>
																				{/* Social Handles Selector Dropdown */}
																				{importSource ===
																					'social_import' && (
																					<SchedulerHandleSelector
																						socialsData={parseSocialData(
																							socialsData,
																						)}
																						handlesByBrand={
																							handlesByBrand
																						}
																						setHandlesByBrand={
																							setHandlesByBrand
																						}
																						setSocialItems={
																							setSocialItems
																						}
																						allBrands={
																							allBrands
																						}
																						isEditMode={
																							isEditMode
																						}
																						setPendingRemove={
																							setPendingRemove
																						}
																						isSetRemoveLastHandle={
																							isSetRemoveLastHandle
																						}
																						isAllChecked={
																							isAllChecked
																						}
																					/>
																				)}
																			</div>
																		</div>
																	</div>

																	{/* RSS Url from only for Direct Import */}
																	{importSource ===
																		'direct_import' &&
																		isEditMode &&
																		urlType && (
																			<>
																				{/*  Scheduler name input  */}
																				<SchedulerNameField
																					index={index}
																					isEditMode={
																						isEditMode
																					}
																					initialName={
																						initialFormikValues
																							?.schedulers[0]
																							?.name
																					}
																				/>
																				{/*  RSS form  */}
																				<RssFeedForm
																					isEditMode={
																						isEditMode
																					}
																					urlType={
																						urlType
																					}
																					onFieldValue={(
																						value,
																					) =>
																						setUrlValue(
																							value,
																						)
																					}
																					onSubmit={(
																						val,
																					) => {
																						setSocialItems(
																							val,
																						);
																					}}
																					onCancel={() => {
																						setUrlType(
																							'rss',
																						);
																						setSocialItems(
																							[],
																						);
																					}}
																					socialItems={
																						socialItems
																					}
																					setFieldMapping={
																						setFieldMapping
																					}
																					onQueryParameterValues={(
																						valParam,
																					) =>
																						setQueryParamsValues(
																							valParam,
																						)
																					}
																					initialParameterValues={
																						queryParamsValues
																					}
																					onAuthValues={(
																						authVal,
																					) =>
																						setAuthorisationValues(
																							authVal,
																						)
																					}
																					initialAuthValues={
																						authorisationValues
																					}
																					initialFieldMapping={
																						initialFieldMapping
																					}
																					onIsApiLoading={
																						setIsApiLoading
																					}
																				/>
																			</>
																		)}

																	{/* Scheduler Items */}
																	{socialItems &&
																		socialItems.length > 0 && (
																			<SchedulerFormSection
																				index={index}
																				initialName={
																					initialFormikValues
																						?.schedulers[0]
																						?.name
																				}
																				socialItems={
																					socialItems
																				}
																				onSetItems={(
																					items,
																				) => {
																					if (
																						importSource ===
																						'social_import'
																					) {
																						handleSchedulerItemsChange(
																							items,
																						);
																					}
																				}}
																				communitySelection={
																					communitySelection
																				}
																				communityGroupMaps={
																					communityGroupSelected
																				}
																				isEditMode={
																					isEditMode
																				}
																				isRemoveLastHandle={
																					isRemoveLastHandle
																				}
																				errors={errors}
																				isLoadingCreate={
																					isLoadingCreate
																				}
																				setIsEditMode={
																					setIsEditMode
																				}
																				setSocialItems={
																					setSocialItems
																				}
																				setHandlesByBrand={
																					setHandlesByBrand
																				}
																				setInitialFormikValues={
																					setInitialFormikValues
																				}
																				checkedParents={
																					checkedParents
																				}
																				schedulerList={
																					schedulerList
																				}
																				handleClose={
																					handleClose
																				}
																				importSource={
																					importSource
																				}
																				hasAuthorisationError={
																					hasAuthorisationError
																				}
																				hasQueryParamError={
																					hasQueryParamError
																				}
																			/>
																		)}
																</div>
															),
														);
													}

													// Otherwise render the normal card
													return (
														<SchedulerCard
															key={item.id}
															importSource={importSource}
															id={`scheduler-${item.id}`}
															title={item.title}
															source={item.source}
															enabled={item.status === 'active'}
															onToggle={(checked) => {
																const payload = {
																	status: checked
																		? 'active'
																		: 'disabled',
																};
																updateSchedulerAPI(payload, item.id)
																	.then((res) => {
																		if (res.code === 200) {
																			showNotification(
																				<>
																					<Icon
																						icon='Check'
																						color='success'
																						size='lg'
																						className='me-2'
																					/>{' '}
																					{item.title} is{' '}
																					{checked
																						? 'active. Imports and posting will resume as scheduled.'
																						: 'turned off. Imports and posting are paused'}
																				</>,
																				'',
																			);
																			onUpdate();
																		}
																	})
																	.catch(() => {});
															}}
															onEdit={() => handleEdit(item.id)}
															onDelete={() =>
																setOpenDeleteScheduler({
																	open: true,
																	itemToDelete: item.id,
																	name: item.title,
																})
															}
															frequencyLabel={capitalize(
																item?.frequency?.frequency_type ??
																	'',
															)}
															timeLabel={
																item.frequency.time_to_run ?? ''
															}
															communityGroupLabel={formatCommunityGroupLabel(
																item.no_of_communities,
																item.no_of_groups,
															)}
															descriptionLabel={capitalize(
																item.posting.posting_type.replace(
																	'_',
																	' ',
																),
															)}
															isEditLoading={isEditLoading}
														/>
													);
												})}
										</>
									)}
								</FieldArray>
							</Form>
						)}
					</Formik>
				</OffCanvasBody>
			</OffCanvas>
		</>
	);
};

export default SchedulerModal;
