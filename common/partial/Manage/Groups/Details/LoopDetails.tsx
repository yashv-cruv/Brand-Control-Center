import { FC, useEffect, useState } from 'react';
import { useFormik, FormikProps } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import CustomChecks, { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { updateLoopAPI } from '@lib/api/loop';
import {
	publicCommunityLoopconfig as publicCommunityGroupConfig,
	privateCommunityLoopConfig as privateCommunityGroupConfig,
} from '@common/function/privacyConfig';
// import GroupPrivacySwitchModal from '@common/partial/Manage/Loops/GroupPrivacySwitchModal';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { IGroupDetails } from '../type';
import { splitStringByHash } from '../../../../../helpers/helpers';

interface IGroupDetailsSection {
	groupDetails: IGroupDetails;
	setGroupDetails: React.Dispatch<React.SetStateAction<IGroupDetails | null>>;
}

type TFormValues = {
	name: string;
	description: string;
	accessTypeOne: string;
	accessTypeTwo: string;
};

const GroupDetails: FC<IGroupDetailsSection> = ({ groupDetails, setGroupDetails }) => {
	const { track } = useRudderEvents();
	const [groupPrivacyOptions, setGroupPrivacyOptions] = useState(publicCommunityGroupConfig);
	const [groupPrivacyAlertOpen, setGroupPrivacyAlertOpen] = useState(false);
	const isCommunityPublic = groupDetails?.community.type === 1;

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

	const accessTypeOne = groupDetails?.actions.find((el) => [3, 4].includes(el.action_id));
	const accessTypeTwo = groupDetails?.actions.find((el) => [5, 6].includes(el.action_id));

	const getChangedValues = (values: any, initialValues: any): { [key: string]: any } => {
		return Object.keys(values).reduce(
			(changedValues, key) => {
				if (values[key] !== initialValues[key]) {
					changedValues[key] = values[key];
				}
				return changedValues;
			},
			{} as { [key: string]: any },
		);
	};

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
		onSubmit: (values, { setSubmitting }) => {
			const payload: { [key: string]: any } = {};

			if (getChangedValues(values, formik.initialValues)?.name) {
				payload.name = values.name.trim();
			}

			if (getChangedValues(values, formik.initialValues)?.description) {
				const description = values.description.trim();
				payload.description = description;
				payload.tags = splitStringByHash(description);
			}

			if (
				getChangedValues(values, formik.initialValues)?.accessTypeOne ||
				getChangedValues(values, formik.initialValues)?.accessTypeTwo
			) {
				payload.actions = [
					{
						action_id: accessTypeOne?.action_id,
						access_type_id: Number(values.accessTypeOne),
					},
					{
						action_id: accessTypeTwo?.action_id,
						access_type_id: Number(values.accessTypeTwo),
					},
				];
			}

			updateLoopAPI(payload, groupDetails.chat_id)
				.then((data) => {
					if (data.code === 200) {
						setGroupDetails({
							...groupDetails,
							...(groupDetails?.group && {
								group: {
									...groupDetails?.group,
									...(payload?.name && { group_name: payload?.name }),
									...(payload?.description && {
										group_description: payload?.description,
									}),
								},
							}),
							...(payload?.description && { description: payload.description }),
							...(payload?.actions && { actions: payload?.actions || [] }),
						});
						showNotification('Success!', 'Group has been updated successfully.');
					}
				})
				.finally(() => setSubmitting(false));
		},
	});

	useEffect(() => {
		setGroupPrivacyOptions(
			groupDetails?.community.type === 1
				? publicCommunityGroupConfig
				: privateCommunityGroupConfig,
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<Card stretch className='rounded-4' tag='form' onSubmit={formik.handleSubmit}>
			{/* Modal for switching group privacy from "Everyone" to "GroupMembersOnly" */}
			{/* <GroupPrivacySwitchModal
        isOpen={loopPrivacyAlertOpen}
        setIsOpen={setLoopPrivacyAlertOpen}
        onSwitch={() => {
          formik.setFieldValue(
            'accessTypeOne',
            loopPrivacyOptions[0].access_types[1].id.toString(),
          );
          if (
            loopPrivacyOptions[0].access_types[1].disabled_access_types &&
            loopPrivacyOptions[0].access_types[1].disabled_access_types[0]
          ) {
            formik.setFieldValue(
              'accessTypeTwo',
              loopPrivacyOptions[1].access_types[1].id.toString(),
            );
          }
        }}
      /> */}

			<GenericModal
				isOpen={groupPrivacyAlertOpen}
				config={modalConfigs.groupPrivacySwitch}
				onClose={() => setGroupPrivacyAlertOpen(false)}
				onProceed={() => {
					formik.setFieldValue(
						'accessTypeOne',
						groupPrivacyOptions[0].access_types[1].id.toString(),
					);
					if (
						groupPrivacyOptions[0].access_types[1].disabled_access_types &&
						groupPrivacyOptions[0].access_types[1].disabled_access_types[0]
					) {
						formik.setFieldValue(
							'accessTypeTwo',
							groupPrivacyOptions[1].access_types[1].id.toString(),
						);
					}
					setGroupPrivacyAlertOpen(false);
				}}
			/>

			<CardHeader>
				<CardLabel>
					<CardTitle tag='h5' className='fw-semibold'>
						Details
					</CardTitle>
				</CardLabel>
			</CardHeader>

			<CardBody className='pt-0' isScrollable>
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
							disabled={isReadOnlyField('groups')}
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
							placeholder='Enter description'
							disabled={isReadOnlyField('groups')}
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
										track('PublicLoop', {
											status: formik.values.accessTypeOne,
										});
									}}
									checked={formik.values.accessTypeOne}
									icon={groupPrivacyOptions[0].access_types[0].icon}
									description={groupPrivacyOptions[0].access_types[0].description}
									disabled={isReadOnlyField('groups')}
								/>
							</div>
							<CustomChecks
								type='radio'
								label={groupPrivacyOptions[0].access_types[1].title}
								name='accessTypeOne'
								value={groupPrivacyOptions[0].access_types[1].id.toString()}
								onChange={(e) => {
									/* Trigger alert if the community is public and the user attempts to switch to a private group */
									if (isCommunityPublic) {
										setGroupPrivacyAlertOpen(true);
									} else {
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
									}
									// track('PrivateLoop', {});
								}}
								checked={formik.values.accessTypeOne}
								icon={groupPrivacyOptions[0].access_types[1].icon}
								description={groupPrivacyOptions[0].access_types[1].description}
								disabled={isReadOnlyField('groups')}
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
										track('MembersCanPost', {
											status: formik.values.accessTypeTwo,
										});
									}}
									checked={formik.values.accessTypeTwo}
									icon={groupPrivacyOptions[1].access_types[0].icon}
									description={groupPrivacyOptions[1].access_types[0].description}
									disabled={
										// Add accessTypeOne id for disabled field while it is checked
										isReadOnlyField('groups') ||
										(groupPrivacyOptions[0].access_types[1]
											.disabled_access_types &&
											['6', '8'].includes(formik.values.accessTypeOne) &&
											groupPrivacyOptions[0].access_types[1]
												.disabled_access_types[0] ===
												groupPrivacyOptions[1].access_types[0].id)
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
								description={groupPrivacyOptions[1].access_types[1].description}
								disabled={isReadOnlyField('groups')}
							/>
						</ChecksGroup>
					</div>
				</div>
			</CardBody>

			<CardFooter>
				<CardFooterRight>
					<Button
						color='primary'
						type='submit'
						isDisable={
							!hasPermission('groups', 'edit') || formik.isSubmitting || !formik.dirty
						}>
						{formik.isSubmitting && <Spinner color='light' isSmall inButton />}
						Save
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default GroupDetails;
