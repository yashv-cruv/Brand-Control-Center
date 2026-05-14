// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { FC, ReactNode, useState } from 'react';
import { useFormik } from 'formik';
import classNames from 'classnames';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import EmailTag from '@components/post-onboard/EmailTag';
import PhoneTag from '@components/post-onboard/PhoneTag';
import UsernameTags from '@components/post-onboard/UsernameTags';
import showNotification from '@components/extras/showNotification';
import MultipleFilesUpload from '@components/MultipleFileUpload';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Label from '@components/bootstrap/forms/Label';
import NotificationModal from '@common/partial/NotificationTemplate/Modal';
import {
	appPushTemplateCreators,
	smsTemplateCreators,
} from '@common/partial/NotificationTemplate/AddCreators';
import { useOptionsStore } from '@providers/store';
import {
	appPushTemplateCommunityMember,
	smsTemplateCommunityMember,
} from '@common/partial/NotificationTemplate/AddCommunityMembers';
import {
	appPushTemplateGroupMembers,
	smsTemplateGroupMembers,
} from '@common/partial/NotificationTemplate/AddGroupMembers';
import {
	appPushTemplateSingleCommunityMember,
	smsTemplateSingleCommunityMember,
} from '@common/partial/NotificationTemplate/AddSingleCommunityMember';
import {
	appPushTemplateSingleGroupMember,
	smsTemplateSingleGroupMember,
} from '@common/partial/NotificationTemplate/AddSingleGoupMember';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import { workflowEvents } from '@common/partial/NotificationTemplate/helpers';

interface UserInvitationTypes {
	modalType?: 'loop' | 'community' | 'member' | 'community_members' | 'group_loop';
	reactNodes?: {
		[key: string]: ReactNode;
	};
	apiCallFunction: (payload: any) => Promise<any>;
	selectedCommunities?: any;
	listOfCommunityIds?: any;
	selectedLoops?: any;
	listOfLoops?: any;
	fileUploadConfig?: {
		[key: string]: any;
	};
	submitBtnText?: string;
	payloadConfig?: { nickname: any };
	workflowName: (typeof workflowEvents)[number];
	onSuccess?: () => void;
	resetPage?: (type: 1 | 2 | 3 | 4) => void;
	brandMetaData?: { groupCommunityName?: string; groupName?: string };
}

const UserInvitation: FC<UserInvitationTypes> = ({
	modalType,
	reactNodes,
	apiCallFunction,
	selectedCommunities,
	listOfCommunityIds,
	selectedLoops,
	listOfLoops,
	fileUploadConfig,
	submitBtnText = 'Add',
	payloadConfig,
	workflowName,
	onSuccess,
	resetPage,
	brandMetaData,
}) => {
	const { track } = useRudderEvents();
	const [email, setEmail] = useState([]);
	const [phoneNo, setPhoneNo] = useState([]);
	const [nickname, setNickname] = useState([]);
	const [uploadedCsv, setUploadedCsv] = useState<any>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isRequired, setIsRequired] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const filterSelectedCommunities = selectedCommunities?.map(({ community_id, name }: any) => ({
		community_id,
		name,
	}));

	const filterSelectedLoops = selectedLoops?.map(({ loop_id, name }: any) => ({
		loop_id,
		name,
	}));

	// set events as per modal type
	const modalMapping = {
		community: 'MembersAdded',
		member: 'CommunityBuildersAdded',
		loop: 'LoopCollaboratorsAdded',
		group_loop: 'CollaboratorAdded',
		community_members: 'CommunityMembersAdded',
	};

	// @ts-ignore
	const TypeOfModal = modalMapping[modalType] || '';

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			community_moderators: 'email',
		},
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: () => {},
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

	const handleOnSubmit = () => {
		const { type, list, isValid }: any = manageInvitationType(
			formik.values.community_moderators,
		);
		const payload = {
			invitation_type: type,
			...(type !== 4 ? { invitation_to: list } : { csv_file_name: list }),
			...(listOfCommunityIds && { community_ids: listOfCommunityIds }),
			...(listOfLoops && { loop_ids: listOfLoops }),
		};

		setIsRequired(!isValid);
		if (isValid) {
			setIsSubmitting(true);
			apiCallFunction(payload)
				.then((data: any) => {
					if (data.code === 200 && data.message) {
						setIsRequired(false);
						showNotification('Success!', data.message, () => {
							if (resetPage) resetPage(type);
						});
						if (onSuccess) onSuccess();
						if (payload.invitation_type === 1) {
							track(TypeOfModal, {
								email: payload.invitation_to,
								selected_community: filterSelectedCommunities,
								selected_loops: filterSelectedLoops,
							});
						}
						if (payload.invitation_type === 2) {
							track(TypeOfModal, {
								phone: payload.invitation_to,
								selected_community: filterSelectedCommunities,
								selected_loops: filterSelectedLoops,
							});
						}
						if (payload.invitation_type === 3) {
							track(TypeOfModal, {
								genuin_id: payload.invitation_to,
								selected_community: filterSelectedCommunities,
								selected_loops: filterSelectedLoops,
							});
						}
						if (payload.invitation_type === 4) {
							track(TypeOfModal, {
								import_list: payload.csv_file_name,
								selected_community: filterSelectedCommunities,
								selected_loops: filterSelectedLoops,
							});
						}
					}
				})
				.catch((error) => {
					showNotification('Error!', error.response.data.message);
					console.error('USER INVITATION ::', error);
				})
				.finally(() => setIsSubmitting(false));
		}
	};

	const smsTemplate: Record<string, string> = {
		member: smsTemplateCreators,
		community_members: smsTemplateCommunityMember,
		loop: smsTemplateGroupMembers,
		community: smsTemplateSingleCommunityMember,
		group_loop: smsTemplateSingleGroupMember,
	};

	const appTemplate: Record<string, string> = {
		member: appPushTemplateCreators,
		community_members: appPushTemplateCommunityMember,
		loop: appPushTemplateGroupMembers,
		community: appPushTemplateSingleCommunityMember,
		group_loop: appPushTemplateSingleGroupMember,
	};

	return (
		<>
			<NotificationModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				smsHTMLTemplate={modalType ? smsTemplate[modalType] : ''}
				appPushHTMLTemplate={modalType ? appTemplate[modalType] : ''}
				workflowName={workflowName}
				brand={{
					name: useOptionsStore.getState()?.brand?.name,
					logo: useOptionsStore.getState()?.brand?.logo,
					communityName: useManageCommunitiesStore().community?.name,
					subdomain: localStorage.getItem('subdomain'),
					...(brandMetaData && { ...brandMetaData }),
				}}
			/>
			<div className='d-flex flex-column justify-content-between h-100'>
				<div>
					{reactNodes?.headerChildren}
					<form className='position-relative'>
						<div className='row'>
							<div className='col-12'>
								<ChecksGroup
									className='d-flex justify-content-between'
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
									/>
								</ChecksGroup>
							</div>

							{formik.values.community_moderators === 'email' && (
								<div className='col-12 mt-2'>
									<EmailTag
										onChipAdd={setEmail}
										chips={email}
										required={setIsRequired}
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
										metadata={payloadConfig?.nickname}
									/>
								</div>
							)}

							{formik.values.community_moderators === 'import' && (
								<div className='col-12 mt-3'>
									<MultipleFilesUpload
										maxFileSize={fileUploadConfig?.maxFileSize ?? 50}
										onFileAdd={setUploadedCsv}
										uploadedFiles={uploadedCsv}
										types={fileUploadConfig?.types ?? ['csv']}
										uploadPath={fileUploadConfig?.uploadPath ?? ''}
										showSampleFile
										isInModal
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
						<Label
							style={{
								bottom:
									formik.values.community_moderators === 'import'
										? '-24px'
										: `-7px`,
							}}
							htmlFor='Preview Template'
							className={classNames(
								'form-label small text-primary cursor-pointer position-absolute end-0',
								{
									'margin-right-13':
										formik.values.community_moderators === 'import',
								},
							)}
							onClick={() => setIsModalOpen(true)}>
							Preview Template
						</Label>
					</form>
					{reactNodes?.listOfCommunities}
					{reactNodes?.listOfLoops}
				</div>

				<div>
					<Button
						type='button'
						color='primary'
						className='px-4'
						onClick={() => handleOnSubmit()}
						isDisable={
							isSubmitting ||
							(formik.values.community_moderators === 'email' &&
								email.length === 0) ||
							(formik.values.community_moderators === 'phone' &&
								phoneNo.length === 0) ||
							(formik.values.community_moderators === 'nickname' &&
								nickname.length === 0) ||
							(formik.values.community_moderators === 'import' &&
								uploadedCsv.length === 0)
						}>
						{isSubmitting && <Spinner isSmall inButton />}
						{submitBtnText}
					</Button>
					{reactNodes?.cancelChildren}
				</div>
			</div>
		</>
	);
};

export default UserInvitation;
