import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { useFormik } from 'formik';
import Link from 'next/link';
import * as Yup from 'yup';
import dayjs from 'dayjs';
import { generatePath } from '@hooks/useBrandRouter';
import Card, { CardBody, CardFooter, CardHeader, CardTitle } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Alert from '@components/bootstrap/Alert';
import { postReviewVideosAPI } from '@common/partial/OnboardSteps/BuildCommunities/api';
import showNotification from '@components/extras/showNotification';
import ExpandableText from '@common/partial/ExpandableText';
import AddToggleButton from '@common/partial/ManagePosts/AddToggleButton';
import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import { flexibleUrlRegex } from '@lib/regex';
import {
	arrayOfStringToString,
	convertToSimpleString,
} from '@components/forms/MentionsInput/stringsFunctions';
import {
	curateLinkoutSuggestionAPI,
	updateCuratePostAPI,
	updateCurateThumbnail,
} from '@lib/api/curate-post';
import Icon from '@components/icon/Icon';
import MentionsInput from '@components/forms/MentionsInput';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import SchedulePostModal from '@common/partial/SocialImport/Scheduler/SchedulePostModal';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { bulkPatchSchedulerAPI } from '@lib/api/scheduler';
import schedulerMessages from '@common/partial/SocialImport/Scheduler/toastMsg';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { TUrlSuggestion } from '@common/partial/ManagePosts/LinkoutsModify/UrlSuggestions';
import { useOptionsStore } from '@providers/store';
import RejectLoopModalNew from '../ImportVideos/ListView/RejectLoopModalNew';
import { useCuratePostStore } from '../Context';
import { dashboardPagesMenu } from '../../../../menu';
import { useCurateActivity } from '../Context/Activity';
import Monetization from './Monetization';
import { genericTrackingEvent } from './helpers';

interface INotApprovedPostDetails {
	cta?: { text: string; link: string };
	linkouts?: any[];
	onRescheduleSuccess?: () => void; // api call to trigger after successful reschedule to update the current post details with new schedule date and time
}

const NotApprovedPostDetails = ({
	linkouts,
	cta,
	onRescheduleSuccess,
}: INotApprovedPostDetails) => {
	const { track } = useRudderEvents();
	const {
		postDetails,
		postPaginationConfig,
		setPostDetails,
		setPostPaginationConfig,
		addOrUpdateLinkout,
		reorderLinks,
		removeLinkout,
		pendingThumbnailPath,
		setPendingThumbnailPath,
	} = useCuratePostStore();
	const router = useRouter();
	const { setIsCtaCardView, setShowCtaButton } = useManagePostsStore();
	const brandId = useOptionsStore.getState().brand?.brand_id;

	const { isRejectModal, setIsRejectModal, groupActionLoading } = useCurateActivity();
	const [changedDescVal, setChangedDescVal] = useState('');
	const [mentionInputVal, setMentionInputVal] = useState('');
	// const [showRejectModal, setShowRejectModal] = useState(false);
	const [isProcessing, setIsProcessing] = useState(false);
	const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [openReschedulePost, setOpenReschedulePost] = useState(false);
	const [openCancelScheduledPost, setOpenCancelScheduledPost] = useState(false);
	const [dateAndTime, setDateAndTime] = useState('');
	const [suggestions, setSuggestions] = useState<TUrlSuggestion[]>([]);
	const activeStatusRef = useRef(!!postDetails?.linkouts?.[0]?.cta_link);
	// Keep an immutable snapshot of the originally loaded post details for reliable reset
	const originalPostDetailsRef = useRef(postDetails);
	const [isHouseAd, setIsHouseAd] = useState(false);

	const validateDescriptionLength = (value: string | null | undefined): boolean => {
		if (!value) return true;
		const cleanedValue = convertToSimpleString(value);
		return cleanedValue.length <= 2000;
	};

	const validationSchema = Yup.object().shape({
		description: Yup.string()
			.optional()
			.test('max-limit-reached', 'Description is too long', (value: any) => {
				return validateDescriptionLength(value);
			}),
		ctaLink: Yup.string().when('activeStatus', {
			is: (val: boolean) => val === true,
			then: (schema) => schema.required('Required').matches(flexibleUrlRegex, 'Invalid URL'),
			otherwise: (schema) => schema.notRequired(),
		}),
		ctaText: Yup.string().when('activeStatus', {
			is: (val: boolean) => val === true,
			then: (schema) =>
				schema
					.required('Required')
					.max(24, 'Button text is too long')
					.test(
						'not-only-spaces',
						'Invalid button text',
						(value: any) => value?.trim() !== '',
					),
			otherwise: (schema) => schema.notRequired(),
		}),
		activeStatus: Yup.boolean(),
	});

	const handleReview = async (status: 'approve' | 'reject', reason?: string) => {
		if (!postDetails?.loop?.id || !postDetails?.post_id) {
			showNotification('Error', 'Missing required data for review');
			return;
		}

		setIsProcessing(true);
		try {
			const payload =
				status === 'reject'
					? {
							loopId: postDetails.loop.id,
							videos: [postDetails.post_id],
							status,
							rejectReason: reason || '',
						}
					: {
							loopId: postDetails.loop.id,
							videos: [postDetails.post_id],
							status,
							attributes: {
								is_house_ad: isHouseAd,
							},
						};

			const response = await postReviewVideosAPI(payload);

			if (response?.data?.approved_count > 0 || response?.data?.rejected_count > 0) {
				track(
					status === 'approve' ? 'VideoPosted' : 'VideoRejected',
					genericTrackingEvent({
						postId: postDetails?.id ?? '',
						statusFilter: postPaginationConfig?.status_filter ?? '',
						sourceType: postDetails?.source ?? '',
					}),
				);

				const actionText = status === 'approve' ? 'posted' : 'rejected';
				const newStatus = status === 'approve' ? 'approved' : 'rejected';
				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' /> Video has
						been {actionText}!
					</>,
					<>
						Your video has been {actionText}
						<Link
							href={generatePath(dashboardPagesMenu.curate.subMenu.activity.path)}
							className='text-white'>
							{' '}
							Go to Activity
						</Link>
					</>,
				);

				// Update the current video's status in the UI immediately to reflect the user's action
				// This provides instant feedback before the next video is fetched
				if (postDetails) {
					setPostDetails({
						...postDetails,
						status: newStatus,
					});
				}

				// Trigger pagination to fetch the next video in the queue
				// Setting next_page to true will cause the useEffect in the parent component to fetch the next video
				const currentVideoId = postDetails?.id;
				// @ts-ignore
				setPostPaginationConfig((prev: any) => ({
					...prev,
					video_uuid: currentVideoId,
					next_page: true,
					prev_page: false,
				}));
			} else {
				showNotification('Error', 'Failed to process the review');
				track(
					status === 'approve' ? 'VideoFailed' : 'RejectVideoFailed',
					genericTrackingEvent({
						postId: postDetails?.id ?? '',
						statusFilter: postPaginationConfig?.status_filter ?? '',
						sourceType: postDetails?.source ?? '',
					}),
				);
			}
		} catch (error) {
			track(
				status === 'approve' ? 'VideoFailed' : 'RejectVideoFailed',
				genericTrackingEvent({
					postId: postDetails?.id ?? '',
					statusFilter: postPaginationConfig?.status_filter ?? '',
					sourceType: postDetails?.source ?? '',
				}),
			);
			showNotification('Error', 'Something went wrong');
			console.error('Review error:', error);
		} finally {
			setIsProcessing(false);
			setIsRejectModal(false);
		}
	};

	const formik = useFormik({
		initialValues: {
			description: postDetails?.description_text ?? '',
			ctaLink: postDetails?.linkouts?.[0]?.cta_link ?? '',
			ctaText: postDetails?.linkouts?.[0]?.cta_text ?? '',
			activeStatus: activeStatusRef.current,
		},
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: () => {
			handleReview('approve');
		},
	});

	const handleLinkOut = async () => {
		// Create linkouts for API (with filenames only)
		const apiLinkouts =
			postDetails?.linkouts?.map((group: any, index: number) => {
				// Only update the first group or whichever logic you prefer
				if (index === 0) {
					// Extract only the filename from image URLs in links
					const updatedLinks = group.links?.map((link: any) => {
						if (link.image) {
							// Extract filename from the full URL
							const imageUrl = link.image;
							const fileName = imageUrl.split('/').pop(); // Get the last part after the last '/'
							return {
								...link,
								image: fileName,
							};
						}
						return link;
					});

					return {
						...group,
						// Send empty/null CTA when toggle is OFF
						cta_link: formik.values.activeStatus ? formik.values.ctaLink || null : null,
						cta_text: formik.values.activeStatus ? formik.values.ctaText || null : null,
						links: updatedLinks,
					};
				}
				return group;
			}) ?? [];

		// Create linkouts for UI state (with full URLs preserved)
		const uiLinkouts =
			postDetails?.linkouts?.map((group: any, index: number) => {
				if (index === 0) {
					return {
						...group,
						// Respect toggle state for UI preview
						cta_link: formik.values.activeStatus ? formik.values.ctaLink || null : null,
						cta_text: formik.values.activeStatus ? formik.values.ctaText || null : null,
						// Keep original links with full image URLs for UI
						links: group.links,
					};
				}
				return group;
			}) ?? [];

		const payload = {
			cv_id: postDetails?.id,
			description_text: changedDescVal ? convertToSimpleString(changedDescVal) : null,
			description_data: changedDescVal || null,
			linkouts: apiLinkouts,
			attributes: {
				is_house_ad: isHouseAd,
			},
		};
		setIsProcessing(true);

		try {
			// Call both APIs if there's a pending thumbnail change
			const promises = [updateCuratePostAPI(payload)];

			if (pendingThumbnailPath && postDetails?.id) {
				promises.push(
					updateCurateThumbnail({
						video_id: postDetails.id,
						thumbnail_key: pendingThumbnailPath,
					}),
				);
			}

			await Promise.all(promises);

			showNotification('Success', 'Changes saved successfully');
			setHasUnsavedChanges(false);
			// Clear the pending thumbnail path after successful save
			setPendingThumbnailPath(null); // Update the local state to reflect the changes in preview
			if (postDetails) {
				const updatedPostDetails = {
					...postDetails,
					description_data: changedDescVal || postDetails.description_data,
					description_text: changedDescVal
						? convertToSimpleString(changedDescVal)
						: postDetails.description_text,
					linkouts: uiLinkouts, // Use UI linkouts with full URLs preserved
					...(pendingThumbnailPath && {
						thumbnail_url: `${process.env.NEXT_PUBLIC_MEDIA_URL}/${pendingThumbnailPath}`,
					}),
				};
				setPostDetails(updatedPostDetails);
				// Update the original snapshot to the newly saved state
				originalPostDetailsRef.current = updatedPostDetails;
			}
		} catch (error) {
			showNotification('Error', 'Failed to save changes');
			console.error(error);
		} finally {
			setIsProcessing(false);
		}
	};

	const fetchUrlSuggestions = async (id: string) => {
		try {
			// Ensure linkouts payload includes all required fields
			const linkoutsPayload =
				postDetails?.linkouts && postDetails.linkouts[0]
					? [
							{
								cta_link: postDetails.linkouts[0].cta_link || '',
								cta_text: postDetails.linkouts[0].cta_text || '',
								cta_metadata: postDetails.linkouts[0].cta_metadata || null,
								style: postDetails.linkouts[0].style || 1,
								links: postDetails.linkouts[0].links || [],
							},
						]
					: postDetails?.linkouts;

			const res: any = await curateLinkoutSuggestionAPI(id, linkoutsPayload);
			if (res?.code === 200) {
				setSuggestions(res.data.suggestions);
			}
		} catch (error) {
			console.log('Error From Link Out Suggestion', error);
		}
	};

	useEffect(() => {
		if (postDetails?.description_data) {
			setChangedDescVal(postDetails?.description_data || '');
			setMentionInputVal(arrayOfStringToString(postDetails?.description_data || ''));
		}
		if (postDetails?.id) fetchUrlSuggestions(postDetails?.id);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [postDetails?.description_data]);

	// Reset activeStatusRef and originalPostDetailsRef when navigating to a new post (postDetails.id changes)
	useEffect(() => {
		const newActiveStatus = !!postDetails?.linkouts?.[0]?.cta_link;
		activeStatusRef.current = newActiveStatus;
		originalPostDetailsRef.current = postDetails;
		setIsHouseAd(!!postDetails?.monetization && postDetails?.monetization === 'house_ad');

		// Sync the showCtaButton state with the current post's CTA status
		if (newActiveStatus) {
			setShowCtaButton({
				isShow: true,
				ctaLink: postDetails?.linkouts?.[0]?.cta_link ?? '',
				ctaText: postDetails?.linkouts?.[0]?.cta_text ?? '',
			});
			setIsCtaCardView(true);
		} else {
			setShowCtaButton({
				isShow: false,
				ctaLink: '',
				ctaText: '',
			});
			setIsCtaCardView(false);
		}

		// Reset unsaved changes flag when navigating to a new post
		setHasUnsavedChanges(false);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [postDetails?.id]);

	// Mark as unsaved changes when thumbnail is updated
	useEffect(() => {
		if (pendingThumbnailPath) {
			setHasUnsavedChanges(true);
		}
	}, [pendingThumbnailPath]);

	// revert UI to clean state
	const handleCancelChanges = () => {
		// Use immutable snapshot for reset to avoid mutated postDetails state
		const original = originalPostDetailsRef.current;
		const originalLinkout = original?.linkouts?.[0];
		const originalActiveStatus = !!originalLinkout?.cta_link;

		setChangedDescVal(original?.description_data || '');
		setMentionInputVal(arrayOfStringToString(original?.description_data || ''));

		// Reset activeStatus ref to original value
		activeStatusRef.current = originalActiveStatus;

		// Reset Formik fields first
		formik.setFieldValue('description', original?.description_text ?? '');
		formik.setFieldValue('ctaLink', originalLinkout?.cta_link ?? '');
		formik.setFieldValue('ctaText', originalLinkout?.cta_text ?? '');
		formik.setFieldValue('activeStatus', originalActiveStatus);

		// Reset showCtaButton state for preview
		if (originalActiveStatus) {
			setShowCtaButton({
				isShow: true,
				ctaLink: originalLinkout?.cta_link ?? '',
				ctaText: originalLinkout?.cta_text ?? '',
			});
			setIsCtaCardView(true);
		} else {
			setShowCtaButton({
				isShow: false,
				ctaLink: '',
				ctaText: '',
			});
			setIsCtaCardView(false);
		}

		// reset linkouts to initial (default) state
		if (original?.linkouts && postDetails) {
			const cleanedLinkouts = original.linkouts.map((group: any, index: number) => {
				if (index === 0) {
					// Restore original links and CTA from snapshot
					return {
						...group,
						cta_link: originalLinkout?.cta_link ?? null,
						cta_text: originalLinkout?.cta_text ?? null,
						// Restore original links, filtering out only newly added links with temp IDs
						links: group.links.filter(
							(link: any) => !link.id || link.id.toString().length > 10,
						),
					};
				}
				return {
					...group,
					// Restore original links
					links: group.links.filter(
						(link: any) => !link.id || link.id.toString().length > 10,
					),
				};
			});

			setPostDetails({
				...postDetails,
				linkouts: cleanedLinkouts,
			});
		}

		// Clear pending thumbnail path
		setPendingThumbnailPath(null);

		// Reset house ad to original value
		setIsHouseAd(
			!!originalPostDetailsRef.current?.monetization &&
				originalPostDetailsRef.current?.monetization === 'house_ad',
		);

		setHasUnsavedChanges(false);
	};

	const isScheduled = postDetails?.scheduled;

	// Reset local dateAndTime when postDetails refreshes from the API so the
	// freshly-fetched server value is used instead of a stale local override.
	useEffect(() => {
		setDateAndTime('');
	}, [postDetails?.posting?.frequency?.date_time]);

	const rawScheduleDate = dateAndTime || postDetails?.posting?.frequency?.date_time || '';

	const normalizedScheduleDate = rawScheduleDate.includes(' ')
		? rawScheduleDate.replace(' ', 'T') // "2026-02-07 07:49:00" → ISO
		: rawScheduleDate; // already "2026-02-21T10:12"

	const formattedDate = normalizedScheduleDate
		? dayjs(normalizedScheduleDate).format('DD-MM-YYYY')
		: '';
	const formattedTime = normalizedScheduleDate
		? dayjs(normalizedScheduleDate).format('hh:mm A')
		: '';

	return (
		<Card stretch className='rounded-2'>
			<CardHeader className='pb-0'>
				<CardTitle tag='h5' className='fw-semibold mb-0'>
					Post Details{' '}
					{/* Todo: Add condition to visible or hidden this badge based on post status if post is already scheduled */}
					{isScheduled && (
						<span className='bg-gray-300 fs-12px fw-medium rounded text-danger text-gray-800 padding-top-4 padding-right-8 padding-bottom-4 padding-left-8 mx-2'>
							<Icon icon='Restore' size='lg' />{' '}
							{postDetails?.scheduler_name ?? 'Scheduled'}
						</span>
					)}
					{postDetails?.status === 'failed' && (
						<span className='bg-flamingo-300 border border-flamingo-600 fs-10px px-2 py-1.5 rounded text-danger mx-2'>
							Failed to post
						</span>
					)}
				</CardTitle>
			</CardHeader>
			<CardBody isScrollable className='pb-0'>
				<div className='row'>
					<RejectLoopModalNew
						loopId={postDetails?.loop.id ?? ''}
						isOpen={isRejectModal}
						setIsOpen={setIsRejectModal}
						selectedVideos={[postDetails?.id ?? '']}
						isLoading={
							!!postDetails?.loop?.id &&
							groupActionLoading[postDetails.loop.id]?.loading &&
							groupActionLoading[postDetails.loop.id]?.status === 'reject'
						}
						onSubmit={(reason) => {
							// Handle rejection using the same flow as approve
							handleReview('reject', reason);
						}}
						onSuccess={() => null}
					/>

					<SchedulePostModal
						source='reschedule'
						open={openReschedulePost}
						selectedVideoIds={[postDetails?.id ?? '']}
						setOpen={setOpenReschedulePost}
						handleCancel={() => setOpenReschedulePost(false)}
						onResponse={(value) => {
							setDateAndTime(value?.scheduleDate);
							if (onRescheduleSuccess) onRescheduleSuccess();
						}}
						scheduleDetails={{
							scheduleDate: postDetails?.posting?.frequency?.date_time,
							timeZone: postDetails?.posting?.frequency?.time_zone,
						}}
					/>

					{/* Todo: Implement cancel schedule post pending flow */}
					<GenericModal
						config={modalConfigs.cancelScheduledPost}
						isOpen={openCancelScheduledPost}
						onClose={() => {
							setOpenCancelScheduledPost(false);
						}}
						isLoading={isLoading}
						onProceed={async () => {
							const payload = {
								videos: [postDetails?.id],
								posting: null,
							};
							setIsLoading(true);
							try {
								const res = await bulkPatchSchedulerAPI(payload);

								if (res.code === 200) {
									showNotification(
										<>
											<Icon
												icon='check'
												color='success'
												size='lg'
												className='me-2'
											/>{' '}
											{
												schedulerMessages.postScheduling.cancelScheduledPost
													.success
											}
										</>,
										schedulerMessages.postScheduling.cancelScheduledPost
											.description,
									);
									setOpenCancelScheduledPost(false);
									if (postDetails?.has_next) {
										// @ts-ignore
										setPostPaginationConfig((prev: any) => ({
											...prev,
											video_uuid: postDetails?.id,
											next_page: true,
											prev_page: false,
										}));
									} else {
										await router.push({
											pathname: '/curate/activity/view-post-details',
											query: {
												...router.query,
												status: 'pending',
											},
										});

										// @ts-ignore
										await setPostPaginationConfig((prev: any) => ({
											...prev,
											video_uuid: postDetails?.id,
											status_filter: 'pending',
											next_page: true,
											prev_page: false,
										}));
									}
								}
							} catch {
								showNotification(
									schedulerMessages.postScheduling.cancelScheduledPost.failed,
									'',
								);
							} finally {
								setIsLoading(false);
							}
						}}
					/>
					{isScheduled && (
						<Alert className='mt-2 border-radius-8 fs-12px bg-l10-warning border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
							This post is scheduled to go live on {formattedDate} at {formattedTime}.{' '}
							<Button
								className='p-0 m-0 rounded-0 ms-1 text-decoration-underline'
								isLink
								onClick={() => setOpenReschedulePost(true)}>
								Reschedule post
							</Button>
						</Alert>
					)}

					<div className='col-12'>
						{/* <DescriptionInput
							description={postDetails?.description_text ?? ''}
							descriptionData={postDetails?.description_text ?? ''}
							maxCharLength={2000}
							videoId={postDetails?.id ?? ''}
							onUpdateSuccess={(data) => {
								if (postDetails) {
									setPostDetails({
										...postDetails,
										description: data?.description,
									});
								}
							}}
							inputLabelClassName='form-label fs-14px text-gray-800 fw-medium'
						/> */}
						<MentionsInput
							label='Description'
							postId={postDetails?.id ?? ''}
							formik={formik}
							onChange={(e) => {
								setChangedDescVal(e);
								setHasUnsavedChanges(true);
							}}
							maxLength={2000}
							mentionInputVal={mentionInputVal}
							setMentionInputVal={setMentionInputVal}
						/>
					</div>

					{postDetails?.transcript && (
						<div className='col-12 mt-4'>
							<p className='form-label fs-14px text-gray-800 fw-medium'>Transcript</p>
							<ExpandableText
								text={postDetails?.transcript}
								buttonText={{
									collapse: 'Read more',
									expand: 'Read less',
								}}
								displayUrlsAsLinks
								inClipit
							/>
						</div>
					)}

					<div className='col-12 mt-4'>
						<LinkoutsModify
							linkouts={linkouts ?? []}
							onLinkoutsReorder={(arg) => {
								reorderLinks(arg);
								setHasUnsavedChanges(true);
							}}
							onAddOrUpdateLinkout={(arg) => {
								addOrUpdateLinkout(arg);
								setHasUnsavedChanges(true);
							}}
							onRemoveLinkout={(arg) => {
								removeLinkout(arg);
								setHasUnsavedChanges(true);
								// When last link is deleted, turn off CTA toggle
								if (linkouts && linkouts[0]?.links?.length === 1) {
									activeStatusRef.current = false;
									formik.setFieldValue('activeStatus', false);
								}
							}}
							permissionId='posts'
							videoId={postDetails?.id}
							suggestions={suggestions}
							onSuggestionsUpdate={setSuggestions}
							brandId={postDetails?.community?.destination_brand.brand_id}
						/>
					</div>

					{linkouts && linkouts[0]?.links?.length > 0 && (
						<div className='col-12'>
							<AddToggleButton
								formik={formik}
								ctaLink={cta?.link ?? ''}
								onChangeAddButton={(
									newActiveStatus,
									currentCtaLink,
									currentCtaText,
								) => {
									setHasUnsavedChanges(true);
									// Update ref to persist activeStatus across reinitializations
									activeStatusRef.current = newActiveStatus;
									// Update postDetails immediately for real-time preview
									if (postDetails) {
										const updatedLinkouts = postDetails.linkouts?.map(
											(linkout: any, index: number) => {
												if (index === 0) {
													return {
														...linkout,
														cta_link: newActiveStatus
															? (currentCtaLink ??
																formik.values.ctaLink)
															: null,
														cta_text: newActiveStatus
															? (currentCtaText ??
																formik.values.ctaText)
															: null,
														links: linkout.links,
													};
												}
												return linkout;
											},
										);
										setPostDetails({
											...postDetails,
											linkouts: updatedLinkouts,
										});
									}
								}}
								suggestions={suggestions}
								existingLinkoutUrls={linkouts[0].links.map(
									(link: any) => link.link,
								)}
								onChangeValues={() => {
									setHasUnsavedChanges(true);
								}}
								videoId={postDetails?.id}
								linkouts={postDetails?.linkouts}
								onSuggestionsUpdate={setSuggestions}
								brandId={postDetails?.community?.destination_brand.brand_id}
							/>
						</div>
					)}
					{/* Monetization Section */}
					<Monetization
						type='not-approved'
						monitizationType={postDetails?.monetization}
						onHouseAdToggle={() => null}
						videoId={postDetails?.id}
						isDestinationBrand={brandId === postDetails?.destination_brand?.brand_id}
					/>
				</div>
			</CardBody>
			<CardFooter className='flex-column gap-3'>
				<div className='border-top border-1 d-flex w-100' />
				<div className='d-flex align-items-center justify-content-end w-100 gap-3'>
					{hasUnsavedChanges ? (
						<>
							<Button
								color='primary'
								isLink
								onClick={handleCancelChanges}
								isDisable={isProcessing}>
								Reset
							</Button>

							<Button
								color='primary'
								onClick={handleLinkOut}
								isDisable={
									!formik.isValid ||
									isProcessing ||
									(!formik.values.ctaLink && formik.values.activeStatus) ||
									(!formik.values.ctaText && formik.values.activeStatus)
								}>
								{isProcessing ? (
									<>
										<Spinner isSmall inButton /> Saving...
									</>
								) : (
									'Save'
								)}
							</Button>
						</>
					) : (
						<>
							{/* Todo: Implement cancel schedule post flow once done from design side */}
							{isScheduled && (
								<Button
									color='danger'
									isLink
									onClick={() => setOpenCancelScheduledPost(true)}
									isDisable={isProcessing}>
									Cancel Scheduled Post
								</Button>
							)}
							{/* Todo: Hide Reject button if post is already schedules */}
							{!isScheduled && (
								<Button
									color='danger'
									isLink
									onClick={() => setIsRejectModal(true)}
									isDisable={isProcessing}>
									Reject
								</Button>
							)}
							<Button
								type='submit'
								color='primary'
								onClick={formik.handleSubmit}
								isDisable={!formik.isValid || isProcessing}>
								{isProcessing ? (
									<>
										<Spinner isSmall inButton /> Posting Video
									</>
								) : (
									'Approve & Post'
								)}
							</Button>
						</>
					)}
				</div>
			</CardFooter>
		</Card>
	);
};

export default NotApprovedPostDetails;
