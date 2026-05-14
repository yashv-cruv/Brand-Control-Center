import { useEffect, useState } from 'react';
import classNames from 'classnames';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import { uploadThumbnailAPI } from '@lib/api/post';
import Spinner from '@components/bootstrap/Spinner';
import { useBuildCommunitiesStore } from '@common/partial/OnboardSteps/BuildCommunities/store';
import ImageCropperModal from '@common/partial/OnboardSteps/BuildCommunities/LinkoutThumbnailModal';
import { flexibleUrlRegex } from '@lib/regex';
import { getBlobOrImage } from '@common/function/getBloborImage';
import { ThumbnailPreview } from './ImageCropperSection';
import { useUrlValidation } from './useUrlValidation';

interface IAddLinkModal {
	details: any;
	onAddOrUpdate: (arg: any) => void;
	onSetClose: () => void;
	isDrawer?: boolean;
	videoId?: string;
	loopId?: string;
	brandId?: number;
}

type TFormValues = {
	url: string;
	linkTitle: string;
};

const AddLinkModal = ({
	details,
	onAddOrUpdate,
	onSetClose,
	isDrawer,
	videoId,
	loopId,
	brandId,
}: IAddLinkModal) => {
	const [imageURL, setImageURL] = useState<string | null>('');
	const [uploadedImage, setUploadedImage] = useState<any>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isFormUpdated, setIsFormUpdated] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const { updateVideoLinkouts } = useBuildCommunitiesStore();

	const validationSchema = Yup.object({
		url: Yup.string().required('Required').matches(flexibleUrlRegex, 'Invalid URL'),
		linkTitle: Yup.string()
			.nullable()
			.max(56, 'Link title is too long')
			.test('not-only-spaces', 'Invalid title', (value: any) => value?.trim() !== ''),
	});

	const convertImageUrlToBlob = async (imageUrl: string) => {
		try {
			const timestamp = Date.now();
			const blob = await getBlobOrImage(imageUrl);
			const file = new File([blob], `linkouts_${timestamp}.png`, {
				type: 'image/png',
			});
			setUploadedImage(file);
		} catch (error) {
			// IF IMAGE FETCHED FROM URL AND IT WILL ERROR OCCURE SO CLEAR STATE
			setUploadedImage(null);
			setImageURL('');
			console.error('Error converting image URL to Blob:', error);
		}
	};

	const onClose = () => {
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		formik.handleReset();
		setUploadedImage(null);
		setImageURL('');
		setIsFormUpdated(false);
		onSetClose();
	};

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			url: details?.link ?? '',
			linkTitle: details?.title ?? '',
		},
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		validationSchema,
		onSubmit: (values) => {
			if (details?.image && !imageURL) {
				// IF IMAGE EXIST BUT REMOVE IT
				const payload = {
					link: values.url,
					title: values.linkTitle,
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
				};
				onAddOrUpdate(payload);
				onClose();
			} else if (uploadedImage?.name) {
				// IF IMAGE EXIST OR NOT EXIST BUT UPDATED OR ADDED
				const payload = {
					link: values.url,
					title: values.linkTitle,
					...(uploadedImage?.name && { image: uploadedImage?.name }),
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
				};
				// eslint-disable-next-line @typescript-eslint/no-use-before-define
				uploadThumbnail(payload, uploadedImage);
			} else {
				// NO CHANGES FOR IMAGE
				const payload = {
					link: values.url,
					title: values.linkTitle,
					...(details?.image && { image: details?.image }),
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
				};
				onAddOrUpdate(payload);
				onClose();
			}

			if (!isDrawer && videoId) {
				setTimeout(() => {
					const payload: any = {
						linkouts: {
							links: [
								{
									link: values.url,
									image: uploadedImage?.name,
									title: values.linkTitle,
									position: 1,
								},
							],
						},
					};
					updateVideoLinkouts(videoId, loopId ?? '', payload?.linkouts);
				}, 2000);
			}
		},
	});

	const { isFetching, serverValidationError, handleURLChange } = useUrlValidation({
		formik,
		setImageURL,
		convertImageUrlToBlob,
		brandId,
	});

	const uploadThumbnail = (arg: any, thumbail: File) => {
		setIsUploading(true);
		uploadThumbnailAPI(`uploads/linkouts/${thumbail.name}`, thumbail)
			.then((data) => {
				if (data) {
					onAddOrUpdate({
						...arg,
						image: `${process.env.NEXT_PUBLIC_MEDIA_URL}/uploads/linkouts/${thumbail.name}`,
					});
					onClose();
				}
			})
			.catch(() => showNotification('Error', 'Upload image later or try another thumbnail'))
			.finally(() => setIsUploading(false));
	};

	useEffect(() => {
		if (details?.image) setImageURL(details?.image);
	}, [details]);

	return (
		<div className='border border-radius-8 overflow-x-hidden p-3'>
			<div className='row'>
				<FormGroup label='URL' className='col-12 mb-4' isRequired>
					<div className='position-relative'>
						<InputGroup>
							<InputGroupText>
								<Icon icon='Link' size='lg' className='text-gray-600' />
							</InputGroupText>
							<Input
								className='pe-4 text-gray-800'
								id='url'
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									handleURLChange(e);
									setIsFormUpdated(true);
								}}
								onBlur={formik.handleBlur}
								value={formik.values.url}
								isValid={formik.isValid && !serverValidationError}
								isTouched={formik.touched.url || !!serverValidationError}
								invalidFeedback={serverValidationError || formik.errors.url}
								validFeedback='Looks good!'
								placeholder='Enter URL'
								autoFocus
							/>
						</InputGroup>
						<span className='position-absolute end-0 z-5' style={{ top: '8px' }}>
							{isFetching && <Spinner isSmall inButton color='primary' />}
						</span>
					</div>
				</FormGroup>

				<FormGroup
					id='linkTitle'
					label='Link title'
					className='col-12 mb-4'
					currentCharLength={formik.values.linkTitle.length}
					charLength={56}>
					<Input
						onChange={(e) => {
							formik.handleChange(e);
							setIsFormUpdated(true);
						}}
						onBlur={formik.handleBlur}
						value={formik.values.linkTitle}
						isValid={formik.isValid}
						isTouched={formik.touched.linkTitle && formik.values.linkTitle !== ''}
						invalidFeedback={formik.errors.linkTitle}
						isValidMessage={formik.values.linkTitle.length > 0}
						validFeedback='Looks good!'
						placeholder='Input'
					/>
				</FormGroup>

				<ThumbnailPreview
					imageUrl={imageURL || ''}
					setImageCropper={() => {
						setIsFormUpdated(true);
						setIsModalOpen(true);
					}}
					setUploadedImage={setUploadedImage}
					onRemoveImage={(prop) => {
						setImageURL(prop);
						setIsFormUpdated(true);
					}}
				/>
			</div>

			<div className='row h-100'>
				<div className='col-12 h-100'>
					<ImageCropperModal
						uploadedImage={uploadedImage}
						setImageUrl={(prop: any) => {
							setImageURL(prop);
						}}
						onCancelCallback={() => {
							setIsModalOpen(false);
						}}
						setUploadedImage={setUploadedImage}
						isModalOpen={isModalOpen}
						setIsModalOpen={setIsModalOpen}
					/>
				</div>
			</div>

			<div className='row'>
				<div className='col-12'>
					<div
						className={classNames('d-flex gap-3', {
							'justify-content-end': !isDrawer,
						})}>
						{isDrawer ? (
							<>
								<Button
									color='primary'
									onClick={formik.handleSubmit}
									isDisable={
										!isFormUpdated ||
										isUploading ||
										!formik.isValid ||
										isFetching
									}>
									{isUploading && <Spinner isSmall inButton />}
									Done
								</Button>
								<Button
									color='primary'
									isLink
									onClick={onClose}
									isDisable={isUploading || isFetching}>
									Cancel
								</Button>
							</>
						) : (
							<>
								<Button
									color='primary'
									isLink
									onClick={onClose}
									isDisable={isUploading || isFetching}>
									Cancel
								</Button>
								<Button
									type='submit'
									color='primary'
									onClick={formik.handleSubmit}
									isDisable={
										!isFormUpdated ||
										isUploading ||
										!formik.isValid ||
										isFetching
									}>
									{isUploading && <Spinner isSmall inButton />}
									Save
								</Button>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default AddLinkModal;
