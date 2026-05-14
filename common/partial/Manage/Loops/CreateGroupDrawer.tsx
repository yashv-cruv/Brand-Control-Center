/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable @typescript-eslint/no-use-before-define */
import React, { useEffect, useState } from 'react';
import { useFormik, FormikProps } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import CustomChecks, { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import CustomDropdown from '@components/CommunitySelectDropdown';
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import {
	privateCommunityLoopConfig,
	publicCommunityLoopconfig,
} from '@common/function/privacyConfig';
import { CardLabel, CardTitle } from '@components/bootstrap/Card';
import { loopCreatedAPI } from '@lib/api/loop';
import showNotification from '@components/extras/showNotification';
import { ActionModal, Group } from '@common/partial/CommunityGroup';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { getAccessTypeObjects, getChangedValues, getDefaultAccessTypes } from './functions';
import { useModal } from '../../../../context/modalHandlerContext';
import { dashboardPagesMenu } from '../../../../menu';
import { splitStringByHash } from '../../../../helpers/helpers';

type TCommunity = {
	id: string;
	name: string;
	dp: string;
	type: number;
	brand?: {
		name: string;
		logo?: string;
	};
};

type TFormValues = {
	community: TCommunity | null;
	name: string;
	description: string;
	accessTypeOne: string;
	accessTypeTwo: string;
};

type TPagination = Pick<TPaginationConfig, 'pageNo' | 'limit' | 'queryString'>;

const CreateGroupDrawer = () => {
	const router = useBrandRouter();
	const { modalState, closeModal, setModalResponse } = useModal();
	const source = router.asPath.split('/').includes('groups') ? 'groups' : 'curate';

	const [loopPrivacyOptions, setLoopPrivacyOptions] = useState(publicCommunityLoopconfig);
	const [communities, setCommunities] = useState<TCommunity[]>([]);
	const [creatingModal, setCreatingModal] = useState(false);
	const [successModal, setSuccessModal] = useState(false);
	const [groupDetails, setGroupDetails] = useState<Group | undefined>();
	const [isCommunityFetching, setIsCommunityFetching] = useState(false);
	const [paginationConfig, setPaginationConfig] = useState<TPagination>({
		pageNo: 1,
		limit: 20,
		queryString: '',
	});

	const parseCommunities = (data: Record<string, any>[]): TCommunity[] => {
		if (!data) return [];
		return data.map((item) => ({
			id: item.community_id,
			name: item.name,
			dp: item.dp_s || item.dp,
			type: item.type,
			brand: {
				logo: item.brand.logo,
				name: item.brand.name,
			},
		}));
	};

	useEffect(() => {
		if (!(modalState.isOpen && modalState.type === 'group')) return;

		const payload = {
			page_no: paginationConfig.pageNo,
			limit: paginationConfig.limit,
			...(paginationConfig.queryString && { query_string: paginationConfig.queryString }),
		};
		setIsCommunityFetching(true);
		getCommunitiesAPI(payload)
			.then(({ code, data }) => {
				if (code === 200) {
					const parsedData = parseCommunities(data.communities);
					if (paginationConfig.queryString === '') {
						setCommunities((prev) => [...prev, ...parsedData]);
					} else {
						setCommunities(parsedData);
					}
				} else {
					setCommunities([]);
				}
			})
			.catch((error: any) => {
				console.log('Failed to fetch communities::', error);
			})
			.finally(() => setIsCommunityFetching(false));

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig, modalState.isOpen]);

	const validationSchema = Yup.object({
		community: Yup.object().required('Please select a community from the list.').nullable(),
		name: Yup.string()
			.required('Required')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		description: Yup.string()
			.required('Required')
			.max(300, 'Description is too long')
			.test(
				'not-only-spaces',
				'Invalid description',
				(value: string) => value?.trim() !== '',
			),
	});

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			community: null as TCommunity | null,
			name: '',
			description: '',
			accessTypeOne: '',
			accessTypeTwo: '',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			const trimmedName = values.name.trim();
			const trimmedDescription = values.description.trim();

			const payload: Record<string, any> = {
				community_id: values.community?.id,
				type: 4,
			};

			if (!payload?.community_id) {
				formik.setFieldError('community', 'Please select a community from the list.');
				return;
			}

			if (
				getChangedValues(values, formik.initialValues)?.name ||
				getChangedValues(values, formik.initialValues)?.description
			) {
				payload.group = {
					...(values.name && { name: trimmedName }),
					...(values.description && { description: trimmedDescription }),
					tags: trimmedDescription ? splitStringByHash(trimmedDescription) : null,
				};
			}

			const { accessTypeOne, accessTypeTwo } = getAccessTypeObjects(
				values.community?.type || 1,
				values,
			);

			payload.actions = [accessTypeOne, accessTypeTwo];

			try {
				// Start submitting
				setCreatingModal(true);
				closeModal();

				const { code, data } = await loopCreatedAPI(payload);

				if (code === 200) {
					setSuccessModal(true);
					// Todo: Handle created_by once done from backend team
					setGroupDetails({
						id: data.chat_id,
						name: data.group.group_name,
						createdAt: data.latest_message_at,
						createdBy: '',
						description: data.group.group_description,
						members: data.group.members.map((member: any) => ({
							profileImg: member?.profile_image_s || member?.profile_image,
						})),
						// Todo: Ensure which keys will use for stats
						stats: {
							posts: data.group.no_of_videos, // data.no_of_videos
							views: data.group.no_of_views, // data.no_of_views
						},
						community: { id: data.community.community_id },
					});

					// Store the group creation response in state
					setModalResponse(data);

					// Close the form modal after success
					setCreatingModal(false);

					// Navigate or reset after showing success modal for 5 seconds
					setTimeout(() => {
						if (source === 'groups') {
							router
								.push(
									`${dashboardPagesMenu.manage.subMenu.groups.path}/${data.chat_id}`,
								)
								.finally(() => {
									setSuccessModal(false);
									onClose();
								});
						} else {
							// Success modal will remain open
							onClose();
						}
					}, 5000);
				} else {
					showNotification('Error', 'Failed to create group!');
					onClose();
				}
			} catch (error) {
				console.error('Group create error::', error);
				setCreatingModal(false);
				onClose();
			}
		},
	});

	const handleCommunitySelect = (community: TCommunity) => {
		if (!community || Object.keys(community).length === 0) return;
		formik.setFieldValue('community', community);
		applyCommunityPrivacyConfig(community);
	};

	const applyCommunityPrivacyConfig = (community: TCommunity) => {
		const privacyConfig =
			community.type === 1 ? publicCommunityLoopconfig : privateCommunityLoopConfig;
		setLoopPrivacyOptions(privacyConfig);
		const initialPrivacySelection = getDefaultAccessTypes(community.type);

		formik.setFieldValue('accessTypeOne', initialPrivacySelection.accessTypeOne.toString());
		formik.setFieldValue('accessTypeTwo', initialPrivacySelection.accessTypeTwo.toString());
	};

	// Defualt selection when came from create community success modal by click on create group
	useEffect(() => {
		if (!(modalState.isOpen && modalState.type === 'group' && modalState?.openedFrom)) return;

		const selectedCommunityData = JSON.parse(modalState?.openedFrom || '');
		// If there is valid data for a selected community
		// Update the community selection with the parsed data
		if (selectedCommunityData) {
			handleCommunitySelect(selectedCommunityData);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communities, modalState]);

	const onClose = () => {
		formik.handleReset();
		setCommunities([]);
		setPaginationConfig({ pageNo: 1, limit: 20, queryString: '' });
		closeModal();
	};

	const hasCommunityError = !formik.values.community;

	return (
		<>
			<ActionModal
				type='group'
				variant='creating'
				source={source}
				open={creatingModal}
				setOpen={setCreatingModal}
			/>

			<ActionModal
				type='group'
				variant='success'
				source={source}
				group={groupDetails}
				open={successModal}
				setOpen={(open) => {
					setSuccessModal(open);
					if (!open) {
						setGroupDetails(undefined);
					}
				}}
			/>

			<OffCanvas
				setOpen={(isOpen) => {
					if (!isOpen) onClose();
				}}
				isOpen={modalState.isOpen && modalState.type === 'group'}
				titleId='add-members-canvas'
				placement='end'
				isBodyScroll>
				<OffCanvasHeader
					setOpen={(open: boolean) => {
						if (!open) onClose();
					}}>
					<OffCanvasTitle id='add-members-canvas' className='fw-semibold text-gray-900'>
						Create a Group
					</OffCanvasTitle>
				</OffCanvasHeader>
				<OffCanvasBody className='h-100'>
					<div className='row mb-3'>
						<div className='col-12'>
							<p className='fw-semibold text-gray-900'>Create this Group in</p>
						</div>
						<div className='col-12'>
							<CustomDropdown
								communities={communities}
								paginationConfig={paginationConfig}
								setPaginationConfig={setPaginationConfig}
								onSelect={(community) => applyCommunityPrivacyConfig(community)}
								onResetCommunities={() => {
									setCommunities([]);
									setIsCommunityFetching(true);
								}}
								isLoading={isCommunityFetching}
								formik={formik}
							/>
						</div>
					</div>
					<div className='col-12 my-2'>
						<hr className='text-gray-300 opacity-100' />
					</div>
					<div className='col-12'>
						<p className='fw-semibold text-gray-900'>Group Details</p>
					</div>
					<div className='row g-3'>
						<FormGroup
							className='col-12'
							id='name'
							label='Group Name'
							currentCharLength={formik.values.name.length}
							charLength={40}
							isRequired>
							<Input
								className='fw-medium'
								onChange={formik.handleChange}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								onBlur={formik.handleBlur}
								placeholder='Enter group name'
								disabled={hasCommunityError}
							/>
						</FormGroup>

						<FormGroup
							className='col-12'
							id='description'
							label='Description'
							currentCharLength={formik.values.description.length}
							charLength={300}
							isRequired>
							<Textarea
								className='fw-medium'
								onChange={formik.handleChange}
								value={formik.values.description}
								isValid={formik.isValid}
								isTouched={formik.touched.description}
								invalidFeedback={formik.errors.description}
								onBlur={formik.handleBlur}
								placeholder='Tell your viewers what your conversation will be about'
								disabled={hasCommunityError}
							/>
						</FormGroup>
					</div>

					<div className='row'>
						<div className='col-12 my-2'>
							<hr className='text-gray-300 opacity-100' />
						</div>
					</div>

					<div className='row g-3'>
						<CardLabel className='mb-2'>
							<CardTitle tag='h5' className='fw-semibold'>
								{loopPrivacyOptions[0].title}
							</CardTitle>
						</CardLabel>

						<div className='col-12'>
							<ChecksGroup
								isValid={formik.isValid}
								isTouched={formik.touched.accessTypeOne}
								invalidFeedback={formik.errors.accessTypeOne}>
								<div className='mb-4'>
									<CustomChecks
										type='radio'
										label={loopPrivacyOptions[0].access_types[0].title}
										name='accessTypeOne'
										value={loopPrivacyOptions[0].access_types[0].id.toString()}
										onChange={(e) => {
											formik.handleChange(e);
										}}
										checked={formik.values.accessTypeOne}
										icon={loopPrivacyOptions[0].access_types[0].icon}
										description={
											loopPrivacyOptions[0].access_types[0].description
										}
										disabled={hasCommunityError}
									/>
								</div>
								<CustomChecks
									type='radio'
									label={loopPrivacyOptions[0].access_types[1].title}
									name='accessTypeOne'
									value={loopPrivacyOptions[0].access_types[1].id.toString()}
									onChange={(e) => {
										formik.handleChange(e);
										if (
											loopPrivacyOptions[0].access_types[1]
												.disabled_access_types &&
											loopPrivacyOptions[0].access_types[1]
												.disabled_access_types[0]
										) {
											formik.setFieldValue(
												'accessTypeTwo',
												loopPrivacyOptions[1].access_types[1].id.toString(),
											);
										}
										// track('PrivateLoop', {});
									}}
									checked={formik.values.accessTypeOne}
									icon={loopPrivacyOptions[0].access_types[1].icon}
									description={loopPrivacyOptions[0].access_types[1].description}
									disabled={hasCommunityError}
								/>
							</ChecksGroup>
						</div>
					</div>

					<div className='row'>
						<div className='col-12 my-2'>
							<hr className='text-gray-300 opacity-100' />
						</div>
					</div>

					<div className='row g-3'>
						<CardLabel className='mb-2'>
							<CardTitle tag='h5' className='fw-semibold'>
								{loopPrivacyOptions[1].title}
							</CardTitle>
						</CardLabel>

						<div className='col-12'>
							<ChecksGroup
								isValid={formik.isValid}
								isTouched={formik.touched.accessTypeTwo}
								invalidFeedback={formik.errors.accessTypeTwo}>
								<div className='mb-4'>
									<CustomChecks
										type='radio'
										label={loopPrivacyOptions[1].access_types[0].title}
										name='accessTypeTwo'
										value={loopPrivacyOptions[1].access_types[0].id.toString()}
										onChange={(e) => {
											formik.handleChange(e);
										}}
										checked={formik.values.accessTypeTwo}
										icon={loopPrivacyOptions[1].access_types[0].icon}
										description={
											loopPrivacyOptions[1].access_types[0].description
										}
										disabled={
											hasCommunityError ||
											// Add accessTypeOne id for disabled field while it is checked
											(loopPrivacyOptions[0].access_types[1]
												.disabled_access_types &&
												['6', '8'].includes(formik.values.accessTypeOne) &&
												loopPrivacyOptions[0].access_types[1]
													.disabled_access_types[0] ===
													loopPrivacyOptions[1].access_types[0].id)
										}
									/>
								</div>
								<CustomChecks
									type='radio'
									label={loopPrivacyOptions[1].access_types[1].title}
									name='accessTypeTwo'
									value={loopPrivacyOptions[1].access_types[1].id.toString()}
									onChange={(e) => {
										formik.handleChange(e);
										// track('CollaboratorsCanPost', {});
									}}
									checked={formik.values.accessTypeTwo}
									icon={loopPrivacyOptions[1].access_types[1].icon}
									description={loopPrivacyOptions[1].access_types[1].description}
									disabled={hasCommunityError}
								/>
							</ChecksGroup>
						</div>
					</div>
				</OffCanvasBody>
				<div className='row m-0'>
					<div className='col-auto p-3 d-flex gap-3'>
						<Button
							color='primary'
							onClick={() => formik.handleSubmit()}
							isDisable={!formik.dirty || !formik.isValid}>
							Create
						</Button>
						<Button color='primary' isLink onClick={() => onClose()}>
							Cancel
						</Button>
					</div>
				</div>
			</OffCanvas>
		</>
	);
};

export default CreateGroupDrawer;
