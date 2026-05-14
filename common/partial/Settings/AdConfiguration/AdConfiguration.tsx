/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-nested-ternary */
import React, { useEffect, useRef, useState } from 'react';
import * as Yup from 'yup';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardTitle,
} from '@components/bootstrap/Card';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Spinner from '@components/bootstrap/Spinner';
import { useFormik, FormikProvider } from 'formik';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { getAdConfigAPI } from '@lib/api/v2/settings';
import {
	validateMonetizationPresetNameAPI,
	getSinglePresetDetailsAPI,
	createMonetizationPresetAPI,
	updateMonetizationPresetAPI,
	getHouseAdsCountAPI,
} from '@lib/api/v2/presets';
import { getPlacementListAPI } from '@lib/api/placement';
import { getEmbedListAPI } from '@lib/api/embed';
import Icon from '@components/icon/Icon';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { debounce } from '../../../../helpers/helpers';

import PlatformTabs from './PlatformTabs';
// import GlobalFeedVisualizer from './GlobalFeedVisualizer';
import InFeedConfiguration, {
	IInFeedConfig,
	IAdPriority,
	defaultInFeedConfig,
} from './InFeedConfiguration';
import InStreamAds, { IInStreamConfig, defaultInStreamConfig } from './InStreamAds';
import SponsoredTakeover, {
	ISponsoredTakeoverConfig,
	defaultSponsoredTakeoverConfig,
} from './SponsoredTakeover';
import AdPlacementFilter, { IPlacementItem, IEmbedItem } from './AdPlacementFilter';
import GlobalFeedVisualizerV2 from './GlobalFeedVisualizerV2';

interface IPlatformConfig {
	infeed: IInFeedConfig;
	instream: IInStreamConfig;
	sponsoredTakeover: ISponsoredTakeoverConfig;
}

const defaultPlatformConfig: IPlatformConfig = {
	infeed: { ...defaultInFeedConfig },
	instream: { ...defaultInStreamConfig },
	sponsoredTakeover: { ...defaultSponsoredTakeoverConfig },
};

interface IFormValues {
	presetName: string;
	presetDescription: string;
	environmentType: 'global' | 'specific';
	web: IPlatformConfig;
	mobileweb: IPlatformConfig;
	ios: IPlatformConfig;
	android: IPlatformConfig;
}

const DEFAULT_HOUSE = defaultInFeedConfig.priorities.find((p) => p.id === 'house')!;

const mapApiAdTypes = (adTypes: any[]): IInFeedConfig['priorities'] => {
	if (!Array.isArray(adTypes) || adTypes.length === 0) return defaultInFeedConfig.priorities;
	const mapped = adTypes.map((item: any) => {
		const base = defaultInFeedConfig.priorities.find((p) => p.id === item.type);
		const priority: IAdPriority = {
			...(base ?? defaultInFeedConfig.priorities[0]),
			id: item.type,
			enabled: item.is_enabled ?? true,
		};
		if (item.type === 'house') {
			const preRoll = !!item.pre_roll;
			const midRoll = !!item.mid_roll;
			const postRoll = !!item.post_roll;
			priority.instreamConfig = {
				instreamEnabled: preRoll || midRoll || postRoll,
				preRoll,
				midRoll,
				postRoll,
			};
		}
		return priority;
	});
	// Ensure house is always last; add default if API didn't include it
	const nonHouse = mapped.filter((p) => p.id !== 'house');
	const house = mapped.find((p) => p.id === 'house') ?? DEFAULT_HOUSE;
	return [...nonHouse, house];
};

const mapApiPlatformToForm = (data: any): IPlatformConfig => ({
	infeed: {
		isActive: data?.infeed?.is_active ?? true,
		startSlot: String(data?.infeed?.start_from ?? 2),
		repeatFrequency: String(data?.infeed?.swipe_freq ?? 2),
		muteOnStart: data?.infeed?.start_muted ?? true,
		allowSkip: data?.infeed?.allow_skip ?? true,
		duration: data?.infeed?.display_duration ?? false,
		priorities: mapApiAdTypes(data?.infeed?.ad_types ?? []),
		adAspectRatio: data?.infeed?.aspect_ratio ?? 'allow_all',
		adEvent: data?.infeed?.ad_event ?? 'auto_play',
	},
	instream: {
		isActive: data?.instream?.is_active ?? true,
		startContentVideo: String(data?.instream?.start_from ?? 2),
		repeatFrequency: String(data?.instream?.swipe_freq ?? 2),
		muteOnStart: data?.instream?.start_muted ?? false,
		allowSkip: data?.instream?.allow_skip ?? false,
		duration: data?.instream?.display_duration ?? false,
		preRoll: data?.instream?.pre_roll === 1,
		midRoll: data?.instream?.mid_roll === 1,
		postRoll: data?.instream?.post_roll === 1,
		adAspectRatio: data?.instream?.aspect_ratio ?? 'allow_all',
		adEvent: data?.instream?.ad_event ?? 'auto_play',
	},
	sponsoredTakeover: {
		isActive: data?.sponsored_takeover ?? false,
	},
});

const mapFormPlatformToApi = (
	config: IPlatformConfig,
	placements: IPlacementItem[] | null,
	embeds: IEmbedItem[] | null,
) => ({
	infeed: {
		is_active: config.infeed.isActive,
		start_from: Number(config.infeed.startSlot),
		swipe_freq: Number(config.infeed.repeatFrequency),
		start_muted: config.infeed.muteOnStart,
		allow_skip: config.infeed.allowSkip,
		display_duration: config.infeed.duration ?? false,
		aspect_ratio: config.infeed.adAspectRatio,
		ad_event: config.infeed.adEvent,
		ad_types: config.infeed.priorities.map((p, i) => {
			const item: Record<string, unknown> = {
				type: p.id,
				priority: i + 1,
				is_enabled: p.enabled,
			};
			if (p.id === 'house' && p.instreamConfig) {
				item.pre_roll = p.instreamConfig.preRoll ? 1 : 0;
				item.mid_roll = p.instreamConfig.midRoll ? 1 : 0;
				item.post_roll = p.instreamConfig.postRoll ? 1 : 0;
			}
			return item;
		}),
	},
	instream: {
		is_active: config.instream.isActive,
		start_from: Number(config.instream.startContentVideo),
		swipe_freq: Number(config.instream.repeatFrequency),
		start_muted: config.instream.muteOnStart,
		allow_skip: config.instream.allowSkip,
		display_duration: config.instream.duration ?? false,
		pre_roll: config.instream.preRoll ? 1 : 0,
		mid_roll: config.instream.midRoll ? 1 : 0,
		post_roll: config.instream.postRoll ? 1 : 0,
		aspect_ratio: config.instream.adAspectRatio,
		ad_event: config.instream.adEvent,
	},
	sponsored_takeover: config.sponsoredTakeover.isActive,
	placements: placements?.map((p) => p._id) ?? null,
	embeds: embeds?.map((e) => e._id) ?? null,
});

const validationSchema = Yup.object({
	environmentType: Yup.string().oneOf(['global', 'specific']),
});

const validatePresetName = debounce(
	({
		name,
		setIsNameValidating,
		setNameError,
		abortController,
		presetId,
	}: {
		name: string;
		setIsNameValidating: (v: boolean) => void;
		setNameError: (v: string) => void;
		abortController: AbortController;
		presetId?: string;
	}) => {
		validateMonetizationPresetNameAPI({
			name,
			signal: abortController.signal,
			...(presetId && presetId !== 'new' ? { presetId } : {}),
		})
			.then((res: any) => {
				if (res.code === 200 && res.data?.is_available) {
					setNameError('');
				} else {
					setNameError('Duplicate Preset Name. Please choose a unique preset name.');
				}
			})
			.catch((error: any) => {
				if (error.name === 'AbortError' || error.name === 'CanceledError') return;
				setNameError('Duplicate Preset Name. Please choose a unique preset name.');
			})
			.finally(() => setIsNameValidating(false));
	},
	300,
);

type PlatformKey = 'web' | 'mobileweb' | 'ios' | 'android';
type PerPlatformSelection<T> = Record<PlatformKey, T | null>;

const emptyPerPlatform = <T,>(value: T | null): PerPlatformSelection<T> => ({
	web: value,
	mobileweb: value,
	ios: value,
	android: value,
});

interface IAdConfigurationProps {
	presetId: string;
	onNameChange?: (name: string) => void;
	onSaveSuccess?: (environmentType: 'global' | 'specific') => void;
	onCancel?: () => void;
}

const AdConfiguration = ({
	presetId,
	onNameChange,
	onSaveSuccess,
	onCancel,
}: IAdConfigurationProps) => {
	const isInitialLoading = useRef(true);
	const createdPresetIdRef = useRef<string | null>(null);
	const [activePlatformTab, setActivePlatformTab] = useState('web');
	const [isNameValidating, setIsNameValidating] = useState(false);
	const [nameError, setNameError] = useState('');
	const [descriptionError, setDescriptionError] = useState('');
	const nameAbortControllerRef = useRef<AbortController | null>(null);
	const [showRollError, setShowRollError] = useState(false);
	const [isNameTouched, setIsNameTouched] = useState(false);

	const [selectedPlacements, setSelectedPlacements] = useState<
		PerPlatformSelection<IPlacementItem[]>
	>(emptyPerPlatform<IPlacementItem[]>(null));
	const [selectedEmbeds, setSelectedEmbeds] = useState<PerPlatformSelection<IEmbedItem[]>>(
		emptyPerPlatform<IEmbedItem[]>(null),
	);
	const selectedPlacementsRef = useRef(selectedPlacements);
	const selectedEmbedsRef = useRef(selectedEmbeds);
	selectedPlacementsRef.current = selectedPlacements;
	selectedEmbedsRef.current = selectedEmbeds;
	const initialPlacementsRef = useRef<PerPlatformSelection<IPlacementItem[]>>(
		emptyPerPlatform<IPlacementItem[]>(null),
	);
	const initialEmbedsRef = useRef<PerPlatformSelection<IEmbedItem[]>>(
		emptyPerPlatform<IEmbedItem[]>(null),
	);

	const [isDefaultPreset, setIsDefaultPreset] = useState(false);

	const [initialValues, setInitialValues] = useState<IFormValues>({
		presetName: '',
		presetDescription: '',
		environmentType: 'global',
		web: { ...defaultPlatformConfig },
		mobileweb: { ...defaultPlatformConfig },
		ios: { ...defaultPlatformConfig },
		android: { ...defaultPlatformConfig },
	});

	const formik = useFormik<IFormValues>({
		initialValues,
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const placements = selectedPlacementsRef.current;
			const embeds = selectedEmbedsRef.current;
			const activePlatform = activePlatformTab as PlatformKey;
			const payload =
				values.environmentType === 'global'
					? {
							name: values.presetName,
							description: values.presetDescription,
							environment_type: 'global',
							web: mapFormPlatformToApi(values.web, placements.web, embeds.web),
							mobileweb: mapFormPlatformToApi(
								values.web,
								placements.mobileweb,
								embeds.mobileweb,
							),
							ios: mapFormPlatformToApi(values.web, placements.ios, embeds.ios),
							android: mapFormPlatformToApi(
								values.web,
								placements.android,
								embeds.android,
							),
						}
					: {
							name: values.presetName,
							description: values.presetDescription,
							environment_type: 'specific',
							[activePlatform]: mapFormPlatformToApi(
								values[activePlatform],
								placements[activePlatform],
								embeds[activePlatform],
							),
						};

			const effectivePresetId = createdPresetIdRef.current ?? presetId;
			const apiCall =
				effectivePresetId === 'new'
					? createMonetizationPresetAPI(payload)
					: updateMonetizationPresetAPI(effectivePresetId, payload);

			apiCall
				.then(({ code, data }) => {
					if (code === 200) {
						if (effectivePresetId === 'new' && data?._id) {
							createdPresetIdRef.current = data._id;
						}
						const platformLabels: Record<PlatformKey, string> = {
							web: 'Web',
							mobileweb: 'Mobile Web',
							ios: 'iOS',
							android: 'Android',
						};
						const notificationMessage =
							values.environmentType === 'specific'
								? `Ad Config saved successfully for ${platformLabels[activePlatform]}.`
								: `Ad Configuration ${effectivePresetId === 'new' ? 'created' : 'updated'} successfully`;
						showNotification('Success', notificationMessage);
						if (values.environmentType === 'specific') {
							// Only reset the saved platform so other platforms stay dirty
							const merged = {
								...formik.values,
								[activePlatform]: values[activePlatform],
							};
							setInitialValues(merged);
							formik.resetForm({ values: merged });
							initialPlacementsRef.current = {
								...initialPlacementsRef.current,
								[activePlatform]: selectedPlacementsRef.current[activePlatform],
							};
							initialEmbedsRef.current = {
								...initialEmbedsRef.current,
								[activePlatform]: selectedEmbedsRef.current[activePlatform],
							};
						} else {
							setInitialValues(values);
							formik.resetForm({ values });
							initialPlacementsRef.current = selectedPlacementsRef.current;
							initialEmbedsRef.current = selectedEmbedsRef.current;
						}
						onSaveSuccess?.(values.environmentType);
					}
				})
				.catch(() => {
					setInitialValues(initialValues);
					showNotification(
						'Failed to save preset',
						'Something went wrong. Please try again.',
					);
				})
				.finally(() => setSubmitting(false));
		},
	});

	const getAdConfigurationDetails = () => {
		// If presetId is 'new', create a new preset (use defaults)
		if (presetId === 'new') {
			const empty = emptyPerPlatform<IPlacementItem[]>([]);
			setSelectedPlacements(empty);
			const emptyEmbeds = emptyPerPlatform<IEmbedItem[]>([]);
			setSelectedEmbeds(emptyEmbeds);
			initialPlacementsRef.current = empty;
			initialEmbedsRef.current = emptyEmbeds;
			isInitialLoading.current = false;
			return;
		}

		// If presetId exists, fetch that specific preset
		if (presetId && presetId !== 'new') {
			Promise.all([
				getSinglePresetDetailsAPI(presetId),
				getPlacementListAPI({ id: presetId, type: 'preset' }),
				getEmbedListAPI({ is_mini_object: true, id: presetId, type: 'preset' }),
			])
				.then(([presetRes, placementRes, embedRes]) => {
					const { code, data } = presetRes;
					if (code === 200 && data) {
						const isGlobal = data.environment_type !== 'specific';
						setIsDefaultPreset(!!data.is_default);
						onNameChange?.(data.name ?? '');

						const allPlacements: IPlacementItem[] =
							placementRes?.data?.placements ?? [];
						const allEmbeds: IEmbedItem[] = embedRes?.data?.embeds ?? [];

						// null = all selected, [] = none selected, array = specific items
						// Resolve placements/embeds per-platform so environments stay independent
						const resolvePlacements = (platformData: any): IPlacementItem[] | null => {
							const raw = platformData?.placements ?? null;
							return Array.isArray(raw) && raw.length > 0
								? allPlacements.filter((p) => (raw as string[]).includes(p._id))
								: raw;
						};
						const resolveEmbeds = (platformData: any): IEmbedItem[] | null => {
							const raw = platformData?.embeds ?? null;
							return Array.isArray(raw) && raw.length > 0
								? allEmbeds.filter((e) => (raw as string[]).includes(e._id))
								: raw;
						};

						const resolvedPlacements: PerPlatformSelection<IPlacementItem[]> = isGlobal
							? emptyPerPlatform(resolvePlacements(data.web))
							: {
									web: resolvePlacements(data.web),
									mobileweb: resolvePlacements(data.mobileweb),
									ios: resolvePlacements(data.ios),
									android: resolvePlacements(data.android),
								};
						const resolvedEmbeds: PerPlatformSelection<IEmbedItem[]> = isGlobal
							? emptyPerPlatform(resolveEmbeds(data.web))
							: {
									web: resolveEmbeds(data.web),
									mobileweb: resolveEmbeds(data.mobileweb),
									ios: resolveEmbeds(data.ios),
									android: resolveEmbeds(data.android),
								};

						setSelectedPlacements(resolvedPlacements);
						setSelectedEmbeds(resolvedEmbeds);
						initialPlacementsRef.current = resolvedPlacements;
						initialEmbedsRef.current = resolvedEmbeds;

						// For global env, web config is the reference for all platforms in the UI
						setInitialValues({
							presetName: data.name ?? '',
							presetDescription: data.description ?? '',
							environmentType: isGlobal ? 'global' : 'specific',
							web: mapApiPlatformToForm(data.web),
							mobileweb: mapApiPlatformToForm(isGlobal ? data.web : data.mobileweb),
							ios: mapApiPlatformToForm(isGlobal ? data.web : data.ios),
							android: mapApiPlatformToForm(isGlobal ? data.web : data.android),
						});
					}
				})
				.catch(() => {
					showNotification('Error', 'Failed to load preset details');
					setInitialValues({
						presetName: '',
						presetDescription: '',
						environmentType: 'global',
						web: { ...defaultPlatformConfig },
						mobileweb: { ...defaultPlatformConfig },
						ios: { ...defaultPlatformConfig },
						android: { ...defaultPlatformConfig },
					});
				})
				.finally(() => {
					isInitialLoading.current = false;
				});
		} else {
			// Fallback: use the brand's global ad config
			getAdConfigAPI()
				.then(({ code, data }) => {
					if (code === 200) {
						const isGlobal = data.environment_type !== 'specific';
						onNameChange?.(data.name ?? '');
						// For global env, web config is the reference for all platforms in the UI
						setInitialValues({
							presetName: data.name ?? '',
							presetDescription: data.description ?? '',
							environmentType: isGlobal ? 'global' : 'specific',
							web: mapApiPlatformToForm(data.web),
							mobileweb: mapApiPlatformToForm(isGlobal ? data.web : data.mobileweb),
							ios: mapApiPlatformToForm(isGlobal ? data.web : data.ios),
							android: mapApiPlatformToForm(isGlobal ? data.web : data.android),
						});
					}
				})
				.catch(() => {
					setInitialValues({
						presetName: '',
						presetDescription: '',
						environmentType: 'global',
						web: { ...defaultPlatformConfig },
						mobileweb: { ...defaultPlatformConfig },
						ios: { ...defaultPlatformConfig },
						android: { ...defaultPlatformConfig },
					});
				})
				.finally(() => {
					isInitialLoading.current = false;
				});
		}
	};

	useEffect(() => {
		getAdConfigurationDetails();
	}, [presetId]);

	// For global mode, web config is shown in the UI (and replicated to all platforms on submit)
	// For specific mode, each platform tab has its own config
	const platformKey: 'web' | 'mobileweb' | 'ios' | 'android' =
		formik.values.environmentType === 'global'
			? 'web'
			: (activePlatformTab as 'web' | 'mobileweb' | 'ios' | 'android');

	const isReadOnly = isReadOnlyField('ad_configuration');
	const canEdit = !isReadOnly && !isDefaultPreset;
	const canEditPlacementFilter = !isReadOnly;

	const platformsToValidate: PlatformKey[] =
		formik.values.environmentType === 'global' ? ['web'] : [activePlatformTab as PlatformKey];

	const isPlacementsDirty = (() => {
		const platformsToCheck: PlatformKey[] =
			formik.values.environmentType === 'global'
				? ['web', 'mobileweb', 'ios', 'android']
				: [activePlatformTab as PlatformKey];
		const serializePlatformSelection = (list: IPlacementItem[] | IEmbedItem[] | null) => {
			if (list === null) return 'ALL';
			return JSON.stringify((list as { _id: string }[]).map((p) => p._id).sort());
		};
		return platformsToCheck.some(
			(platform) =>
				serializePlatformSelection(selectedPlacements[platform]) !==
					serializePlatformSelection(initialPlacementsRef.current[platform]) ||
				serializePlatformSelection(selectedEmbeds[platform]) !==
					serializePlatformSelection(initialEmbedsRef.current[platform]),
		);
	})();

	const isInStreamInvalid = platformsToValidate.some((platform) => {
		const { instream } = formik.values[platform];
		return instream.isActive && !instream.preRoll && !instream.midRoll && !instream.postRoll;
	});

	// At least one placement or embed must be selected (null = All, [] = none selected = invalid)
	const isPlacementSelectionInvalid = platformsToValidate.some((platform) => {
		const placements = selectedPlacements[platform];
		const embeds = selectedEmbeds[platform];
		const noPlacement = Array.isArray(placements) && placements.length === 0;
		const noEmbed = Array.isArray(embeds) && embeds.length === 0;
		return noPlacement && noEmbed;
	});

	// Red border on the dropdown for the currently visible platform
	const isCurrentPlacementInvalid = (() => {
		const placements = selectedPlacements[platformKey];
		const embeds = selectedEmbeds[platformKey];
		const noPlacement = Array.isArray(placements) && placements.length === 0;
		const noEmbed = Array.isArray(embeds) && embeds.length === 0;
		return noPlacement && noEmbed;
	})();

	const [houseAdsCount, setHouseAdsCount] = useState<number | null>(null);
	const [isHouseAdsModalOpen, setIsHouseAdsModalOpen] = useState(false);

	useEffect(() => {
		getHouseAdsCountAPI({ is_preset_screen: true })
			.then((res: any) => {
				if (res?.data?.house_ads_count !== undefined) {
					setHouseAdsCount(res.data.house_ads_count);
				}
			})
			.catch(() => {});
	}, [presetId]);

	const [isEnvSwitchModalOpen, setIsEnvSwitchModalOpen] = useState(false);
	const pendingEnvTypeRef = useRef<'global' | 'specific' | null>(null);

	const [isPlacementFilterOpen, setIsPlacementFilterOpen] = useState(false);
	const placementFilterRef = useRef<HTMLDivElement | null>(null);

	const getPlacementLabel = () => {
		const currentPlacements = selectedPlacements[platformKey];
		const currentEmbeds = selectedEmbeds[platformKey];
		const hasAllPlacements = currentPlacements === null;
		const hasAllEmbeds = currentEmbeds === null;
		const placementNames = hasAllPlacements ? null : currentPlacements.map((p) => p.name);
		const embedNames = hasAllEmbeds ? null : currentEmbeds.map((e) => e.name);

		const placementLabel = hasAllPlacements
			? 'All Placements'
			: placementNames!.length > 0
				? placementNames!.slice(0, 2).join(', ') +
					(placementNames!.length > 2 ? ` +${placementNames!.length - 2}` : '')
				: null;

		const embedLabel = hasAllEmbeds
			? 'All Embeds'
			: embedNames!.length > 0
				? embedNames!.slice(0, 2).join(', ') +
					(embedNames!.length > 2 ? ` +${embedNames!.length - 2}` : '')
				: null;

		const parts = [placementLabel, embedLabel].filter(Boolean);
		return parts.length > 0 ? parts.join(' & ') : 'Select Placements & Embeds';
	};

	const handlePlacementFilterClickOutside = (event: MouseEvent) => {
		const target = event.target as Node;
		const inAnyModal = Array.from(document.querySelectorAll('.modal')).some((m) =>
			m.contains(target),
		);
		if (inAnyModal) return;
		if (placementFilterRef.current && !placementFilterRef.current.contains(target)) {
			setIsPlacementFilterOpen(false);
		}
	};

	useEffect(() => {
		if (isPlacementFilterOpen) {
			document.addEventListener('mousedown', handlePlacementFilterClickOutside);
		}
		return () => document.removeEventListener('mousedown', handlePlacementFilterClickOutside);
	}, [isPlacementFilterOpen]);

	if (isInitialLoading.current) {
		return (
			<Card stretch className='rounded-1 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</Card>
		);
	}

	return (
		<FormikProvider value={formik}>
			<Card stretch className='rounded-1 mb-0'>
				<CardHeader className='flex-column align-items-start pb-0 gap-3'>
					<div className='d-flex align-items-start gap-3 w-100'>
						<div className='d-flex flex-column' style={{ minWidth: 350 }}>
							<InputGroup isWrap>
								<InputGroupText className='text-gray-600 fw-medium'>
									<>
										Preset Name <span className='text-danger ms-1'>*</span>
									</>
								</InputGroupText>
								<Input
									id='presetName'
									name='presetName'
									className={classNames('fw-medium text-gray-900', {
										'is-invalid': isNameTouched && !!nameError,
									})}
									placeholder='Enter preset name'
									value={formik.values.presetName}
									onBlur={() => {
										setIsNameTouched(true);

										if (!formik.values.presetName.trim()) {
											setNameError('Preset name is required');
										}
									}}
									disabled={!canEdit}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										formik.handleChange(e);
										onNameChange?.(e.target.value);
										const name = e.target.value;
										if (nameAbortControllerRef.current) {
											nameAbortControllerRef.current.abort();
										}
										if (!name.trim()) {
											setNameError('Preset name is required');
											return;
										}
										if (name !== name.trimEnd()) {
											setNameError(
												'Invalid Preset Name. Trailing space is not allowed.',
											);
											return;
										}
										if (name.trim().length < 3) {
											setNameError(
												'Preset name must be at least 3 characters',
											);
											return;
										}
										if (name.trim().length > 50) {
											setNameError(
												'Name length must be less than or equal to 50 characters.',
											);
											return;
										}
										nameAbortControllerRef.current = new AbortController();
										setIsNameValidating(true);
										setNameError('');
										validatePresetName({
											name,
											presetId: presetId === 'new' ? undefined : presetId,
											setIsNameValidating,
											setNameError,
											abortController: nameAbortControllerRef.current,
										});
									}}
								/>
							</InputGroup>
							<small className='text-danger mt-1 ms-1 field-error'>{nameError}</small>
						</div>
						<div className='d-flex flex-column flex-grow-1'>
							<InputGroup isWrap>
								<InputGroupText className='text-gray-600 fw-medium'>
									Description
								</InputGroupText>
								<Input
									id='presetDescription'
									name='presetDescription'
									className='fw-medium text-gray-900'
									placeholder='Add a description (optional)'
									value={formik.values.presetDescription}
									disabled={!canEdit}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										formik.handleChange(e);
										const desc = e.target.value;
										if (desc !== desc.trimEnd()) {
											setDescriptionError(
												'Invalid Description. Trailing space is not allowed.',
											);
										} else if (desc.length > 200) {
											setDescriptionError(
												'Description length must be less than or equal to 200 characters.',
											);
										} else {
											setDescriptionError('');
										}
									}}
								/>
							</InputGroup>
							<small className='text-danger mt-1 ms-1 field-error'>
								{descriptionError}
							</small>
						</div>
					</div>

					<div className='border-bottom w-100' />
				</CardHeader>

				<CardBody className='pt-0' isScrollable>
					{/* Environment Type Selection */}
					<div className='row mt-3 mb-4'>
						<div className='col-12'>
							<CardTitle tag='h6' className='fw-semibold text-gray-900 mb-3 h6'>
								Select environment to show ads
							</CardTitle>
							<FormGroup>
								<ChecksGroup isInline className='d-flex gap-3'>
									<div className='traffic-box sdk'>
										<Checks
											className='fs-5'
											type='radio'
											id='envGlobal'
											label='Global'
											name='environmentType'
											value='global'
											onChange={() => {
												if (formik.values.environmentType !== 'global') {
													pendingEnvTypeRef.current = 'global';
													setIsEnvSwitchModalOpen(true);
												}
											}}
											checked={formik.values.environmentType}
											disabled={!canEdit}
										/>
									</div>
									<div className='traffic-box sdk'>
										<Checks
											className='fs-5'
											type='radio'
											id='envSpecific'
											label='Custom settings'
											name='environmentType'
											value='specific'
											onChange={() => {
												if (formik.values.environmentType !== 'specific') {
													pendingEnvTypeRef.current = 'specific';
													setIsEnvSwitchModalOpen(true);
												}
											}}
											checked={formik.values.environmentType}
											disabled={!canEdit}
										/>
									</div>
								</ChecksGroup>
							</FormGroup>
						</div>
					</div>

					{/* Platform Tabs — only shown for Custom settings */}
					{formik.values.environmentType === 'specific' && (
						<PlatformTabs
							activeTab={activePlatformTab}
							onTabChange={setActivePlatformTab}
						/>
					)}
					{formik.values.environmentType !== 'specific' && (
						<hr className='my-2 text-gray-500' />
					)}

					{/* Placement filter — shown for both global and specific */}
					<div className='mt-3 mb-3'>
						<p className='fw-medium text-gray-900 mb-2'>
							Show ads on selected placements
							<span className='text-danger ms-1'>*</span>
						</p>
						<div
							ref={placementFilterRef}
							className='position-relative'
							style={{ maxWidth: 480 }}>
							{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
							<div
								className={classNames(
									'form-control d-flex align-items-center justify-content-between cursor-pointer',
									{ 'border-danger': isCurrentPlacementInvalid },
								)}
								style={{ minHeight: 40 }}
								onClick={() => {
									if (canEditPlacementFilter) {
										setIsPlacementFilterOpen((prev) => !prev);
									}
								}}>
								<span
									className={classNames('fw-medium text-truncate me-2', {
										'text-gray-500': isCurrentPlacementInvalid,
										'text-gray-800': !isCurrentPlacementInvalid,
									})}>
									{getPlacementLabel()}
								</span>
								<Icon
									icon='KeyboardArrowDown'
									className='fs-4 text-gray-600 flex-shrink-0'
								/>
							</div>
							{isPlacementFilterOpen && (
								<div
									className='position-absolute bg-white rounded-3 shadow'
									style={{
										top: '100%',
										left: 0,
										width: 480,
										maxHeight: 400,
										overflow: 'hidden',
										zIndex: 10,
										marginTop: 4,
									}}>
									<AdPlacementFilter
										selectedPlacements={selectedPlacements[platformKey]}
										selectedEmbeds={selectedEmbeds[platformKey]}
										onApply={(placements, embeds) => {
											setSelectedPlacements((prev) => ({
												...prev,
												[platformKey]: placements,
											}));
											setSelectedEmbeds((prev) => ({
												...prev,
												[platformKey]: embeds,
											}));
											setIsPlacementFilterOpen(false);
										}}
										onClose={() => setIsPlacementFilterOpen(false)}
										presetId={presetId}
										type='preset'
									/>
								</div>
							)}
						</div>
					</div>

					{/* Placement Section */}
					<div className='mb-3'>
						<div className='d-flex flex-column gap-3'>
							<GlobalFeedVisualizerV2
								inFeed={{
									enabled: formik.values[platformKey].infeed.isActive,
									start: Number(formik.values[platformKey].infeed.startSlot),
									repeat: Number(
										formik.values[platformKey].infeed.repeatFrequency,
									),
								}}
								inStream={{
									enabled: formik.values[platformKey].instream.isActive,
									start: Number(
										formik.values[platformKey].instream.startContentVideo,
									),
									repeat: Number(
										formik.values[platformKey].instream.repeatFrequency,
									),
								}}
								overlay={{ enabled: false, start: 1, repeat: 5 }}
								priorities={[
									{
										id: 'takeover',
										// enabled:
										// 	formik.values[platformKey].sponsoredTakeover.isActive,
										enabled: false,
									},
								]}
							/>

							{/* In-Feed + In-Stream side-by-side */}
							<div className='row g-4'>
								<div className='col-12 col-xl-7'>
									<InFeedConfiguration
										fieldName={`${platformKey}.infeed`}
										disabled={!canEdit}
										isDefaultPreset={isDefaultPreset}
										isGlobal={formik.values.environmentType === 'global'}
									/>
								</div>
								<div className='col-12 col-xl-5 d-flex flex-column gap-4'>
									<SponsoredTakeover
										fieldName={`${platformKey}.sponsoredTakeover`}
										disabled={!canEdit}
									/>
									<InStreamAds
										fieldName={`${platformKey}.instream`}
										disabled={!canEdit}
										setShowRollError={setShowRollError}
										placements={selectedPlacements[platformKey] ?? undefined}
										isGlobal={formik.values.environmentType === 'global'}
									/>
								</div>
							</div>
						</div>
					</div>
				</CardBody>

				<CardFooter>
					<CardFooterRight>
						<Button
							color='primary'
							type='submit'
							isLink
							isDisable={(!formik.dirty && !isPlacementsDirty) || formik.isSubmitting}
							onClick={onCancel}>
							Cancel
						</Button>
						<Button
							color='primary'
							type='submit'
							isDisable={
								(!formik.dirty && !isPlacementsDirty) ||
								formik.isSubmitting ||
								!hasPermission(
									'ad_configuration',
									presetId === 'new' ? 'create' : 'edit',
								) ||
								(isDefaultPreset && !isPlacementsDirty) ||
								!formik.values.presetName.trim() ||
								!!nameError ||
								!!descriptionError ||
								isNameValidating ||
								isInStreamInvalid ||
								isPlacementSelectionInvalid ||
								showRollError
							}
							onClick={() => {
								if (houseAdsCount === 0) {
									const platformsToCheck: PlatformKey[] =
										formik.values.environmentType === 'global'
											? ['web']
											: [activePlatformTab as PlatformKey];
									const hasInFeedEnabled = platformsToCheck.some(
										(p) => formik.values[p].infeed.isActive,
									);
									if (hasInFeedEnabled) {
										setIsHouseAdsModalOpen(true);
										return;
									}
								}
								formik.submitForm();
							}}>
							{formik.isSubmitting && <Spinner color='light' isSmall inButton />}
							Save
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>

			<GenericModal
				isOpen={isEnvSwitchModalOpen}
				config={modalConfigs.changePresetEnvironment}
				onClose={() => {
					setIsEnvSwitchModalOpen(false);
					pendingEnvTypeRef.current = null;
				}}
				onProceed={() => {
					if (pendingEnvTypeRef.current) {
						formik.setFieldValue('environmentType', pendingEnvTypeRef.current);
						if (pendingEnvTypeRef.current === 'specific') {
							(['web', 'mobileweb'] as PlatformKey[]).forEach((platform) => {
								formik.setFieldValue(`${platform}.infeed.muteOnStart`, true);
								formik.setFieldValue(`${platform}.instream.muteOnStart`, true);
							});
						}
					}
					setIsEnvSwitchModalOpen(false);
					pendingEnvTypeRef.current = null;
				}}
			/>

			<GenericModal
				isOpen={isHouseAdsModalOpen}
				config={modalConfigs.houseAdsOne}
				onClose={() => setIsHouseAdsModalOpen(false)}
			/>
		</FormikProvider>
	);
};

export default AdConfiguration;
