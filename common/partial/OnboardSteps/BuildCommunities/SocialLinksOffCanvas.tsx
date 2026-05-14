import React, { useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import CommonSocialLinksFields, { TSocialLinksFields } from '@common/partial/CommonLinksFields';
import {
	extractUsername,
	isValidInstagram,
	isValidLinkedIn,
	isValidReddit,
} from '@common/function/socialMediaRegex';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { updateCommunityDetailsAPI } from './api';
import { useBuildCommunitiesStore } from './store';

type TSociaLinks = {
	reddit: string;
	discord: string;
	linkedin: string;
	instagram: string;
	customURL: string;
};

interface ISocialLinksProps {
	socialLinks: TSociaLinks;
	communityID: string;
	isEdit: boolean;
	isDrawerOpen: boolean;
	setIsDrawerOpen: (isOpen: boolean) => void;
}

const SocialLinksOffCanvas = ({
	socialLinks,
	communityID,
	isEdit,
	isDrawerOpen,
	setIsDrawerOpen,
}: ISocialLinksProps) => {
	const { updateCurrentCommunityDetails } = useBuildCommunitiesStore((state) => ({
		updateCurrentCommunityDetails: state.updateCurrentCommunityDetails,
	}));

	const [isUpdating, setIsUpdating] = useState(false);

	const validationSchema = Yup.object({
		reddit: Yup.string()
			.nullable()
			.notOneOf([''], 'Invalid Reddit username or URL')
			.test('is-valid-reddit', 'Invalid Reddit username or URL', isValidReddit),
		discord: Yup.string()
			.nullable()
			.notOneOf([''], 'Invalid Discord URL')
			.matches(
				/^https?:\/\/(?:www\.)?(discord|discordapp)\.(gg|com|me|io|li)(\/users)?\/([a-zA-Z0-9]{3,50})/,
				'Invalid Discord URL',
			),
		linkedin: Yup.string()
			.nullable()
			.notOneOf([''], 'Invalid LinkedIn username or URL')
			.test('is-valid-linkedin', 'Invalid LinkedIn username or URL', isValidLinkedIn),
		instagram: Yup.string()
			.nullable()
			.notOneOf([''], 'Invalid Instagram username or URL')
			.test('is-valid-instagram', 'Invalid Instagram username or URL', isValidInstagram),
		customURL: Yup.string().notRequired().notOneOf([''], 'Invalid URL').url('Invalid URL'),
	});

	const formik: FormikProps<TSocialLinksFields> = useFormik({
		initialValues: {
			reddit: socialLinks.reddit,
			discord: socialLinks.discord,
			linkedin: socialLinks.linkedin,
			instagram: socialLinks.instagram,
			customURL: socialLinks.customURL,
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: false,
		enableReinitialize: true,
		onSubmit: ({ reddit, discord, linkedin, instagram, customURL }: TSocialLinksFields) => {
			const payload: any = {
				reddit: extractUsername(reddit, 'reddit'),
				discord: discord || null,
				linkedin,
				instagram: extractUsername(instagram, 'instagram'),
				custom_url: customURL || null,
			};
			setIsUpdating(true);
			updateCommunityDetailsAPI({
				id: communityID,
				social_links: { ...payload },
			})
				.then((data) => {
					if (data.code === 200) {
						updateCurrentCommunityDetails({
							social_links: payload,
						});
						showNotification('Success!', 'Social links successfully updated.');
						setIsDrawerOpen(false);
					}
				})
				.catch((error) => {
					console.error('ERROR', error);
				})
				.finally(() => setIsUpdating(false));
		},
	});

	const onClose = () => {
		formik.handleReset();
		setIsDrawerOpen(false);
	};

	return (
		<OffCanvas
			setOpen={setIsDrawerOpen}
			isOpen={isDrawerOpen}
			titleId='edit-loop-canvas'
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					setIsDrawerOpen(e);
					onClose();
				}}>
				<OffCanvasTitle id='edit-loop-canvas' className='fw-semibold text-gray-900'>
					{isEdit ? 'Edit' : 'Add'} Social Link
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<div className='row'>
					<div className='col-12'>
						<p className='fw-semibold text-gray-900'>Links</p>
					</div>
				</div>

				<div className='row'>
					<CommonSocialLinksFields formik={formik} isSmall />
				</div>
			</OffCanvasBody>

			<div className='row m-0'>
				<div className='col-auto p-3 d-flex gap-3'>
					<Button
						color='primary'
						onClick={() => formik.handleSubmit()}
						isDisable={!formik.dirty || !formik.isValid || isUpdating}>
						{isUpdating && <Spinner color='light' isSmall inButton />}
						{isEdit ? 'Save' : 'Add'}
					</Button>

					<Button color='primary' isLink onClick={onClose} isDisable={isUpdating}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default SocialLinksOffCanvas;
