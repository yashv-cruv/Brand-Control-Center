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
import { useEffect, useState } from 'react';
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
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import Monetization from '@common/partial/Curate/ViewPostDetails/Monetization';

interface IPostDetails {
	postId: string;
	description: string;
	cta: { text: string; link: string };
	linkouts: any[];
}

const PostDetails = ({ postId, description, cta, linkouts }: IPostDetails) => {
	const {
		post,
		reorderLinks,
		addOrUpdateLinkout,
		removeLinkout,
		resetLinkoutDetails,
		isResetEnable,
		setIsResetEnable,
	} = useManagePostsStore();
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
		const [linkout] = post?.linkouts || [];
		if (!linkout) return null;

		// Check if links array is empty, return null if so
		if (!linkout.links || linkout.links.length === 0) return null;

		return [
			{
				...linkout,
				...(typeof val.ctaLink === 'string' && { cta_link: val.ctaLink }),
				...(typeof val.ctaText === 'string' && { cta_text: val.ctaText }),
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
			ctaLink: cta.link,
			ctaText: cta.text,
			activeStatus: !!cta.link,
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
				...(defaultPostThumbnail !== post?.thumbnail_url && {
					video_thumbnail: post?.thumbnail_url?.split('/')?.pop() ?? null,
				}),
			};
			updatePostAPI(payload)
				.then((data) => {
					if (data.code === 200) {
						showNotification('Success', 'Post details successfully updated.');
						setIsResetEnable(false);
						// Update the store with new CTA values to reflect in preview
						if (post) {
							const updatedLinkouts = post.linkouts?.map(
								(linkout: any, index: number) => {
									if (index === 0) {
										return {
											...linkout,
											cta_link: values.activeStatus ? values.ctaLink : '',
											cta_text: values.activeStatus ? values.ctaText : '',
										};
									}
									return linkout;
								},
							);
							useManagePostsStore.setState({
								post: {
									...post,
									description_data: changedDescVal || post.description_data,
									description_text: changedDescVal
										? convertToSimpleString(changedDescVal)
										: post.description_text,
									linkouts: updatedLinkouts,
									...(defaultPostThumbnail !== post?.thumbnail_url && {
										thumbnail_url: post?.thumbnail_url,
									}),
								},
								defaultPostDetails: {
									...post,
									description_data: changedDescVal || post.description_data,
									description_text: changedDescVal
										? convertToSimpleString(changedDescVal)
										: post.description_text,
									linkouts: updatedLinkouts,
									...(defaultPostThumbnail !== post?.thumbnail_url && {
										thumbnail_url: post?.thumbnail_url,
									}),
								},
							});
						}
					}
				})
				.catch((error) => error)
				.finally(() => setSubmitting(false));
		},
	});

	const handlePostDetailsReset = () => {
		formik.setFieldValue('description', description);
		formik.setFieldValue('activeStatus', !!cta.link);
		formik.setFieldValue('ctaLink', cta.link);
		formik.setFieldValue('ctaText', cta.text);
		setMentionInputVal(description ? arrayOfStringToString(description) : '');
		setIsResetModalOpen(false);
		resetLinkoutDetails();
		setIsResetEnable(false);
	};

	useEffect(() => {
		if (post?.description_data) {
			setChangedDescVal(post?.description_data);
			setMentionInputVal(arrayOfStringToString(post?.description_data));
		}
		// track('PostDetailsAppeared', {});
		setCategoryTopic({
			category: post?.category || '',
			category_id: post?.category_id || '',
			topic: post?.topic || '',
			topic_id: post?.topic_id || '',
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [post]);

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

			<Card stretch className='rounded-4'>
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

						<div className='col-12 mt-4'>
							<LinkoutsModify
								linkouts={linkouts ?? []}
								onLinkoutsReorder={(arg) => reorderLinks(arg)}
								onAddOrUpdateLinkout={addOrUpdateLinkout}
								onRemoveLinkout={removeLinkout}
								permissionId='posts'
								brandId={post?.brand_id}
							/>
						</div>

						{linkouts[0]?.links?.length > 0 && (
							<div className='col-12'>
								<AddToggleButton
									formik={formik}
									ctaLink={cta.link}
									videoId={postId}
									linkouts={linkouts}
									existingLinkoutUrls={linkouts[0].links.map(
										(link: any) => link.link,
									)}
									brandId={post?.brand_id}
								/>
							</div>
						)}
						<div>
							{categoryTopic.category !== '' && categoryTopic.topic !== '' && (
								<span className='text-gray-800 fw-medium'>Category and Topic</span>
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
						</div>
						{/* Monetization Section */}
						<Monetization
							type='approved'
							videoId={postId}
							onHouseAdToggle={() => null}
							monitizationType={post?.monetization}
							isDestinationBrand={brandId === post?.brand_id}
						/>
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

export default PostDetails;
