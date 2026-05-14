import { useFormik } from 'formik';
import * as Yup from 'yup';
import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import AddToggleButton from '@common/partial/ManagePosts/AddToggleButton';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import { useEffect, useState, useRef } from 'react';
// import PostActionModal from '@common/partial/ManagePosts/PostActionModal';
import { updatePostAPI, updateVideoCatTopic } from '@lib/api/post';
import showNotification from '@components/extras/showNotification';
import MentionsInput from '@components/forms/MentionsInput';
import {
	arrayOfStringToString,
	convertToSimpleString,
} from '@components/forms/MentionsInput/stringsFunctions';
import Spinner from '@components/bootstrap/Spinner';
import { flexibleUrlRegex } from '@lib/regex';
import { useOptionsStore } from '@providers/store';
import Icon from '@components/icon/Icon';
import CategoryTopicDrawer from '@common/partial/ManagePosts/CategoryTopicModal';
import ExpandableText from '@common/partial/ExpandableText';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { useCuratePostStore } from '../Context';
import Monetization from './Monetization';

interface IApprovedPostDetails {
	postId: string;
	description: string;
	cta?: { text: string; link: string };
	linkouts?: any[];
}

const ApprovedPostDetails = ({ postId, description, cta, linkouts }: IApprovedPostDetails) => {
	const {
		postDetails,
		setPostDetails,
		reorderLinks,
		addOrUpdateLinkout,
		removeLinkout,
		// resetLinkoutDetails
		isResetEnable,
		setIsResetEnable,
	} = useCuratePostStore();
	const [isResetModalOpen, setIsResetModalOpen] = useState(false);
	const [changedDescVal, setChangedDescVal] = useState('');
	const [mentionInputVal, setMentionInputVal] = useState('');
	const [categoryTopic, setCategoryTopic] = useState({
		category_id: '',
		category: '',
		topic_id: '',
		topic: '',
	});
	const [isCatTopicModalOpen, setIsCatTopicModalOpen] = useState(false);
	const brandId = useOptionsStore.getState().brand?.brand_id;
	const activeStatusRef = useRef(!!cta?.link);
	// Immutable snapshot of originally loaded post details
	const originalPostDetailsRef = useRef(postDetails);
	const { setIsCtaCardView, setShowCtaButton } = useManagePostsStore((state) => ({
		setIsCtaCardView: state.setIsCtaCardView,
		setShowCtaButton: state.setShowCtaButton,
	}));

	const defaultPostThumbnail = useManagePostsStore.getState().defaultPostDetails?.thumbnail_url;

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

	const updateLinkStructure = (val: any) => {
		const [linkout] = postDetails?.linkouts || [];
		if (!linkout) return null;

		// Check if links array is empty, return empty array if so
		if (!linkout.links || linkout.links.length === 0) return [];

		return [
			{
				...linkout,
				// Only include CTA if toggle is ON
				cta_link: val.activeStatus ? val.ctaLink || null : null,
				cta_text: val.activeStatus ? val.ctaText || null : null,
				links: linkout.links.map((item) => {
					// Create a new object based on item
					const newItem = { ...item };

					// Apply the image transformation logic
					if (item.image !== undefined) {
						newItem.image = item.image ? `${item.image.split('/').pop()}` : item.image;
					}

					return newItem;
				}),
			},
		];
	};

	const formik = useFormik({
		initialValues: {
			description: description ?? '',
			ctaLink: cta?.link ?? '',
			ctaText: cta?.text ?? '',
			activeStatus: activeStatusRef.current,
		},
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const linkStructure = updateLinkStructure(values);
			const payload = {
				cv_id: postId,
				description_text: changedDescVal ? convertToSimpleString(changedDescVal) : null,
				description_data: changedDescVal || null,
				linkouts: linkStructure,
				...(defaultPostThumbnail !== postDetails?.thumbnail_url && {
					video_thumbnail: postDetails?.thumbnail_url?.split('/')?.pop() ?? null,
				}),
			};
			updatePostAPI(payload)
				.then((data) => {
					if (data.code === 200) {
						showNotification('Success', 'Post details successfully updated.');
						setIsResetEnable(false);
						// Update the local context with new values to reflect in preview
						if (postDetails) {
							const updatedLinkouts = postDetails.linkouts?.map(
								(linkout: any, index: number) => {
									if (index === 0) {
										return {
											...linkout,
											// Only update CTA if toggle is ON, otherwise set to null
											cta_link: values.activeStatus ? values.ctaLink : null,
											cta_text: values.activeStatus ? values.ctaText : null,
											// Preserve original links with full image URLs for UI
											links: linkout.links,
										};
									}
									return linkout;
								},
							);
							const updatedPostDetails = {
								...postDetails,
								description_data: changedDescVal || postDetails.description_data,
								description_text: changedDescVal
									? convertToSimpleString(changedDescVal)
									: postDetails.description_text,
								linkouts: updatedLinkouts,
								...(defaultPostThumbnail !== postDetails?.thumbnail_url && {
									thumbnail_url: postDetails?.thumbnail_url,
								}),
							};
							setPostDetails(updatedPostDetails);
							// Update the original snapshot to the newly saved state
							originalPostDetailsRef.current = updatedPostDetails;
						}
					}
				})
				.catch((error) => error)
				.finally(() => setSubmitting(false));
		},
	});

	const handlePostDetailsReset = () => {
		// Use immutable snapshot for reset
		const original = originalPostDetailsRef.current;
		const originalLinkout = original?.linkouts?.[0];
		const originalActiveStatus = !!originalLinkout?.cta_link;

		// Reset activeStatus ref to original value
		activeStatusRef.current = originalActiveStatus;

		// Reset Formik fields first
		formik.setFieldValue('description', original?.description_text ?? description);
		formik.setFieldValue('activeStatus', originalActiveStatus);
		formik.setFieldValue('ctaLink', originalLinkout?.cta_link ?? '');
		formik.setFieldValue('ctaText', originalLinkout?.cta_text ?? '');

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

		// Reset postDetails linkouts to original state including links
		if (original?.linkouts && postDetails) {
			const resetLinkouts = original.linkouts.map((group: any, index: number) => {
				if (index === 0) {
					return {
						...group,
						cta_link: originalLinkout?.cta_link ?? null,
						cta_text: originalLinkout?.cta_text ?? null,
						// Restore original links from snapshot
						links: group.links,
					};
				}
				return group;
			});

			setPostDetails({
				...postDetails,
				linkouts: resetLinkouts,
			});
		}

		setMentionInputVal(
			original?.description_data ? arrayOfStringToString(original.description_data) : '',
		);
		setIsResetModalOpen(false);
		// resetLinkoutDetails();
		setIsResetEnable(false);
	};

	useEffect(() => {
		setChangedDescVal(postDetails?.description_data || '');
		setMentionInputVal(arrayOfStringToString(postDetails?.description_data || ''));
		// track('PostDetailsAppeared', {});
		setCategoryTopic({
			category: postDetails?.category || '',
			category_id: postDetails?.category_id || '',
			topic: postDetails?.topic || '',
			topic_id: postDetails?.topic_id || '',
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [postDetails]);

	// Reset activeStatusRef and originalPostDetailsRef when navigating to a new post (postId changes)
	useEffect(() => {
		const newActiveStatus = !!cta?.link;
		activeStatusRef.current = newActiveStatus;
		originalPostDetailsRef.current = postDetails;

		// Sync the showCtaButton state with the current post's CTA status
		if (newActiveStatus) {
			setShowCtaButton({
				isShow: true,
				ctaLink: cta?.link ?? '',
				ctaText: cta?.text ?? '',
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
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [postId]);

	const saveCatTopDetails = (selectedItems: any) => {
		updateVideoCatTopic({
			video_uuid: postId,
			category_id: selectedItems.category_id,
			topic_id: selectedItems.topic_id,
			brand_id: brandId?.toString() || '',
		})
			.then((data) => {
				if (data.code === 200) {
					showNotification('Success', 'Category and Topic successfully updated.');
					setCategoryTopic(selectedItems);
				}
			})
			.catch((error) => error);
	};

	return (
		<>
			{/* <PostActionModal
				action='reset_changes'
				onSuccess={handlePostDetailsReset}
				isModalOpen={isResetModalOpen}
				setIsModalOpen={setIsResetModalOpen}
			/> */}

			<GenericModal
				isOpen={isResetModalOpen}
				config={modalConfigs.resetPostDetails}
				onClose={() => setIsResetModalOpen(false)}
				onProceed={() => handlePostDetailsReset()}
			/>

			<Card stretch className='rounded-2'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h5' className='fw-semibold'>
							Post Details
						</CardTitle>
					</CardLabel>
				</CardHeader>
				<CardBody isScrollable className='pt-0'>
					<div className='row'>
						<div className='col-12'>
							<MentionsInput
								label='Description'
								postId={postId}
								formik={formik}
								onChange={(e) => {
									setChangedDescVal(e);
									setIsResetEnable(true);
								}}
								maxLength={2000}
								mentionInputVal={mentionInputVal}
								setMentionInputVal={setMentionInputVal}
								disabled={isReadOnlyField('posts')}
							/>
						</div>

						{postDetails?.transcript && (
							<div className='col-12 mt-4'>
								<p className='form-label fs-14px text-gray-800 fw-medium'>
									Transcript
								</p>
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
								onLinkoutsReorder={(arg) => reorderLinks(arg)}
								onAddOrUpdateLinkout={addOrUpdateLinkout}
								onRemoveLinkout={(position) => {
									removeLinkout(position);
									// When last link is deleted, turn off CTA toggle and mark as unsaved
									if (linkouts && linkouts[0]?.links?.length === 1) {
										activeStatusRef.current = false;
										formik.setFieldValue('activeStatus', false);
										setIsResetEnable(true);
									}
								}}
								permissionId='posts'
								videoId={postDetails?.id}
								brandId={postDetails?.community?.destination_brand.brand_id}
							/>
						</div>

						{linkouts && linkouts[0]?.links?.length > 0 && (
							<div className='col-12'>
								<AddToggleButton
									formik={formik}
									ctaLink={cta?.link ?? ''}
									videoId={postDetails?.id}
									linkouts={postDetails?.linkouts}
									existingLinkoutUrls={linkouts[0].links.map(
										(link: any) => link.link,
									)}
									brandId={postDetails?.community?.destination_brand.brand_id}
									onChangeAddButton={(
										newActiveStatus,
										currentCtaLink,
										currentCtaText,
									) => {
										setIsResetEnable(true);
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
								/>
							</div>
						)}
						<div>
							{categoryTopic.category !== '' && categoryTopic.topic !== '' && (
								<span className='form-label fs-14px text-gray-800 fw-medium'>
									Category and Topic
								</span>
							)}

							<div className='align-items-center d-flex justify-content-between w-100'>
								<div className='mt-3 d-flex align-items-center gap-3'>
									<Button
										icon='Edit'
										rounded={1}
										color='light'
										isLight
										isDisable={!hasPermission('posts', 'edit')}
										onClick={() => {
											setIsCatTopicModalOpen(true);
										}}
										className='bg-gray-100'
										style={{
											opacity: !hasPermission('posts', 'edit') ? 0.5 : 1,
										}}>
										{categoryTopic.category}
									</Button>
									<Icon
										icon='KeyboardArrowRight'
										size='2x'
										className='flex-shrink-0 text-gray-600'
									/>
									<Button
										icon='Edit'
										rounded={1}
										color='light'
										isLight
										isDisable={!hasPermission('posts', 'edit')}
										onClick={() => {
											setIsCatTopicModalOpen(true);
										}}
										className='bg-gray-100'
										style={{
											opacity: !hasPermission('posts', 'edit') ? 0.5 : 1,
										}}>
										{categoryTopic.topic}
									</Button>
								</div>
							</div>

							<CategoryTopicDrawer
								details={categoryTopic}
								isDrawerOpen={isCatTopicModalOpen}
								setIsDrawerOpen={setIsCatTopicModalOpen}
								onSave={(selectedValue) => {
									saveCatTopDetails(selectedValue);
								}}
							/>
							{/* Monetization Section */}
							<Monetization
								type='approved'
								videoId={postId}
								onHouseAdToggle={() => null}
								monitizationType={postDetails?.monetization}
								isDestinationBrand={
									brandId === postDetails?.destination_brand?.brand_id
								}
							/>
						</div>
					</div>
				</CardBody>
				<CardFooter className='flex-column gap-3'>
					<div className='border-top border-1 d-flex w-100' />
					<div className='d-flex align-items-center justify-content-end w-100 gap-3'>
						<Button
							color='primary'
							isLink
							onClick={() => setIsResetModalOpen(true)}
							isDisable={formik.isSubmitting || !isResetEnable}>
							Reset
						</Button>
						<Button
							color='primary'
							onClick={formik.handleSubmit}
							isDisable={
								!hasPermission('posts', 'edit') ||
								!formik.isValid ||
								formik.isSubmitting
							}>
							{formik.isSubmitting && <Spinner isSmall inButton />}
							Save
						</Button>
					</div>
				</CardFooter>
			</Card>
		</>
	);
};

export default ApprovedPostDetails;
