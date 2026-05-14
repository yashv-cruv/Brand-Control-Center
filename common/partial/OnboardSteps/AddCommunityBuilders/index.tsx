import React, { FC, useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import Alert from '@components/bootstrap/Alert';
import Card, {
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import EmailTag from '@components/post-onboard/EmailTag';
import PhoneTag from '@components/post-onboard/PhoneTag';
import UsernameTags from '@components/post-onboard/UsernameTags';
import Button from '@components/bootstrap/Button';
import { bccCbInviteAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { useTrackCommunityMembersAdded } from '@common/function/events';
import NotificationModal from '@common/partial/NotificationTemplate/Modal';
import {
	appPushTemplateCreators,
	smsTemplateCreators,
} from '@common/partial/NotificationTemplate/AddCreators';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import { getBecomeCreatorAPI, updateBecomeCreatorAPI } from '@lib/api/v2/brand';
import MultipleFilesUpload from '../../../../components/MultipleFileUpload';

interface IAddCommunityBuildersProps {
	onStepCompleted: (step: string, grp: string) => void;
	isStepCompleted: boolean;
}

const AddCommunityBuilders: FC<IAddCommunityBuildersProps> = ({
	onStepCompleted,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	isStepCompleted,
}) => {
	const trackCommunityMembersAdded = useTrackCommunityMembersAdded();
	const [email, setEmail] = useState([]);
	const [phoneNo, setPhoneNo] = useState([]);
	const [nickname, setNickname] = useState([]);
	const [uploadedCsv, setUploadedCsv] = useState<any>([]);
	const [isRequired, setIsRequired] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);
	const isInitialLoading = useRef(true);

	const formik = useFormik({
		initialValues: {
			community_moderators: 'email',
			isBannerEnabled: false,
		},
		enableReinitialize: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values, { setSubmitting }) => {
			// eslint-disable-next-line @typescript-eslint/no-use-before-define
			const { type, list, isValid }: any = manageInvitationType(values.community_moderators);
			const payload = {
				invitation_type: type,
				...(type !== 4 ? { invitation_to: list } : { csv_file_name: list }),
			};
			setIsRequired(!isValid);
			setSubmitting(isValid);
			if (isValid) {
				bccCbInviteAPI(payload)
					.then((data: any) => {
						if (data.code === 200 && data.message) {
							setIsRequired(false);
							showNotification('Success!', data.message);
							onStepCompleted('TAB_ADD_COMMUNITY_MEMBERS', 'ADD_USERS');
							trackCommunityMembersAdded('CreatorsAdded', payload);
						}
					})
					.catch((error) => {
						showNotification('Error!', error.response.data.message);
						console.error('BCC TO CB INVITE ERROR::', error);
					})
					.finally(() => setSubmitting(false));
			}
		},
	});

	const manageInvitationType = (kind: string) => {
		if (kind === 'email') {
			return { type: 1, list: email.map((e1: any) => e1.value), isValid: email.length > 0 };
		}

		if (kind === 'phone') {
			return {
				type: 2,
				list: phoneNo.map((num: any) => num.value.replace(/\+/g, '')),
				isValid: phoneNo.length > 0,
			};
		}

		if (kind === 'nickname') {
			return {
				type: 3,
				list: nickname.map(({ value }: any) => value),
				isValid: nickname.length > 0,
			};
		}

		if (kind === 'import') {
			const fileNames =
				uploadedCsv.length > 0
					? uploadedCsv.map(
							(item: { timeStampName: any; file: { name: string } }) =>
								item.timeStampName,
					  )
					: [];

			return { type: 4, list: fileNames, isValid: fileNames?.length > 0 };
		}

		return null;
	};

	const creatorProgramToggle = (value: boolean) => {
		updateBecomeCreatorAPI({ show_become_creator: value })
			.then(({ code }) => {
				if (code === 200) {
					if (value) {
						showNotification('Enabled!', 'Creator program successfully enabled.');
					} else {
						showNotification('Disabled!', 'Creator program successfully disabled.');
					}
				}
			})
			.catch(() => showNotification('Error', 'Opps, Something went wrong!'))
			.finally(() => setIsUpdating(false));
	};

	const getCreatorProgramDetails = () => {
		getBecomeCreatorAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					formik.setFieldValue('isBannerEnabled', data.show_become_creator);
				}
			})
			.catch(() => null)
			.finally(() => {
				isInitialLoading.current = false;
			});
	};

	const bannerImages = {
		mobile: {
			enabled: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/enable-program-mobile.png`,
			disabled: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/disabled-program-mobile.png`,
		},
		desktop: {
			enabled: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/enable-program-desktop.png`,
			disabled: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/disabled-program-desktop.png`,
		},
	};

	const bannerState = formik.values.isBannerEnabled ? 'enabled' : 'disabled';

	useEffect(() => {
		getCreatorProgramDetails();

		return () => {
			setEmail([]);
			setPhoneNo([]);
			setNickname([]);
			setUploadedCsv([]);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<NotificationModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				smsHTMLTemplate={smsTemplateCreators}
				appPushHTMLTemplate={appPushTemplateCreators}
				workflowName='added-as-creator'
				brand={{
					name: useOptionsStore.getState()?.brand?.name,
					logo: useOptionsStore.getState()?.brand?.logo,
				}}
			/>

			<Card stretch className='mb-0'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='ManageAccounts' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 1 of 3</p>
							<h4 className='fw-semibold text-gray-900'>Add Creators</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								Creators will create communities under your brand using mobile SDK
							</p>
						</div>
					</div>
				</CardHeader>

				{isInitialLoading.current ? (
					<CardBody className='d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</CardBody>
				) : (
					<CardBody isScrollable>
						<form>
							<div className='row mt-2'>
								<div className='col'>
									<ChecksGroup
										className='d-flex gap-4'
										isValid={formik.isValid}
										isTouched={formik.touched.community_moderators}
										invalidFeedback={formik.errors.community_moderators}>
										<Checks
											type='radio'
											id='email'
											label='Email'
											name='community_moderators'
											value='email'
											onChange={formik.handleChange}
											checked={formik.values.community_moderators}
											isInline
											disabled={isReadOnlyField('creators')}
										/>
										<Checks
											type='radio'
											id='phone'
											label='Phone'
											name='community_moderators'
											value='phone'
											onChange={formik.handleChange}
											checked={formik.values.community_moderators}
											isInline
											disabled={isReadOnlyField('creators')}
										/>
										<Checks
											type='radio'
											id='nickname'
											label='Genuin id'
											name='community_moderators'
											value='nickname'
											onChange={formik.handleChange}
											checked={formik.values.community_moderators}
											isInline
											disabled={isReadOnlyField('creators')}
										/>
										<Checks
											type='radio'
											id='import'
											label='Import List'
											name='community_moderators'
											value='import'
											onChange={formik.handleChange}
											checked={formik.values.community_moderators}
											isInline
											disabled={isReadOnlyField('creators')}
										/>
									</ChecksGroup>
								</div>
								<div className='col-auto'>
									<Button
										type='button'
										color='primary'
										isLink
										className='px-3'
										onClick={() => setIsModalOpen(true)}>
										Preview Template
									</Button>
								</div>
								{formik.values.community_moderators === 'email' && (
									<div className='col-12 mt-2'>
										<EmailTag
											onChipAdd={setEmail}
											chips={email}
											required={setIsRequired}
											disabled={isReadOnlyField('creators')}
										/>
									</div>
								)}

								{formik.values.community_moderators === 'phone' && (
									<div className='col-12 mt-2'>
										<PhoneTag
											onChipAdd={setPhoneNo}
											chips={phoneNo}
											required={setIsRequired}
										/>
									</div>
								)}

								{formik.values.community_moderators === 'nickname' && (
									<div className='col-12 mt-2'>
										<UsernameTags
											onChipAdd={setNickname}
											chips={nickname}
											required={setIsRequired}
											metadata={{ is_cb_invite: true }}
										/>
									</div>
								)}

								{formik.values.community_moderators === 'import' && (
									<div className='col-12 mt-3'>
										<MultipleFilesUpload
											maxFileSize={50}
											onFileAdd={setUploadedCsv}
											uploadedFiles={uploadedCsv}
											types={['csv']}
											allowedMimeTypes={['text/csv']}
											uploadPath='uploads/brands/cb_invitation/'
											showSampleFile
										/>
									</div>
								)}

								<div>
									{isRequired && (
										<span className='text-danger small'>
											{formik.values.community_moderators === 'import'
												? 'Please import at least one file'
												: 'Please enter at least one value'}
										</span>
									)}
								</div>
							</div>

							<div className='row mt-4'>
								<div className='d-flex align-items-center gap-3 flex-nowrap'>
									<Checks
										id='isBannerEnabled'
										type='switch'
										onChange={({ target: { checked } }) => {
											formik.setFieldValue('isBannerEnabled', checked);
											creatorProgramToggle(checked);
										}}
										checked={formik.values.isBannerEnabled}
										disabled={isUpdating || isReadOnlyField('creators')}
										className='w-40px h-24px'
									/>
									<label
										htmlFor='creatorProgramBanner'
										className='text-gray-900 fw-medium fs-5'>
										Enable Creator Program Banner
									</label>
								</div>
							</div>

							<div className='row mt-4'>
								{['mobile', 'desktop'].map((device) => (
									<div className='col-6 col-xxl-4' key={device}>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={
												bannerImages[device as 'mobile' | 'desktop'][
													bannerState
												] as string
											}
											alt='Banner'
											className='w-100'
										/>
									</div>
								))}

								<div className='col-12 mt-2'>
									<p>
										{formik.values.isBannerEnabled
											? 'A banner will show in your O&O properties.'
											: 'The banner will be hidden for your O&O properties.'}
									</p>
								</div>
							</div>
						</form>
					</CardBody>
				)}
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<CardFooter className='min-h-auto'>
					<CardFooterLeft>
						<Alert
							isLight
							color='warning'
							rounded={1}
							className='d-flex flex-nowrap align-items-center m-0 gap-2 py-2 bg-l10-warning small text-gray-700'>
							<Icon icon='Info' color='warning' size='lg' className='flex-shrink-0' />
							Note: Invitations will be sent under Genuin until the white label domain
							is set up.
						</Alert>
					</CardFooterLeft>
					<CardFooterRight>
						<Button
							type='button'
							color='primary'
							className='px-4'
							onClick={formik.handleSubmit}
							isDisable={
								formik.isSubmitting ||
								isInitialLoading.current ||
								(formik.values.community_moderators === 'import' &&
									uploadedCsv.length === 0) ||
								!hasPermission('creators', ['create', 'edit'], true)
							}>
							{formik.isSubmitting && <Spinner className='me-2' isSmall />}
							Continue
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default AddCommunityBuilders;
