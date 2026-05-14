import React, { useEffect, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import ImageUploader from '@components/BrandProfileImage';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { debouncedHandleValidate, updateCommunityDetailsAPI } from './api';
import { useBuildCommunitiesStore } from './store';

type TDetails = {
	id: string;
	name: string;
	handle: string;
	description: string;
	profile_image: string;
};

type TFormValues = {
	name: string;
	handle: string;
	description: string;
	dpPath: string;
};

interface IEditCommunityProps {
	details: TDetails;
	isDrawerOpen: boolean;
	setIsDrawerOpen: (isOpen: boolean) => void;
}

const useEditCommunityStyles = createUseStyles({
	inputLoader: {
		position: 'absolute',
		right: 3,
		bottom: 7,
	},
});

const EditCommunityOffCanvas = ({
	details,
	isDrawerOpen,
	setIsDrawerOpen,
}: IEditCommunityProps) => {
	const { track } = useRudderEvents();
	const { updateCurrentCommunityDetails } = useBuildCommunitiesStore((state) => ({
		updateCurrentCommunityDetails: state.updateCurrentCommunityDetails,
	}));

	const [communityImgFile, setCommunityImgFile] = useState<File | undefined>();
	const [communityImgPath, setCommunityImgPath] = useState('');
	const [handleApiError, setHandleApiError] = useState<string>('');

	const [isCropModalOpen, setIsCropModalOpen] = useState(false);
	const [isValidating, setIsValidating] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);

	const styles = useEditCommunityStyles();

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		handle: Yup.string()
			.required('Required')
			.min(3, 'Handle should have at least 3 characters')
			.max(40, 'Handle is too long')
			.test('not-only-spaces', 'Invalid handle', (value: string) => !/\s/.test(value)),
		description: Yup.string()
			.required('Required')
			.max(300, 'Description is too long')
			.test('not-only-spaces', 'Invalid purpose', (value: string) => value?.trim() !== ''),
	});

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			name: details.name || '',
			handle: details.handle || '',
			description: details.description || '',
			dpPath: '',
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: ({ name, handle, description, dpPath }: TFormValues) => {
			setIsUpdating(true);
			updateCommunityDetailsAPI({
				id: details.id,
				name,
				description,
				handle,
				...(communityImgFile?.name && {
					dp: `ds-bcc-social/community/profile/${dpPath}`,
				}),
			})
				.then((data) => {
					if (data?.code === 200) {
						updateCurrentCommunityDetails({
							name,
							description,
							handle,
							...(data.data.profile_image && {
								profile_image: data.data.profile_image,
							}),
						});
						showNotification('Success', 'Community details successfully updated');
						track('CommunityDetailsEdited', {
							logo: dpPath,
							community_name: name,
							community_handle: handle,
							description,
						});
					}
				})
				// eslint-disable-next-line @typescript-eslint/no-use-before-define
				.finally(() => onClose());
		},
	});

	const validateCommunityHandle = (val: string) => {
		// Don't validate empty values - let Yup handle required validation
		if (!val || val.trim().length < 3) {
			setIsValidating(false);
			setHandleApiError('');
			return;
		}

		setIsValidating(true);
		// Don't set touched to false - this prevents errors from showing
		debouncedHandleValidate({ val, formik, setIsValidating, setHandleApiError });
	};

	const onClose = () => {
		formik.handleReset();
		setCommunityImgFile(undefined);
		setHandleApiError('');
		setIsDrawerOpen(false);
		setIsUpdating(false);
	};

	useEffect(() => {
		setCommunityImgPath(details.profile_image || '');
	}, [details.profile_image]);

	return (
		<OffCanvas
			setOpen={setIsDrawerOpen}
			isOpen={isDrawerOpen}
			titleId='edit-community-canvas'
			isBackdrop={!isCropModalOpen}
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					setIsDrawerOpen(e);
					onClose();
				}}>
				<OffCanvasTitle id='edit-community-canvas' className='fw-semibold text-gray-900'>
					Edit Community
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<div className='row'>
					<div className='col-12'>
						<p className='fw-semibold text-gray-900'>Community Details</p>
					</div>
				</div>

				<div className='row'>
					<div className='col-auto mb-4'>
						<div className='position-relative'>
							<ImageUploader
								icon
								onFileCropImg={(file: any) => {
									setCommunityImgFile(file);
									formik.setFieldValue('dpPath', `${file.name}`);
								}}
								imgPath={communityImgPath}
								fileName='dsCommunityProfile'
								modalTitle='Community Image'
								isModalOpen
								aspectRatio={1 / 1}
								themeColor='light'
								isCropModalOpen={setIsCropModalOpen}
								isOnlyEdit={!!communityImgFile?.name}
								maxSizeMB={5}
							/>
						</div>
					</div>
				</div>

				<div className='row'>
					<div className='col-12 mb-3'>
						<FormGroup
							className='small'
							id='name'
							label='Community Name'
							currentCharLength={formik.values.name.length}
							charLength={40}
							isRequired>
							<Input
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								placeholder='Enter community name'
							/>
						</FormGroup>
						<small className='text-muted m-0 '>
							Help people find your community by using a name.
						</small>
					</div>

					<FormGroup
						className='small mb-3'
						label='Community Handle'
						currentCharLength={formik.values.handle?.length || 0}
						charLength={40}
						isRequired>
						<div className='position-relative'>
							<Input
								className='rounded-1'
								id='handle'
								onChange={(e: React.FocusEvent<HTMLInputElement>) => {
									formik.handleChange(e);
									validateCommunityHandle(e.target.value);
								}}
								onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
									if (e.key === ' ' || e.keyCode === 32) {
										e.preventDefault();
									}
								}}
								value={formik.values.handle}
								isValid={!formik.errors.handle && !handleApiError}
								isTouched={formik.touched.handle}
								invalidFeedback={formik.errors.handle || handleApiError}
								placeholder='Enter community handle'
							/>
							<div className={styles.inputLoader}>
								{isValidating && (
									<Spinner className='me-2' color='dark' inButton isSmall />
								)}
							</div>
						</div>
					</FormGroup>

					<FormGroup
						className='col-12 small'
						id='description'
						label='Description'
						currentCharLength={formik.values.description.length}
						charLength={300}
						isRequired>
						<Textarea
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.description}
							isValid={formik.isValid}
							isTouched={formik.touched.description}
							invalidFeedback={formik.errors.description}
							placeholder='Enter description'
						/>
					</FormGroup>
				</div>
			</OffCanvasBody>

			<div className='row m-0'>
				<div className='col-auto p-3 d-flex gap-3'>
					<Button
						color='primary'
						onClick={formik.handleSubmit}
						isDisable={
							!formik.isValid || handleApiError !== '' || isValidating || isUpdating
						}>
						{isUpdating && <Spinner color='light' isSmall inButton />}
						Save
					</Button>

					<Button color='primary' isLink onClick={onClose} isDisable={isUpdating}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default EditCommunityOffCanvas;
