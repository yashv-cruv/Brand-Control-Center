import React, { useState } from 'react';
import classNames from 'classnames';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Button from '@components/bootstrap/Button';
import { defaultImg } from '@common/function/onImageError';
import { fetchMetaDataAPI } from '@lib/api/onbordingstep';
import Spinner from '@components/bootstrap/Spinner';
import { uploadThumbnailAPI } from '@lib/api/post';
import showNotification from '@components/extras/showNotification';
import { flexibleUrlRegex } from '@lib/regex';
import { updateFirstLink } from '@common/function/linkoutsUtils';
import { getBlobOrImage } from '@common/function/getBloborImage';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import ImageCropperModal, { ThumbnailPreview } from './LinkoutThumbnailModal';
import { useBuildCommunitiesStore } from './store';
import { TLinkouts } from './types';
import { debounce } from '../../../../helpers/helpers';
// import DeleteLinkoutModal from './DeleteLinkoutModal';

const getUrlMetadataDebounce = debounce(
	({ urlInputValue, formik, setImageUrl, convertImageUrlToBlob, setIsFetching }) => {
		fetchMetaDataAPI({ url: urlInputValue })
			.then((res: any) => {
				if (res.data) {
					formik.setFieldValue('linkTitle', res.data.title ?? '');
					if (res.data.image) {
						setImageUrl(res.data.image);
						convertImageUrlToBlob(res.data.image);
					}
				}
			})
			.catch(() => {
				formik.setFieldValue('linkTitle', '');
				setImageUrl(null);
			})
			.finally(() => setIsFetching(false));
	},
	500,
);

const EditLinkout = ({
	videoId,
	loopId,
	videoStaus,
	linkoutsDetails,
}: {
	videoId: string;
	loopId: string;
	videoStaus: string;
	linkoutsDetails: TLinkouts;
}) => {
	const { updateLinkout, deleteVideoLinkouts } = useBuildCommunitiesStore((state) => ({
		updateLinkout: state.updateVideoLinkouts,
		deleteVideoLinkouts: state.deleteVideoLinkouts,
	}));

	const [isEditable, setIsEditable] = useState(false);
	const [isFetching, setIsFetching] = useState(false);
	const [uploadedImage, setUploadedImage] = useState<any>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const validationSchema = Yup.object({
		url: Yup.string().required('Required').matches(flexibleUrlRegex, 'Invalid URL'),
		linkTitle: Yup.string()
			.nullable()
			.max(56, 'Link title is too long')
			.test('not-only-spaces', 'Invalid title', (value: any) => value?.trim() !== ''),
	});

	const uploadThumbnail = (thumbail: File, payload: any) => {
		uploadThumbnailAPI(`uploads/linkouts/${thumbail.name}`, thumbail)
			.then(async (data) => {
				if (data) {
					await updateLinkout(videoId, loopId, payload);
					setIsSubmitting(false);
					setIsEditable(false);
				}
			})
			.catch(() => {
				showNotification('Error', 'Upload image later or try another thumbnail');
				setIsSubmitting(false);
			});
	};

	const formik = useFormik({
		validationSchema,
		initialValues: {
			url: linkoutsDetails?.links[0]?.link ?? '',
			linkTitle: linkoutsDetails?.links[0]?.title ?? '',
			thumbnailURL: linkoutsDetails?.links[0]?.image ?? '',
		},
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			setIsSubmitting(true);
			if (
				uploadedImage?.name &&
				values.thumbnailURL.split('/').pop() !== uploadedImage?.name
			) {
				const payload = {
					...linkoutsDetails,
					links: updateFirstLink(values, uploadedImage?.name, linkoutsDetails),
				};
				uploadThumbnail(uploadedImage, payload);
			} else {
				const linkoutsDetailsNew = {
					cta_text: values.linkTitle,
					cta_link: values.url,
					links: [
						{
							link: values.url,
							image: values.thumbnailURL,
							title: values.linkTitle,
							position: 1,
						},
					],
				};
				const payload: any = {
					...linkoutsDetailsNew,
					links: updateFirstLink(values, values?.thumbnailURL, linkoutsDetailsNew),
				};
				await updateLinkout(videoId, loopId, payload);
				setIsSubmitting(false);
				setIsEditable(false);
			}
		},
	});

	const convertImageUrlToBlob = async (thumbnailURL: string) => {
		try {
			const timestamp = Date.now();
			const blob = await getBlobOrImage(thumbnailURL);
			const file = new File([blob], `linkouts_${timestamp}.png`, {
				type: 'image/png',
			});
			setUploadedImage(file);
		} catch (error) {
			// IF IMAGE FETCHED FROM URL AND IT WILL ERROR OCCURE SO CLEAR STATE
			setUploadedImage(null);
			formik.setFieldValue('thumbnailURL', '');
			console.error('Error converting image URL to Blob:', error);
		}
	};

	const onCancel = () => {
		formik.resetForm();
		setUploadedImage(null);
		setIsEditable(false);
	};

	const handleURLChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setIsFetching(true);
		formik.handleChange(e);
		const { value } = e.target;
		if (flexibleUrlRegex.test(value)) {
			getUrlMetadataDebounce({
				urlInputValue: value,
				formik,
				setImageUrl: (_e: any) => formik.setFieldValue('thumbnailURL', _e),
				convertImageUrlToBlob,
				setIsFetching,
			});
		} else {
			setIsFetching(false);
		}
	};

	return (
		<>
			{/* <DeleteLinkoutModal
				isOpen={isDeleteOpen}
				setIsOpen={setIsDeleteOpen}
				onConfirm={async () => {
					await deleteVideoLinkouts(videoId, loopId);
					setIsDeleteOpen(false);
				}}
			/> */}

			<GenericModal
				isOpen={isDeleteOpen}
				config={modalConfigs.deleteLinkOut}
				onClose={() => setIsDeleteOpen(false)}
				onProceed={async () => {
					await deleteVideoLinkouts(videoId, loopId);
					setIsDeleteOpen(false);
				}}
			/>

			<div className='border border-radius-12 p-2'>
				<form>
					{/* LINK PREVIEW */}
					<div
						className={classNames(
							'd-flex align-items-center w-100 gap-3 overflow-hidden',
							{
								'border-bottom margin-bottom-8 padding-bottom-8': isEditable,
							},
						)}>
						{/* Image */}
						<div
							className='ratio-1x1 bg-gray-100 overflow-hidden border-radius-8 flex-shrink-0'
							style={{
								width: '60px',
								height: '60px',
							}}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={formik.values.thumbnailURL || defaultImg('hyperlink')}
								alt='link-thumbnail'
								className='w-100 h-100 object-fit-contain'
							/>
						</div>

						{/* Text and Button Container */}
						<div
							className='d-flex justify-content-between align-items-center flex-grow-1 overflow-hidden'
							style={{ gap: '16px', minWidth: '0' }}>
							{/* Title and URL */}
							<div
								className='d-flex flex-column flex-grow-1 gap-2 overflow-hidden'
								style={{ minWidth: '0' }}>
								<span className='fw-medium text-truncate'>
									{formik.values.linkTitle}
								</span>
								<span className='small text-gray-600 text-truncate'>
									{formik.values.url}
								</span>
							</div>

							{/* Edit/Delete Buttons */}
							{(videoStaus === 'pending' || videoStaus === 'failed') && (
								<div className='d-flex gap-2 flex-shrink-0'>
									{!isEditable && (
										<Button
											icon='Edit'
											color='light'
											isLink
											className='p-0 text-gray-600'
											onClick={() => setIsEditable(true)}
										/>
									)}
									<Button
										icon='Delete'
										color='light'
										isLink
										className='p-0 text-gray-600'
										onClick={() => setIsDeleteOpen(true)}
									/>
								</div>
							)}
						</div>
					</div>

					{/* EDIT FORM SECTION */}
					{isEditable && (
						<div className='w-100'>
							<FormGroup label='URL' className='mb-4' isRequired>
								<div className='position-relative'>
									<InputGroup>
										<InputGroupText>
											<Icon icon='Link' size='lg' className='text-gray-600' />
										</InputGroupText>
										<Input
											className='pe-4 text-gray-800'
											id='url'
											onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
												handleURLChange(e)
											}
											onBlur={formik.handleBlur}
											value={formik.values.url}
											isValid={formik.isValid}
											isTouched={formik.touched.url}
											invalidFeedback={formik.errors.url}
											validFeedback='Looks good!'
											placeholder='Enter URL'
											autoFocus
										/>
									</InputGroup>
									<span
										className='position-absolute end-0 z-5'
										style={{ top: '8px' }}>
										{isFetching && <Spinner isSmall inButton />}
									</span>
								</div>
							</FormGroup>

							<FormGroup
								id='linkTitle'
								label='Title'
								className='col-12 mb-4'
								currentCharLength={formik.values.linkTitle.length}
								charLength={56}>
								<Input
									onChange={formik.handleChange}
									onBlur={formik.handleBlur}
									value={formik.values.linkTitle}
									isValid={formik.isValid}
									isTouched={
										formik.touched.linkTitle && formik.values.linkTitle !== ''
									}
									invalidFeedback={formik.errors.linkTitle}
									isValidMessage={formik.values.linkTitle.length > 0}
									validFeedback='Looks good!'
									placeholder='Input'
								/>
							</FormGroup>

							{/* THUMBNAIL UPLOAD & PREVIEW */}
							<ThumbnailPreview
								imageUrl={formik.values.thumbnailURL}
								setImageCropper={() => {
									setIsModalOpen(true);
								}}
								setUploadedImage={setUploadedImage}
								onRemoveImage={(prop) => {
									formik.setFieldValue('thumbnailURL', prop);
								}}
							/>

							<ImageCropperModal
								uploadedImage={uploadedImage}
								setImageUrl={(prop: any) => {
									formik.setFieldValue('thumbnailURL', prop);
								}}
								onCancelCallback={() => setIsModalOpen(false)}
								setUploadedImage={setUploadedImage}
								isModalOpen={isModalOpen}
								setIsModalOpen={setIsModalOpen}
							/>

							<div className='d-flex justify-content-end gap-2'>
								<Button
									isLink
									color='primary'
									onClick={onCancel}
									isDisable={isSubmitting}>
									Cancel
								</Button>
								<Button
									color='primary'
									type='submit'
									onClick={formik.handleSubmit}
									isDisable={isSubmitting || !formik.dirty}>
									{isSubmitting && <Spinner color='light' isSmall inButton />}
									Save
								</Button>
							</div>
						</div>
					)}
				</form>
			</div>
		</>
	);
};

export default EditLinkout;
