import React, { FC, useEffect, useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { validateHandle } from '@common/function/validation/validateHandle';
import { updateBulkSocialAPI } from '@lib/api/social-imports';
import { useOptionsStore } from '@providers/store';
import showNotification from '@components/extras/showNotification';
import SocialMedia from '../OnboardSteps/ConsumerBrands/SocialMedia';

interface SocialMediaProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	socialMediaHandles: any;
	onResponse: () => void;
}

const SocialMediaModal: FC<SocialMediaProps> = ({
	isOpen,
	setIsOpen,
	socialMediaHandles,
	onResponse,
}) => {
	const { brand } = useOptionsStore();
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const [deleteSocialIds, setDeleteSocialIds] = useState([]);

	// Define validation validation Schema
	const validationSchema = Yup.object({
		handles: Yup.array().of(
			Yup.object().shape({
				value: Yup.string().required('Please select a platform'),
				inputValue: Yup.string()
					.required('This field is required')
					.test(
						'not-only-spaces',
						'Invalid Social Media Handle',
						(value: string) => value?.trim() !== '',
					)
					.test(
						'validate-handle',
						'Invalid Social Media Handle',
						function (value, context) {
							const platform = context.parent.value;
							// @ts-ignore
							// eslint-disable-next-line react/no-this-in-sfc
							const { isHandleAdded } = this.options.context;
							if (isHandleAdded) {
								return validateHandle(platform, value);
							}
							return true;
						},
					),
			}),
		),
	});

	// handle submit
	const formik: any = useFormik({
		initialValues: {
			handles: [{ value: 'youtube', inputValue: '', isOpen: false }],
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values) => {
			// Extract existing social IDs
			const existingIds = socialMediaHandles.map((item: any) => item.id);

			// Get only new handles (not matching old IDs)
			const newHandles = values.handles.filter((item: any) => !existingIds.includes(item.id));

			// --- FINAL PAYLOAD FORMAT (flattened) ---
			const payload: any = {
				user_id: brand?.master_user_uuid,
			};

			// Add deleted socials (if any)
			if (deleteSocialIds.length > 0) {
				payload.deleted_socials = deleteSocialIds;
			}

			// Add new handles (if any)
			if (newHandles.length > 0) {
				payload.added_socials = newHandles.map((item: any) => ({
					platform: item.value,
					handle: item.inputValue,
				}));
			}
			setIsLoading(true);
			updateBulkSocialAPI(payload)
				.then((res) => {
					if (res.code === 200) {
						showNotification('Successfully updated social handles', '');
						onResponse();
						setIsOpen(false);
					}
				})
				.catch((err) => {
					console.log('Error from add social media handle', err);
				})
				.catch(() => setIsLoading(false));
		},
	});

	useEffect(() => {
		if (socialMediaHandles) {
			formik.setFieldValue('handles', socialMediaHandles);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [socialMediaHandles]);

	return (
		<OffCanvas
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpen}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					My brand media
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='consumer'>
				{/* SOCIAL MEDIA */}
				<div className='col-12 mb-4'>
					<SocialMedia
						formik={formik}
						onSetDeleteSocialIds={(ids: any) => setDeleteSocialIds(ids)}
						permissions='brand_partners'
					/>
				</div>
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-auto p-3'>
					<Button
						type='button'
						color='primary'
						onClick={formik.handleSubmit}
						isDisable={isLoading}>
						{isLoading && <Spinner isSmall className='me-2' />}
						Save
					</Button>
					<Button
						type='button'
						isLink
						color='primary'
						className='ms-3'
						onClick={() => setIsOpen(false)}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default SocialMediaModal;
