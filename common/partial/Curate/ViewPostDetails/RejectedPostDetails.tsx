import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFormik } from 'formik';
import Link from 'next/link';
import * as Yup from 'yup';
import { generatePath } from '@hooks/useBrandRouter';
import Card, { CardBody, CardFooter, CardHeader, CardTitle } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { postReviewVideosAPI } from '@common/partial/OnboardSteps/BuildCommunities/api';
import showNotification from '@components/extras/showNotification';
import ExpandableText from '@common/partial/ExpandableText';
import Icon from '@components/icon/Icon';
// import AddToggleButton from '@common/partial/ManagePosts/AddToggleButton';
// import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import { convertToSimpleString } from '@components/forms/MentionsInput/stringsFunctions';
import Alert from '@components/bootstrap/Alert';
import { flexibleUrlRegex } from '@lib/regex';
// import { postCurateLinkOutAPI } from '@lib/api/curate-post';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import DescriptionInput from './DescriptionInput';
// import RejectLoopModalNew from '../ImportVideos/ListView/RejectLoopModalNew';
import { useCuratePostStore } from '../Context';
import { dashboardPagesMenu } from '../../../../menu';
import { genericTrackingEvent } from './helpers';

// interface IRejectedPostDetails {
// 	cta?: { text: string; link: string };
// 	linkouts?: any[];
// }

const RejectedPostDetails = () => {
	const { track } = useRudderEvents();
	const {
		postDetails,
		setPostDetails,
		// setPostPaginationConfig,
		// addOrUpdateLinkout,
		// reorderLinks,
		// removeLinkout,
	} = useCuratePostStore();
	const router = useRouter();
	const searchParams = useSearchParams();
	// const [showRejectModal, setShowRejectModal] = useState(false);
	const [isProcessing, setIsProcessing] = useState(false);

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

	const handleReview = async (status: 'approve' | 'reject' | 'restore') => {
		if (!postDetails?.loop?.id || !postDetails?.post_id) {
			showNotification('Error', 'Missing required data for review');
			return;
		}

		setIsProcessing(true);
		try {
			const payload: any = {
				loopId: postDetails.loop.id,
				videos: [postDetails.post_id],
				status,
			};

			const response = await postReviewVideosAPI(payload);

			if (response?.data?.restored_count > 0) {
				track(
					'VideoRestored',
					genericTrackingEvent({
						postId: postDetails?.id ?? '',
						statusFilter: 'rejected',
						sourceType: postDetails?.source ?? '',
					}),
				);
				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' /> Videos have
						been restored
					</>,
					<>
						Selected videos have been restored, to approve posts
						<Link
							href={generatePath(dashboardPagesMenu.curate.subMenu.activity.path)}
							className='text-white'>
							{' '}
							Go to Activity
						</Link>
					</>,
				);

				// Update URL to reflect that we're now viewing pending videos
				const currentParams = new URLSearchParams(searchParams.toString());
				currentParams.set('status', 'pending');

				// Update the current video's status in the UI to reflect the restore action
				// This provides instant feedback that the video is now pending approval
				if (postDetails) {
					setPostDetails({
						...postDetails,
						status: 'pending',
					});
				}

				// Trigger pagination to fetch the next rejected video in the queue
				// Setting next_page to true will cause the useEffect in the parent to fetch
				// const currentVideoId = postDetails?.id;
				// @ts-ignore
				// setPostPaginationConfig((prev: any) => ({
				// 	...prev,
				// 	video_uuid: currentVideoId,
				// 	next_page: true,
				// 	prev_page: false,
				// }));

				router.replace(`?${currentParams.toString()}`);
			} else {
				track(
					'RestoreVideoFailed',
					genericTrackingEvent({
						postId: postDetails?.id ?? '',
						statusFilter: 'rejected',
						sourceType: postDetails?.source ?? '',
					}),
				);
				showNotification('Error', 'Failed to process the review');
			}
		} catch (error) {
			track(
				'RestoreVideoFailed',
				genericTrackingEvent({
					postId: postDetails?.id ?? '',
					statusFilter: 'rejected',
					sourceType: postDetails?.source ?? '',
				}),
			);
			showNotification('Error', 'Something went wrong');
			console.error('Review error:', error);
		} finally {
			setIsProcessing(false);
			// setShowRejectModal(false);
		}
	};

	const formik = useFormik({
		initialValues: {
			description: postDetails?.description_text ?? '',
			ctaLink: postDetails?.linkouts?.[0]?.cta_link ?? '',
			ctaText: postDetails?.linkouts?.[0]?.cta_text ?? '',
			activeStatus: !!postDetails?.linkouts?.[0]?.cta_link,
		},
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: () => {
			handleReview('restore');
		},
	});

	// console.log('postDetails', postDetails);

	// const handleLinkOut = () => {
	// 	console.log('hello');
	// 	const payload = {
	// 		video_id: postDetails?.id,
	// 		linkouts: postDetails?.linkouts,
	// 	};
	// 	postCurateLinkOutAPI(payload)
	// 		.then((res) => {
	// 			console.log('res', res);
	// 		})
	// 		.catch((error) => console.log('error', error));
	// };

	return (
		<Card stretch className='rounded-2'>
			<CardHeader className='pb-0'>
				<CardTitle tag='h5' className='fw-semibold mb-0'>
					Post Details
				</CardTitle>
			</CardHeader>
			<CardBody isScrollable>
				<div className='row'>
					{/* <RejectLoopModalNew
						communityName={postDetails?.community.name}
						loopName={postDetails?.loop.name}
						loopId={postDetails?.loop.id ?? ''}
						isOpen={showRejectModal}
						setIsOpen={setShowRejectModal}
						selectedVideos={[postDetails?.id ?? '']}
					/> */}

					<div className='col-12'>
						<DescriptionInput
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

					{/* <div className='col-12 mt-4'>
						<LinkoutsModify
							linkouts={linkouts ?? []}
							onLinkoutsReorder={(arg) => reorderLinks(arg)}
							onAddOrUpdateLinkout={addOrUpdateLinkout}
							onRemoveLinkout={removeLinkout}
							permissionId='posts'
						/>
					</div>

					{linkouts && linkouts[0]?.links?.length > 0 && (
						<>
							<div className='col-12'>
								<AddToggleButton
									formik={formik}
									ctaLink={cta?.link ?? ''}
									existingLinkoutUrls={linkouts[0].links.map((link: any) => link.link)}
								/>
							</div>
							{postDetails?.status === 'pending' && (
								<div className='col-12 text-end'>
									<Button color='primary' onClick={handleLinkOut}>
										Save
									</Button>
								</div>
							)}
						</>
					)} */}

					{postDetails?.reviewer_email && postDetails?.reject_reason && (
						<div className='col-12'>
							<Alert className='bg-l10-danger border-danger-subtle w-full border-radius-8 border border-1 fw-medium text-gray-700 py-2 mb-0 mt-3 mb-2'>
								<div className='d-flex align-items-center gap-3'>
									<Icon
										icon='info'
										color='danger'
										className='flex-shrink-0'
										size='lg'
									/>
									<p className='mb-0'>
										<span className='d-block text-gray-900 fs-12px'>
											This video was rejected by{' '}
											<b>{postDetails?.reviewer_email}</b>
										</span>
										<small className='text-gray-600 fs-10px'>
											{postDetails?.reject_reason}{' '}
										</small>
									</p>
								</div>
							</Alert>
						</div>
					)}
				</div>
			</CardBody>
			<CardFooter className='flex-column gap-3'>
				<div className='border-top border-1 d-flex w-100' />
				<div className='d-flex align-items-center justify-content-end w-100 gap-3'>
					<Button
						type='submit'
						color='primary'
						onClick={formik.handleSubmit}
						isDisable={!formik.isValid || isProcessing}>
						{isProcessing && <Spinner isSmall inButton />}
						Restore
					</Button>
				</div>
			</CardFooter>
		</Card>
	);
};

export default RejectedPostDetails;
