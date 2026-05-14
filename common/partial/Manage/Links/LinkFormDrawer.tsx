'use client';

import { FC, useEffect, useState } from 'react';
import { type FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import { flexibleUrlRegex } from '@lib/regex';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import { ThumbnailPreview } from '@common/partial/OnboardSteps/BuildCommunities/LinkoutThumbnailModal';
import ImageCropperSection from '@common/partial/ManagePosts/LinkoutsModify/ImageCropperSection';
import { bytesToMB } from '@common/function/file';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { editLinkAPI, getLinkoutsLinkAPI } from '@lib/api/manage-links';
import { uploadThumbnailAPI } from '@lib/api/post';
import { useRudderEvents } from '@providers/useRudderAnalytics';
// import { AssignLinkout } from './Forms';

type TFormValues = {
	link: string;
	linkTitle: string;
	thumbnail: string;
	thumbnailDraft: File | undefined;
	communities: { label: string; value: string }[];
	groups: { label: string; value: string }[];
	listName: string[];
};

interface ILinkFormDrawer {
	mode?: 'edit';
	initialData?: Record<string, any>;
	open: boolean;
	setOpen: (open: boolean) => void;
}

type TBodyContent = {
	step: 'FORM' | 'CROPPER';
	formik: FormikProps<TFormValues>;
	setStep: (step: TBodyContent['step']) => void;
};

const handleThumbnailValidation = (
	thumbnailDraft: File | undefined,
	setSubmitting: (isSubmitting: boolean) => void,
) => {
	if (thumbnailDraft && bytesToMB(thumbnailDraft.size) > 2) {
		showNotification(
			'File Error!',
			'The file size is too large. Please resize the image or choose a smaller file.',
		);
		setSubmitting(false);
		return false;
	}
	return true;
};

const BodyContent: FC<TBodyContent> = ({ step, setStep, formik }) => {
	if (step === 'CROPPER') {
		return (
			<div className='col-12'>
				<ImageCropperSection
					uploadedImage={formik.values.thumbnailDraft}
					setImageUrl={() => null}
					onCancelCallback={() => {
						/**
						 * If the user is cropping or changing the thumbnail for the first time,
						 * or if they are re-cropping the same image and then canceling, retain the original image in Formik state
						 */
						if (formik.values.thumbnailDraft) {
							setStep('FORM');
							return;
						}

						// If the user wants to cancel changes, reset the thumbnail and draft to their initial values
						formik.setFieldValue('thumbnail', formik.initialValues.thumbnail);
						formik.setFieldValue('thumbnailDraft', formik.initialValues.thumbnailDraft);
						setStep('FORM');
					}}
					setUploadedImage={(thumbnailFile) => {
						// If no image is selected, just exit the cropper mode without making changes
						if (!thumbnailFile) {
							setStep('FORM');
							return;
						}

						// If an image is provided, store the raw file as the draft thumbnail
						formik.setFieldValue('thumbnailDraft', thumbnailFile);

						// If the uploaded file is an actual file (not a draft), create a preview URL for the thumbnail
						if (thumbnailFile instanceof File) {
							const previewUrl = URL.createObjectURL(thumbnailFile);
							formik.setFieldValue('thumbnail', previewUrl);
						}
						setStep('FORM');
					}}
				/>
			</div>
		);
	}

	return (
		<>
			<div className='col-12'>
				<FormGroup
					id='link'
					label='URL'
					currentCharLength={formik.values.link.length}
					isRequired>
					<InputGroup>
						<InputGroupText>
							<Icon icon='Link' className='text-body-tertiary' />
						</InputGroupText>
						<Input
							id='link'
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.link}
							isValid={formik.isValid}
							isTouched={formik.touched.link}
							invalidFeedback={formik.errors.link}
							placeholder='Enter URL'
							disabled
						/>
					</InputGroup>
				</FormGroup>
			</div>

			<div className='col-12'>
				<FormGroup
					id='linkTitle'
					label='Link title'
					currentCharLength={formik?.values?.linkTitle?.length}
					charLength={56}
					// Todo: Add tooltip text once add from design team
				>
					<Input
						id='linkTitle'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.linkTitle}
						isValid={formik.isValid}
						isTouched={formik.touched.linkTitle}
						invalidFeedback={formik.errors.linkTitle}
						placeholder='Input'
					/>
				</FormGroup>
			</div>

			<div className='col-12'>
				<ThumbnailPreview
					imageUrl={formik.values.thumbnail}
					setImageCropper={() => {
						// If the user is cropping an already existing thumbnail, enter the cropper step
						setStep('CROPPER');
					}}
					setUploadedImage={(image) => {
						// If an image is uploaded for the first time, set it as the draft thumbnail
						formik.setFieldValue('thumbnailDraft', image);
					}}
					onRemoveImage={() => {
						// If the user removes the current thumbnail, reset both the thumbnail and draft values
						formik.setFieldValue('thumbnail', null);
						formik.setFieldValue('thumbnailDraft', undefined);
					}}
				/>
			</div>
			{formik.values.listName.length > 0 && (
				<div className='col-12 mt-3'>
					<p className='form-label'>List</p>
					<div className='d-flex flex-wrap bg-gray-200 border border-gray-200 border-radius-12 p-2 gap-2'>
						{formik.values.listName.map((name: string) => (
							<span
								key={name}
								className='bg-transparent border border-neutral-600 border-radius-8 fs-10px px-2 py-1 rounded-1 text-sm'>
								{name}
							</span>
						))}
					</div>
				</div>
			)}
			{/* <div className='col-12'>
				<AssignLinkout
					label='Assigned Communities & Groups'
					// Tood: Add default selected data here for showcase communities and group for that link
					initialSelectedItems={{}}
					handleSelectCommunity={(communities) => {
						formik.setFieldValue('communities', communities);
					}}
					handleSelectGroup={(groups) => {
						formik.setFieldValue('groups', groups);
					}}
				/>
			</div> */}
		</>
	);
};

const LinkFormDrawer: FC<ILinkFormDrawer> = ({ mode, initialData, open, setOpen }) => {
	const { track } = useRudderEvents();

	const [initialLinkStats, setInitialLinkStats] = useState<Record<string, any>>({});
	const [step, setStep] = useState<'FORM' | 'CROPPER'>('FORM');
	const [isUploading, setIsUploading] = useState(false);

	const uploadThumbnail = async (thumbnail: File) => {
		setIsUploading(true);

		try {
			const data = await uploadThumbnailAPI(`uploads/linkouts/${thumbnail.name}`, thumbnail);

			return data;
		} catch (error) {
			showNotification('Error', 'Upload image later or try another thumbnail');
			throw error;
		} finally {
			setIsUploading(false);
		}
	};

	const validationSchema = Yup.object({
		link: Yup.string()
			.required('Required')
			.matches(flexibleUrlRegex, 'This URL seems incomplete or incorrect')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== '')
			.max(2000, 'This URL is too long'),
		linkTitle: Yup.string().optional(),
	});

	const formik = useFormik<TFormValues>({
		initialValues: {
			link: initialData?.link ?? '',
			linkTitle: initialData?.title ?? '',
			thumbnail: initialData?.thumbnail ?? undefined,
			thumbnailDraft: undefined,
			communities: [],
			groups: [],
			listName: [],
		},
		validationSchema,
		validateOnMount: false,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values, { setSubmitting }) => {
			const payload: Record<string, any> = {
				url: values.link,
				link_title: values.linkTitle,
			};

			// If the user has selected an existing thumbnail link (rather than a file), handle removal of the current image
			if (values?.communities?.length && values?.groups?.length) {
				const communitiesMap = Array.isArray(values.communities)
					? values.communities.map((item) => item.value)
					: [];
				const groupsMap = Array.isArray(values.groups)
					? values.groups.map((item) => item.value)
					: [];
				payload.community_ids = communitiesMap;
				payload.group_ids = groupsMap;
			}

			try {
				const finalPayload: Record<string, any> = {
					...(values.linkTitle && { title: values.linkTitle }),
				};

				// Upload thumbnail
				if (values.thumbnailDraft instanceof File) {
					if (!handleThumbnailValidation(values.thumbnailDraft, setSubmitting)) {
						setSubmitting(false);
						return;
					}
					await uploadThumbnail(values.thumbnailDraft);
					finalPayload.thumbnail = `${process.env.NEXT_PUBLIC_MEDIA_URL}/uploads/linkouts/${values.thumbnailDraft.name}`;
				} else {
					finalPayload.thumbnail = values.thumbnail;
				}

				if (Object.keys(finalPayload).length === 0 && !initialData?.id) {
					setSubmitting(false);
					return;
				}

				const res = await editLinkAPI(finalPayload, initialData?.id);

				if (res.code === 200) {
					showNotification('Success!', 'Link updated successfully');
					handleModalClose();
					track('LinkEditCompleted', {
						title_changed: initialLinkStats.title !== formik.values.linkTitle,
						thumbnail_changed: initialLinkStats.image !== finalPayload.thumbnail,
					});
					return;
				}

				// TODO: [Tracking] - Add tracking event for link list failure
				showNotification('Error', 'Failed to update the link. Please try again.');
			} catch (error) {
				console.log('error', error);
				showNotification('Error', 'Failed to update the link. Please try again.');
			} finally {
				setSubmitting(false);
			}
		},
	});

	const handleModalClose = (isOpen?: boolean) => {
		if (isOpen) return;
		formik.resetForm();
		setStep('FORM');
		setOpen(false);
		setInitialLinkStats({});
	};

	const [fetchingMeta, setFetchingMeta] = useState(false);
	useEffect(() => {
		if (open === true && initialData?.id) {
			const payload = {
				id: initialData?.id,
			};
			setFetchingMeta(true);
			getLinkoutsLinkAPI(payload)
				.then((res) => {
					if (res.code !== 200) return;
					formik.setFieldValue('linkTitle', res.data.title);
					formik.setFieldValue('thumbnail', res.data.image);
					formik.setFieldValue('listName', res.data.list_names);
					setInitialLinkStats(res.data);
				})
				.catch((error) => {
					console.log('error', error);
				})
				.finally(() => {
					setFetchingMeta(false);
				});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [initialData, open]);

	return (
		<OffCanvas isOpen={open} setOpen={handleModalClose} customWidth='600px'>
			<OffCanvasHeader setOpen={handleModalClose}>
				<OffCanvasTitle className='fs-18px fw-semibold' id={`${mode}LinkForm`}>
					Edit Link
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{fetchingMeta ? (
					<div className='d-flex align-items-center justify-content-center h-100'>
						<Spinner color='primary' />
					</div>
				) : (
					<div className='row g-4'>
						<BodyContent step={step} setStep={setStep} formik={formik} />
					</div>
				)}
			</OffCanvasBody>
			{step === 'FORM' && !fetchingMeta && (
				<div className='d-flex align-items-center gap-3 p-3'>
					<Button
						color='primary'
						isDisable={!formik.dirty || formik.isSubmitting || isUploading}
						onClick={formik.handleSubmit}>
						{(formik.isSubmitting || isUploading) && <Spinner inButton isSmall />}
						Done
					</Button>
					<Button
						isLink
						color='primary'
						isDisable={formik.isSubmitting}
						onClick={() => handleModalClose()}>
						Cancel
					</Button>
				</div>
			)}
		</OffCanvas>
	);
};

export default LinkFormDrawer;
