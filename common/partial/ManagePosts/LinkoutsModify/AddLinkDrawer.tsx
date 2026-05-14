import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import { uploadThumbnailAPI } from '@lib/api/post';
import Spinner from '@components/bootstrap/Spinner';
import { flexibleUrlRegex } from '@lib/regex';
import { getBlobOrImage } from '@common/function/getBloborImage';
import { curateLinkoutSuggestionAPI } from '@lib/api/curate-post';
import ImageCropperSection, { ThumbnailPreview } from './ImageCropperSection';
import UrlSuggestionsDropdown, { TUrlSuggestion } from './UrlSuggestions';
import { useUrlValidation } from './useUrlValidation';

type TFormValues = {
	url: string;
	linkTitle: string;
};

interface IAddLinkDrawer {
	details: any;
	isDrawerOpen: boolean;
	setIsDrawerOpen: (arg: boolean) => void;
	onAddOrUpdate: (arg: any) => void;
	suggestionsLinks?: TUrlSuggestion[];
	videoId?: string;
	linkouts?: any;
	onSuggestionsUpdate?: (suggestions: TUrlSuggestion[]) => void;
	existingLinkoutUrls?: string[];
	brandId?: number;
}

const AddLinkDrawer = ({
	details,
	isDrawerOpen,
	setIsDrawerOpen,
	onAddOrUpdate,
	suggestionsLinks,
	videoId,
	linkouts,
	onSuggestionsUpdate,
	existingLinkoutUrls,
	brandId,
}: IAddLinkDrawer) => {
	const [section, setSection] = useState<'DEFAULT' | 'EDIT_IMAGE'>('DEFAULT');
	const [imageURL, setImageURL] = useState<string | null>('');
	const [uploadedImage, setUploadedImage] = useState<any>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isFormUpdated, setIsFormUpdated] = useState(false);
	const [showSuggestions, setShowSuggestions] = useState(false);
	const [selectedSuggestionMetadata, setSelectedSuggestionMetadata] = useState<any>(null);
	const [isResyncingLinks, setIsResyncingLinks] = useState(false);
	const isSelectingSuggestionRef = useRef(false);

	// Filter suggestions to exclude already selected linkout URLs
	const filteredSuggestions = suggestionsLinks?.filter(
		(suggestion) => !existingLinkoutUrls?.includes(suggestion.url),
	);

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
			// const file = new File([blob], 'image.jpg', { type: blob.type });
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
		setIsDrawerOpen(false);
		setSection('DEFAULT');
		setIsFormUpdated(false);
		setSelectedSuggestionMetadata(null);
		isSelectingSuggestionRef.current = false;
	};

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			url: details?.link ?? '',
			linkTitle: details?.title ?? '',
		},
		validateOnChange: true,
		validateOnBlur: false,
		enableReinitialize: true,
		validationSchema,
		onSubmit: (values) => {
			const metadataToInclude = selectedSuggestionMetadata;
			if (details?.image && !imageURL) {
				// IF IMAGE EXIST BUT REMOVE IT
				onAddOrUpdate({
					link: values.url,
					title: values.linkTitle,
					image: null,
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
					...(metadataToInclude && { metadata: metadataToInclude }),
				});
				onClose();
			} else if (uploadedImage?.name) {
				// IF IMAGE EXIST OR NOT EXIST BUT UPDATED OR ADDED
				const payload = {
					link: values.url,
					title: values.linkTitle,
					...(uploadedImage?.name && { image: uploadedImage?.name }),
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
					...(metadataToInclude && { metadata: metadataToInclude }),
				};
				// eslint-disable-next-line @typescript-eslint/no-use-before-define
				uploadThumbnail(payload, uploadedImage);
			} else {
				// NO CHANGES FOR IMAGE
				onAddOrUpdate({
					link: values.url,
					title: values.linkTitle,
					...(details?.image && { image: details?.image }),
					...(details?.position && { position: details?.position }),
					...(details?.id && { id: details?.id }),
					...(metadataToInclude && { metadata: metadataToInclude }),
				});
				onClose();
			}
		},
	});

	const { isFetching, serverValidationError, handleURLChange } = useUrlValidation({
		formik,
		setImageURL,
		convertImageUrlToBlob,
		brandId,
	});

	const handleURLChangeWrapper = (e: React.ChangeEvent<HTMLInputElement>) => {
		handleURLChange(e);
		formik.setFieldTouched('linkTitle', true);
	};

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

	const handleResyncLinks = async () => {
		if (!videoId || !onSuggestionsUpdate) {
			console.warn('Cannot resync: videoId or onSuggestionsUpdate not provided');
			return;
		}

		setIsResyncingLinks(true);
		try {
			// Ensure linkouts payload includes all required fields
			const linkoutsPayload =
				linkouts && linkouts[0]
					? [
							{
								cta_link: linkouts[0].cta_link || '',
								cta_text: linkouts[0].cta_text || '',
								cta_metadata: linkouts[0].cta_metadata || null,
								style: linkouts[0].style || 1,
								links: linkouts[0].links || [],
							},
					  ]
					: linkouts;

			const res: any = await curateLinkoutSuggestionAPI(videoId, linkoutsPayload, true);
			if (res?.code === 200) {
				onSuggestionsUpdate(res.data.suggestions);
				showNotification('Success', 'Link suggestions refreshed successfully');
			} else {
				showNotification('Error', 'Failed to refresh link suggestions');
			}
		} catch (error) {
			console.error('Error resyncing link suggestions:', error);
			showNotification('Error', 'Failed to refresh link suggestions');
		} finally {
			setIsResyncingLinks(false);
		}
	};

	useEffect(() => {
		if (details?.image) setImageURL(details?.image);
	}, [details]);

	return (
		<OffCanvas
			setOpen={onClose}
			isOpen={isDrawerOpen}
			titleId='linkout-link-creation'
			isBackdrop
			placement='end'
			customWidth='600px'>
			<OffCanvasHeader {...(section === 'DEFAULT' ? { setOpen: onClose } : {})}>
				<OffCanvasTitle id='linkout-link-creation' className='fw-semibold text-gray-900'>
					{section === 'EDIT_IMAGE' && (
						<Button
							icon='ArrowBackIos'
							className='text-gray-600'
							size='sm'
							onClick={() => setSection('DEFAULT')}
						/>
					)}
					{section === 'DEFAULT' ? 'Add Link' : 'Link thumbnail'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='overflow-x-hidden'>
				{section === 'DEFAULT' && (
					<div className='row'>
						<FormGroup label='URL' className='col-12 mb-4' isRequired>
							<div className='position-relative'>
								<InputGroup>
									<InputGroupText>
										<Icon icon='Link' size='lg' className='text-gray-600' />
									</InputGroupText>
									<Input
										className={classNames('text-gray-800', {
											'pe-5': isFetching,
										})}
										id='url'
										onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
											handleURLChangeWrapper(e);
											setIsFormUpdated(true);
										}}
										onBlur={(e) => {
											if (!isSelectingSuggestionRef.current) {
												formik.handleBlur(e);
											}
										}}
										value={formik.values.url}
										isValid={formik.isValid && !serverValidationError}
										isTouched={formik.touched.url || !!serverValidationError}
										invalidFeedback={serverValidationError || formik.errors.url}
										validFeedback='Looks good!'
										placeholder='Enter URL'
										autoFocus
										onClick={() => {
											setShowSuggestions(true);
										}}
										autoCorrect='Off'
										autoComplete='Off'
										autoCapitalize='Off'
									/>
								</InputGroup>
								<span
									className='position-absolute end-0 z-5'
									style={{ top: '8px' }}>
									{isFetching && <Spinner isSmall inButton color='primary' />}
								</span>
								{suggestionsLinks && (
									<UrlSuggestionsDropdown
										items={filteredSuggestions}
										isVisible={showSuggestions}
										isResyncLoading={isResyncingLinks}
										onSelect={(item) => {
											isSelectingSuggestionRef.current = true;
											formik.setFieldValue('url', item.url);
											formik.setFieldTouched('url', true);
											const hasSuggestionMetadata = !!(
												item.title || item.image
											);
											if (hasSuggestionMetadata) {
												formik.setFieldValue('linkTitle', item.title);
												formik.setFieldTouched('linkTitle', false, false);
												setImageURL(item.image || '');
												convertImageUrlToBlob(item.image || '');
											}
											handleURLChange(
												{
													target: {
														value: item.url,
														name: 'url',
														id: 'url',
													},
												} as any,
												hasSuggestionMetadata,
											);
											setSelectedSuggestionMetadata({
												is_suggested: true,
												suggestion_percentage: item.confidence,
											});
											setIsFormUpdated(true);
											setShowSuggestions(false);
											setTimeout(() => {
												isSelectingSuggestionRef.current = false;
											}, 100);
										}}
										onClose={() => {
											setShowSuggestions(false);
											isSelectingSuggestionRef.current = false;
										}}
										onResync={handleResyncLinks}
									/>
								)}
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
								isTouched={
									formik.touched.linkTitle && formik.values.linkTitle !== ''
								}
								invalidFeedback={formik.errors.linkTitle}
								isValidMessage={formik.values.linkTitle.length > 0}
								validFeedback='Looks good!'
								placeholder='Input'
							/>
						</FormGroup>

						<ThumbnailPreview
							imageUrl={imageURL || ''}
							setImageCropper={() => {
								setSection('EDIT_IMAGE');
								setIsFormUpdated(true);
							}}
							setUploadedImage={setUploadedImage}
							onRemoveImage={(prop) => {
								setImageURL(prop);
								setIsFormUpdated(true);
							}}
						/>
					</div>
				)}

				{section === 'EDIT_IMAGE' && (
					<div className='row h-100'>
						<div className='col-12 h-100'>
							<ImageCropperSection
								uploadedImage={uploadedImage}
								setImageUrl={(prop: any) => {
									setImageURL(prop);
									setSection('DEFAULT');
								}}
								onCancelCallback={() => setSection('DEFAULT')}
								setUploadedImage={setUploadedImage}
							/>
						</div>
					</div>
				)}
			</OffCanvasBody>

			{section === 'DEFAULT' && (
				<div className='row p-3'>
					<div className='col-12'>
						<div className='d-flex gap-3'>
							<Button
								color='primary'
								onClick={formik.handleSubmit}
								isDisable={
									!isFormUpdated ||
									isUploading ||
									!formik.isValid ||
									isFetching ||
									!!serverValidationError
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
						</div>
					</div>
				</div>
			)}
		</OffCanvas>
	);
};

export default AddLinkDrawer;
