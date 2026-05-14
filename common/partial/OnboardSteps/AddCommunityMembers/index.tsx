import { FC, useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { useFormik } from 'formik';
import EmailTag from '@components/post-onboard/EmailTag';
import PhoneTag from '@components/post-onboard/PhoneTag';
import UsernameTags from '@components/post-onboard/UsernameTags';
import Spinner from '@components/bootstrap/Spinner';
import { bccCbMemberInviteAPI, getCommunitiesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import Avatar from '@components/Avatar';
import CommunitityPlaceholder from '@assets/images/community-placeholder.png';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { useTrackCommunityMembersAdded } from '@common/function/events';
import NotificationModal from '@common/partial/NotificationTemplate/Modal';
import { useOptionsStore } from '@providers/store';
import {
	appPushTemplateCommunityMember,
	smsTemplateCommunityMember,
} from '@common/partial/NotificationTemplate/AddCommunityMembers';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import MultipleFilesUpload from '../../../../components/MultipleFileUpload';

interface IAddCommunityMembers {
	onStepCompleted?: (step: string, grp: string) => void;
	onSuccessStep?: () => void;
}

const AddCommunityMembers: FC<IAddCommunityMembers> = ({ onStepCompleted, onSuccessStep }) => {
	const trackCommunityMembersAdded = useTrackCommunityMembersAdded();
	const [email, setEmail] = useState([]);
	const [phoneNo, setPhoneNo] = useState([]);
	const [nickname, setNickname] = useState([]);
	const [uploadedCsv, setUploadedCsv] = useState<any>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isRequired, setIsRequired] = useState(false);
	const [communityList, setCommunityList] = useState<[] | null>(null);
	const [showMore, setShowMore] = useState(false);
	const communitiesToShow = showMore ? communityList ?? [] : communityList?.slice(0, 8) ?? [];
	const [isModalOpen, setIsModalOpen] = useState(false);

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			community_moderators: 'email',
		},
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: () => {
			// TODO: Add submit function
		},
	});

	const getCommunities = (payload?: {
		sort_by?: string;
		sort_dir?: string;
		query_string?: string;
		limit?: number;
		page_no: number;
	}) => {
		getCommunitiesAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					setCommunityList(data.data.communities);
				} else {
					setCommunityList([]);
				}
			})
			.catch((error: any) => {
				setCommunityList([]);
				console.error('GET COMMUNITIES ERROR::', error);
			});
	};

	useEffect(() => {
		getCommunities();
	}, []);

	const manageInvitationType = (kind: string) => {
		if (kind === 'email') {
			return {
				type: 1,
				list: email.map((e1: any) => e1.value),
				isValid: email.length > 0,
			};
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

	const handleOnSubmit = () => {
		const { type, list, isValid }: any = manageInvitationType(
			formik.values.community_moderators,
		);
		const payload = {
			invitation_type: type,
			...(type !== 4 ? { invitation_to: list } : { csv_file_name: list }),
		};

		setIsRequired(!isValid);
		if (isValid) {
			setIsSubmitting(true);
			bccCbMemberInviteAPI(payload)
				.then(async (data: any) => {
					if (data.code === 200 && data.message) {
						setIsRequired(false);
						showNotification('Success!', data.message);
						if (onSuccessStep) await onSuccessStep();
						if (onStepCompleted) {
							onStepCompleted('TAB_ADD_LOOP_COLLABORATORS', 'ADD_USERS');
						}
						trackCommunityMembersAdded('CommunityMembersAdded', payload);
					}
				})
				.catch((error) => {
					showNotification('Error!', error.response.data.message);
					console.error('BCC TO CB INVITE ERROR::', error);
				})
				.finally(() => setIsSubmitting(false));
		}
	};

	return (
		<>
			<NotificationModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				smsHTMLTemplate={smsTemplateCommunityMember}
				appPushHTMLTemplate={appPushTemplateCommunityMember}
				workflowName='added-as-community-member'
				brand={{
					name: useOptionsStore.getState()?.brand?.name,
					logo: useOptionsStore.getState()?.brand?.logo,
				}}
			/>
			<Card stretch className='mb-0'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='PeopleAlt' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 2 of 3</p>
							<h4 className='fw-semibold text-gray-900'>Add community members</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								Add your users to join as community members to view and engage
								within your community.
							</p>
						</div>
					</div>
				</CardHeader>
				<CardBody isScrollable>
					{!communityList ? (
						<div className='w-100 h-100 d-flex align-items-center justify-content-center'>
							<Spinner color='primary' />
						</div>
					) : (
						<>
							{/* COMMUNITY TITLE */}
							{communityList.length > 0 && (
								<CardLabel className='mb-3'>
									<CardTitle className='text-black mb-2'>
										Communities ({communityList.length})
									</CardTitle>
									<p className='m-0 text-gray-700'>
										Users will be added as general member in the following
										communities
									</p>
								</CardLabel>
							)}

							{/* COMMUNITY LIST */}
							<div className='d-flex flex-wrap gap-2'>
								{communitiesToShow.map((item: any) => (
									<div
										key={item.community_id}
										className='d-flex align-items-center gap-1 rounded-5 bg-light-100 padding-top-4 padding-bottom-4 padding-right-8 padding-left-6'>
										<Avatar
											src={
												getWebpUrlForImage(item?.dp_s) ||
												CommunitityPlaceholder
											}
											color='light'
											size={24}
										/>
										<span className='text-gray-700 fw-normal'>{item.name}</span>
									</div>
								))}
								{communityList !== null && communityList?.length > 8 && (
									<div
										className='d-flex align-items-center gap-1 rounded-5 bg-light-100 padding-top-4 padding-bottom-4 padding-right-8 padding-left-6 cursor-pointer'
										role='button'
										tabIndex={0}
										onClick={() => {
											setShowMore(!showMore);
										}}
										onKeyDown={(event) => {
											if (event.key === 'Enter' || event.key === ' ') {
												setShowMore(!showMore);
											}
										}}>
										<span className='text text-primary'>
											{showMore
												? 'View Less'
												: `${communityList.length - 8}+ More`}
										</span>
									</div>
								)}
							</div>

							{/* NO COMMUNITIES ALERT MESSAGE */}
							{communityList !== null && communityList.length === 0 ? (
								<Alert
									rounded={1}
									borderWidth={1}
									color='warning'
									className='d-flex align-items-center gap-2 flex-nowrap py-2 px-2 bg-l10-warning small text-gray-700 fw-medium'>
									<Icon icon='info' color='warning' size='lg' />
									No communities found.
								</Alert>
							) : (
								<div className='d-flex border my-4' />
							)}

							{/* INVITE MEMBER FORM */}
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
												disabled={
													communityList === null ||
													isReadOnlyField('community_members')
												}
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
												disabled={
													communityList === null ||
													isReadOnlyField('community_members')
												}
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
												disabled={
													communityList === null ||
													isReadOnlyField('community_members')
												}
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
												disabled={
													communityList === null ||
													isReadOnlyField('community_members')
												}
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
												disabled={
													communityList === null ||
													isReadOnlyField('community_members')
												}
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
												uploadPath='uploads/brands/community_members_invitation/'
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
							</form>
						</>
					)}
				</CardBody>
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<CardFooter className='min-h-auto'>
					<CardFooterRight>
						{communityList?.length === 0 && (
							<Button
								isLink
								color='primary'
								isDisable={
									!hasPermission('community_members', ['create', 'edit'], true)
								}
								onClick={() => {
									if (onStepCompleted)
										onStepCompleted('TAB_ADD_LOOP_COLLABORATORS', 'ADD_USERS');
								}}>
								Skip for now
							</Button>
						)}
						<Button
							type='button'
							color='primary'
							className='px-4'
							onClick={() => handleOnSubmit()}
							isDisable={
								isSubmitting ||
								communityList === null ||
								(formik.values.community_moderators === 'import' &&
									uploadedCsv.length === 0) ||
								!hasPermission('community_members', ['create', 'edit'], true)
							}>
							{isSubmitting && <Spinner className='me-2' isSmall />}
							Continue
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default AddCommunityMembers;
