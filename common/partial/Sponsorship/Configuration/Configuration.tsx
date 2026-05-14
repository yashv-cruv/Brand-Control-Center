import { useFormik } from 'formik';
import { useCallback, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import { CardFooterRight } from '@components/bootstrap/Card';
import {
	createSponsorshipAPI,
	updateSponsorshipAPI,
	type TCreateSponsorshipPayload,
} from '@lib/api/v2/sponsorship';
import showNotification from '@components/extras/showNotification';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import Spinner from '@components/bootstrap/Spinner';
import {
	createSponsorshipValidationSchema,
	prepareUpdatePayload,
	SponsorshipForm,
	TFormValues,
} from '../Forms';
import { SponsoredPostSelector } from '../SponsoredPostSelector';
import { ConfigurationFormSubheader } from './ConfigurationFormSubheader';
import { dashboardPagesMenu } from '../../../../menu';
import { getApiErrorMessage, STATUS_FOR_UPDATE } from '../constants';

interface IConfigurationProps {
	sponsorshipId: string;
	initialFormValue: TFormValues;
	firstVideoId?: string; // Handle this video id will default selection in SponsoredPostSelector if it's a new sponsorship or it redirected from a post details page with "Add Sponsorship" CTA
	canCreate?: boolean;
	canEdit?: boolean;
}

const SPONSORSHIP_PATH = dashboardPagesMenu.monetize.subMenu.sponsorship.path;
const PACING_VALUE = 'asap';

const Configuration = ({
	sponsorshipId,
	initialFormValue,
	firstVideoId,
	canCreate = false,
	canEdit = false,
}: IConfigurationProps) => {
	const canCreateOrEdit = sponsorshipId === 'new' ? canCreate : canEdit;
	const router = useBrandRouter();
	const isLive = initialFormValue?.status === 'live';
	const validateStartDateAsFuture =
		sponsorshipId === 'new' ||
		initialFormValue?.status === 'draft' ||
		initialFormValue?.status === 'expired';

	const [sponsorshipType, setSponsorshipType] = useState(
		initialFormValue?.type ?? 'sponsored_post',
	);
	const [selectedPostIds, setSelectedPostIds] = useState(initialFormValue?.selectedPostIds ?? []);

	// useEffect(() => {
	// 	setSponsorshipType(initialFormValue?.type ?? 'sponsored_post');
	// 	setSelectedPostIds(initialFormValue?.selectedPostIds ?? []);
	// }, [initialFormValue]);

	const [openSaveAsDraft, setOpenSaveAsDraft] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// eslint-disable-next-line react-hooks/exhaustive-deps
	function updateFormSubmittingStatus(submitting: boolean) {
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		formik.setSubmitting(submitting);
	}

	const createSponsorship = useCallback(
		(payload: TCreateSponsorshipPayload, redirectTo?: string) => {
			if (!canCreate) return;

			setIsSubmitting(true);
			updateFormSubmittingStatus(true);
			createSponsorshipAPI(payload)
				.then(({ code, data }) => {
					if (code !== 200) {
						setIsSubmitting(false);
						updateFormSubmittingStatus(false);
						const mapped = getApiErrorMessage(data.code, {
							title: 'Error!',
							subtitle: 'Failed to save the draft. Try again',
						});
						showNotification(mapped.title, mapped.subtitle);
						return;
					}

					router
						.replace(
							redirectTo ||
								`${SPONSORSHIP_PATH}/${data._id}/configuration/content-priority`,
						)
						.then(() => {
							setIsSubmitting(false);
							updateFormSubmittingStatus(false);
						});
					showNotification('Success!', 'Draft saved');
				})
				.catch((error) => {
					setIsSubmitting(false);
					updateFormSubmittingStatus(false);
					const mapped = getApiErrorMessage(error?.response?.data?.code, {
						title: 'Error!',
						subtitle: 'Failed to save the draft. Try again',
					});
					showNotification(mapped.title, mapped.subtitle);
					console.log('Failed to create sponsorship::', error);
				});
		},
		[canCreate, router, updateFormSubmittingStatus],
	);

	const updateSponsorship = useCallback(
		(payload: Partial<TCreateSponsorshipPayload> & { id: string }, redirectTo?: string) => {
			if (!canEdit) return;

			setIsSubmitting(true);
			updateFormSubmittingStatus(true);
			updateSponsorshipAPI(payload)
				.then(({ code, data }) => {
					if (code !== 200) {
						setIsSubmitting(false);
						updateFormSubmittingStatus(false);
						const mapped = getApiErrorMessage(data.code);
						showNotification(mapped.title, mapped.subtitle);
						return;
					}

					router
						.replace(
							redirectTo ||
								`${SPONSORSHIP_PATH}/${data._id}/configuration/content-priority`,
						)
						.then(() => {
							setIsSubmitting(false);
							updateFormSubmittingStatus(false);
						});
					showNotification('Success!', 'Changes saved');
				})
				.catch((error) => {
					setIsSubmitting(false);
					updateFormSubmittingStatus(false);
					const mapped = getApiErrorMessage(error?.response?.data?.code);
					showNotification(mapped.title, mapped.subtitle);
					console.log('Faild to update sponsorship::', error);
				});
		},
		[canEdit, router, updateFormSubmittingStatus],
	);

	const updateOrNavigate = useCallback(
		(values: TFormValues, redirectTo?: string) => {
			const updatedPayload = prepareUpdatePayload(
				values,
				initialFormValue,
				selectedPostIds,
				initialFormValue?.selectedPostIds || [],
				sponsorshipType,
			);

			if (Object.keys(updatedPayload).length > 0) {
				updateSponsorship({ ...updatedPayload, id: sponsorshipId });
			} else {
				router.replace(
					redirectTo ||
						`${SPONSORSHIP_PATH}/${sponsorshipId}/configuration/content-priority`,
				);
			}
		},
		[
			initialFormValue,
			selectedPostIds,
			sponsorshipType,
			updateSponsorship,
			sponsorshipId,
			router,
		],
	);

	const formik = useFormik<TFormValues>({
		initialValues: initialFormValue,
		validationSchema: createSponsorshipValidationSchema(validateStartDateAsFuture, isLive),
		enableReinitialize: true,
		validateOnMount: true,
		onSubmit: (values) => {
			if (sponsorshipId === 'new') {
				if (!canCreate) return;

				const payload: TCreateSponsorshipPayload = {
					title: values.title,
					type: sponsorshipType,
					status: 'draft',
					...(sponsorshipType === 'sponsored_takeover' && {
						allow_content_after_takeover: values.allow_content_after_takeover,
					}),
					brand_ids: values.brand?.brand_id ? [values.brand.brand_id] : [],
					placements: values.placements,
					embeds: values.embeds,
					environments: values.environments,
					...(values.gtm_track_id && { gtm_track_id: values.gtm_track_id }),
					...(values.pixel_url && { pixel_url: values.pixel_url }),
					video_cpm: Number(values.video_cpm),
					budget: Number(values.budget),
					start_date: values.start_date,
					end_date: values.end_date,
					pacing: PACING_VALUE,
					payment_type: values.payment_type as TCreateSponsorshipPayload['payment_type'],
					video_ids: selectedPostIds,
					...(values.gtm_track_id && { gtm_track_id: values.gtm_track_id }),
					...(values.pixel_url && { pixel_url: values.pixel_url }),
					...(values.is_activate_aggressive_preset && {
						is_activate_aggressive_preset: values.is_activate_aggressive_preset,
					}),
				};

				createSponsorship(payload);
			} else {
				updateOrNavigate(values);
			}
		},
	});

	const mapFormDataToDraftSave = useCallback((): Partial<TCreateSponsorshipPayload> => {
		const { values } = formik;
		return {
			...(values.title && { title: values.title }),
			type: sponsorshipType,
			status: STATUS_FOR_UPDATE[values.status],
			...(sponsorshipType === 'sponsored_takeover' && {
				allow_content_after_takeover: values.allow_content_after_takeover,
			}),
			...(values.brand?.brand_id && { brand_ids: [values.brand.brand_id] }),
			placements: values.placements,
			embeds: values.embeds,
			...(values.environments.length > 0 && { environments: values.environments }),
			...(values.gtm_track_id && { gtm_track_id: values.gtm_track_id }),
			...(values.pixel_url && { pixel_url: values.pixel_url }),
			...(values.video_cpm && { video_cpm: Number(values.video_cpm) }),
			...(values.budget && { budget: Number(values.budget) }),
			...(values.start_date && { start_date: values.start_date }),
			...(values.end_date && { end_date: values.end_date }),
			pacing: PACING_VALUE,
			payment_type: values.payment_type as TCreateSponsorshipPayload['payment_type'],
			...(selectedPostIds.length > 0 && { video_ids: selectedPostIds }),
			...(values.is_activate_aggressive_preset && {
				is_activate_aggressive_preset: values.is_activate_aggressive_preset,
			}),
		};
	}, [formik, sponsorshipType, selectedPostIds]);

	const handleSaveAsDraft = useCallback(
		(redirectTo?: string) => {
			// Before draft save validate start & end date
			if (formik.values.start_date || formik.values.end_date) {
				formik.validateField('start_date');
				formik.validateField('end_date');
				formik.setFieldTouched('start_date');
				formik.setFieldTouched('end_date');
			}

			// If start & end date is added and that's not valid so close modal and return
			if (
				(formik.values.start_date || formik.values.end_date) &&
				(formik.errors.start_date || formik.errors.end_date)
			) {
				setOpenSaveAsDraft(false);
				return;
			}

			// When sponsorship is live and want to update that
			if (isLive) {
				updateOrNavigate(formik.values, redirectTo);
				return;
			}

			// If start & end date is not added or valid than proceed
			// If the sponsorship is new, we create a draft. If it's an existing sponsorship, we update the sponsorship as a draft by saving the changes with "draft" status.
			if (sponsorshipId === 'new') {
				createSponsorship(
					mapFormDataToDraftSave() as TCreateSponsorshipPayload,
					redirectTo || SPONSORSHIP_PATH,
				);
			} else {
				updateSponsorship(
					{
						...(mapFormDataToDraftSave() as TCreateSponsorshipPayload),
						id: sponsorshipId,
					},
					redirectTo || SPONSORSHIP_PATH,
				);
			}
		},
		[
			formik,
			isLive,
			sponsorshipId,
			updateOrNavigate,
			createSponsorship,
			mapFormDataToDraftSave,
			updateSponsorship,
		],
	);

	return (
		<div className='h-100 d-flex flex-column gap-4'>
			<ConfigurationFormSubheader
				formik={formik}
				type={sponsorshipType}
				setType={setSponsorshipType}
				sponsorshipId={sponsorshipId}
				canCreateOrEdit={canCreateOrEdit}
				isLive={isLive}
			/>

			{/* Save as a draft confirmation modal */}
			<GenericModal
				config={
					sponsorshipId === 'new'
						? modalConfigs.saveSponsorshipDraft
						: modalConfigs.saveSponsorshipChanges
				}
				isOpen={openSaveAsDraft}
				onClose={() => setOpenSaveAsDraft(false)}
				onApiCall={() => {
					router.replace(SPONSORSHIP_PATH).finally(() => setOpenSaveAsDraft(false));
				}}
				isLoading={isSubmitting}
				onProceed={handleSaveAsDraft}
			/>

			<div className='row h-100'>
				<div className='col-8'>
					<SponsoredPostSelector
						sponsorshipId={sponsorshipId}
						selectedPostIds={selectedPostIds}
						setSelectedPostIds={setSelectedPostIds}
						firstVideoId={firstVideoId}
						canCreateOrEdit={canCreateOrEdit}
					/>
				</div>
				<div className='col-4'>
					<SponsorshipForm
						type={sponsorshipType}
						formik={formik}
						selectedPostsCount={selectedPostIds.length}
						canCreateOrEdit={canCreateOrEdit}
						isLive={isLive}
						saveAsDraftToForm={() => {
							handleSaveAsDraft(
								dashboardPagesMenu.settings.subMenu.configuration.path,
							);
						}}>
						<CardFooterRight>
							<Button
								color='primary'
								isLink
								onClick={() => {
									if (!canCreateOrEdit) return;
									setOpenSaveAsDraft(true);
								}}
								isDisable={!canCreateOrEdit || !formik.dirty || isSubmitting}>
								Cancel
							</Button>
							<Button
								color='primary'
								isDisable={
									(sponsorshipType === 'sponsored_takeover' &&
										!formik.values.allow_content_after_takeover &&
										selectedPostIds.length < 5) ||
									(sponsorshipId === 'new'
										? isSubmitting ||
											!formik.dirty ||
											selectedPostIds.length === 0
										: isSubmitting || selectedPostIds.length === 0)
								}
								onClick={() => {
									if (!canCreateOrEdit) {
										router.push(
											`${SPONSORSHIP_PATH}/${sponsorshipId}/configuration/content-priority`,
										);
										return;
									}
									formik.handleSubmit();
								}}>
								{isSubmitting && <Spinner inButton isSmall />}
								{sponsorshipId === 'new' ? 'Next' : 'Update & Next'}
							</Button>
						</CardFooterRight>
					</SponsorshipForm>
				</div>
			</div>
		</div>
	);
};

export { Configuration };
