import React, { FC, useCallback, useEffect, useState } from 'react';
import { useFormik, FormikProps } from 'formik';
import * as Yup from 'yup';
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
import Spinner from '@components/bootstrap/Spinner';
import {
	publicCommunityLoopconfig as publicCommunityGroupConfig,
	privateCommunityLoopConfig as privateCommunityGroupConfig,
} from '@common/function/privacyConfig';
import { CardLabel, CardTitle } from '@components/bootstrap/Card';
import // getAccessTypeObjects,
// getDefaultAccessTypes,
'@common/partial/Manage/Loops/functions';
import showNotification from '@components/extras/showNotification';
import { getCurateGroupDetails, updateCurateGroupDetails } from '@lib/api/curate-post';
import { useModal } from '../../../../context/modalHandlerContext';
import { useCurateActivity } from '../Context/Activity';

type TFormValues = {
	name: string;
	description: string;
	accessTypeOne: string;
	accessTypeTwo: string;
};

// const splitStringByHash = (str: string) => {
// 	const tags = str
// 		.split(' ')
// 		.filter((subStr) => subStr.startsWith('#'))
// 		.map((subStr) => subStr.slice(1));
// 	if (tags.length > 0) {
// 		return tags.join(',');
// 	}
// 	return '';
// };

// type GroupData = {
// 	id: string;
// 	name: string;
// 	description: string;
// 	slug: string | null;
// 	is_new: boolean;
// 	action_id: number;
// 	access_type_id: number;
// 	reviewer_email: string | null;
// };

type UpdateGroupDrawerProps = {
	groupId: string;
	// currentCommunityId: string;
};

const UpdateGroupDrawer: FC<UpdateGroupDrawerProps> = ({ groupId }) => {
	const { modalState, closeModal } = useModal();
	const { updateGroupInfo } = useCurateActivity();
	const [groupPrivacyOptions, setGroupPrivacyOptions] = useState(publicCommunityGroupConfig);
	const [selectType, setSelectType] = useState<any>(1);

	const [isFetching, setIsFetching] = useState(true);
	const [groupDetails, setGroupDetails] = useState<any | null>(null);

	const validationSchema = Yup.object({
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

	const accessTypeOne = groupDetails?.actions.find((el: any) => [3, 4].includes(el.action_id));
	const accessTypeTwo = groupDetails?.actions.find((el: any) => [5, 6].includes(el.action_id));

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			name: groupDetails?.group.group_name ?? '',
			description: groupDetails?.group.group_description ?? '',
			accessTypeOne: accessTypeOne?.access_type_id.toString() ?? '',
			accessTypeTwo: accessTypeTwo?.access_type_id.toString() ?? '',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			const payload = {
				id: groupId,
				name: values.name.trim(),
				description: values.description.trim(),
				actions: [
					{
						action_id: accessTypeOne?.action_id,
						access_type_id: Number(values.accessTypeOne),
					},
					{
						action_id: accessTypeTwo?.action_id,
						access_type_id: Number(values.accessTypeTwo),
					},
				],
				type: selectType,
			};

			updateCurateGroupDetails(payload)
				.then((data) => {
					if (data.code === 200) {
						showNotification('Success', 'Group details updated successfully');
						updateGroupInfo({
							id: groupId,
							name: values.name.trim(),
							description: values.description.trim(),
						});
						// eslint-disable-next-line @typescript-eslint/no-use-before-define
						onClose();
					}
				})
				.catch(() => {
					showNotification('Error', 'Oops, something went wrong!');
				});
		},
	});

	useEffect(() => {
		if (groupDetails?.community.type)
			setGroupPrivacyOptions(
				groupDetails?.community.type === 1
					? publicCommunityGroupConfig
					: privateCommunityGroupConfig,
			);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [groupDetails?.community.type, formik.values]);

	const onClose = () => {
		formik.handleReset();
		closeModal();
		setSelectType(1);
	};

	const fetchGroupDetails = useCallback(() => {
		setIsFetching(true);
		getCurateGroupDetails({ loop_uuid: groupId })
			.then((data) => {
				if (data.code === 200) {
					// console.log('data', data.data);
					setGroupDetails(data.data);
					setSelectType(data.data.type || 1);
				}
			})
			.catch(() => {
				setGroupDetails(null);
				// Reset form on error
				formik.resetForm();
			})
			.finally(() => setIsFetching(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [groupId]);

	useEffect(() => {
		if (modalState.isOpen && modalState.type === 'update-group') fetchGroupDetails();
	}, [fetchGroupDetails, modalState.isOpen, modalState.type]);

	return (
		<OffCanvas
			setOpen={(isOpen) => {
				if (!isOpen) onClose();
			}}
			isOpen={modalState.isOpen && modalState.type === 'update-group'}
			titleId='add-members-canvas'
			placement='end'
			isBodyScroll>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					if (!e) onClose();
				}}>
				<OffCanvasTitle id='add-members-canvas' className='fw-semibold text-gray-900'>
					Edit Group
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='h-100'>
				{isFetching ? (
					<div className='h-100 d-flex align-items-center justify-content-center'>
						<Spinner color='info' />
					</div>
				) : (
					<>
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
									// validFeedback='Looks good!'
									placeholder='Enter group name'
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
									// validFeedback='Looks good!'
									placeholder='Tell your viewers what your conversation will be about'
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
									{groupPrivacyOptions[0].title}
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
											label={groupPrivacyOptions[0].access_types[0].title}
											name='accessTypeOne'
											value={groupPrivacyOptions[0].access_types[0].id.toString()}
											onChange={(e) => {
												formik.handleChange(e);
											}}
											checked={formik.values.accessTypeOne}
											icon={groupPrivacyOptions[0].access_types[0].icon}
											description={
												groupPrivacyOptions[0].access_types[0].description
											}
										/>
									</div>
									<CustomChecks
										type='radio'
										label={groupPrivacyOptions[0].access_types[1].title}
										name='accessTypeOne'
										value={groupPrivacyOptions[0].access_types[1].id.toString()}
										onChange={(e) => {
											formik.handleChange(e);
											if (
												groupPrivacyOptions[0].access_types[1]
													.disabled_access_types &&
												groupPrivacyOptions[0].access_types[1]
													.disabled_access_types[0]
											) {
												formik.setFieldValue(
													'accessTypeTwo',
													groupPrivacyOptions[1].access_types[1].id.toString(),
												);
											}
											// track('PrivateLoop', {});
										}}
										checked={formik.values.accessTypeOne}
										icon={groupPrivacyOptions[0].access_types[1].icon}
										description={
											groupPrivacyOptions[0].access_types[1].description
										}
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
									{groupPrivacyOptions[1].title}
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
											label={groupPrivacyOptions[1].access_types[0].title}
											name='accessTypeTwo'
											value={groupPrivacyOptions[1].access_types[0].id.toString()}
											onChange={(e) => {
												formik.handleChange(e);
											}}
											checked={formik.values.accessTypeTwo}
											icon={groupPrivacyOptions[1].access_types[0].icon}
											description={
												groupPrivacyOptions[1].access_types[0].description
											}
											disabled={
												// Add accessTypeOne id for disabled field while it is checked
												groupPrivacyOptions[0].access_types[1]
													.disabled_access_types &&
												['6', '8'].includes(formik.values.accessTypeOne) &&
												groupPrivacyOptions[0].access_types[1]
													.disabled_access_types[0] ===
													groupPrivacyOptions[1].access_types[0].id
											}
										/>
									</div>
									<CustomChecks
										type='radio'
										label={groupPrivacyOptions[1].access_types[1].title}
										name='accessTypeTwo'
										value={groupPrivacyOptions[1].access_types[1].id.toString()}
										onChange={(e) => {
											formik.handleChange(e);
											// track('CollaboratorsCanPost', {});
										}}
										checked={formik.values.accessTypeTwo}
										icon={groupPrivacyOptions[1].access_types[1].icon}
										description={
											groupPrivacyOptions[1].access_types[1].description
										}
									/>
								</ChecksGroup>
							</div>
						</div>
					</>
				)}
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-auto p-3 d-flex gap-3'>
					<Button
						color='info'
						onClick={() => formik.handleSubmit()}
						isDisable={!formik.dirty || !formik.isValid}>
						Save
					</Button>
					<Button
						color='info'
						isLink
						onClick={() => {
							formik.resetForm();
							closeModal();
						}}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default UpdateGroupDrawer;
