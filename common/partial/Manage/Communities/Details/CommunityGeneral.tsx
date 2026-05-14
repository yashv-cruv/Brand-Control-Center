import { useFormik } from 'formik';
import CommunityGuidelines from '@common/partial/Manage/Communities/GeneralCommunityGuidelines';
import GeneralModeratorsCard from '@common/partial/Manage/Communities/GeneralModeratorsCard';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import CustomChecks, { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import AddModeratorsOffCanvas from '@common/partial/Moderators/AddModeratorsOffCanvas';
import { useState } from 'react';
import SwitchCommunityModal from '@common/partial/Manage/Communities/SwitchCommunityModal';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import {
	addCommunityModeratorsAPI,
	leaveCommunityAPI,
	updateCommunityAPI,
} from '@lib/api/community';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useOptionsStore } from '@providers/store';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';

// TODO: Improve check box logic of who can create community and others

const DividerComponent = () => {
	return (
		<div className='row'>
			<div className='col-12 my-2'>
				<hr />
			</div>
		</div>
	);
};

const CommunityGeneral = () => {
	const { track } = useRudderEvents();
	const { community, communityMembers, setCommunity, setCommunityMembers } =
		useManageCommunitiesStore();
	const brandName = useOptionsStore?.getState()?.brand?.name;

	const [isCanvasOpen, setIsCanvasOpen] = useState(false);
	const [isCommunityTypeSwitch, setIsCommunityTypeSwitch] = useState(false);
	const [isModeratorsAdding, setIsModeratorsAdding] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);

	const whoCanCreateLoops = community?.actions?.find(
		(el: any) => el?.action_id === 1 || el?.action_id === 2,
	);

	// Store initial values for comparison
	const initialValues = {
		type: community?.type || 1,
		whoCanCreateLoops: whoCanCreateLoops?.access_type_id.toString(),
	};

	const formik: any = useFormik({
		initialValues,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values: any) => {
			// Build payload dynamically based on changed values
			const payload: any = {
				community_id: community?.community_id || '',
			};

			// Only include type if it has changed
			if (values.type !== initialValues.type) {
				payload.type = values.type;
				payload.actions = [
					{
						action_id: values.type, // This should match the current type
						access_type_id: Number(values.whoCanCreateLoops),
					},
				];
			}

			// Only include actions if whoCanCreateLoops has changed
			if (values.whoCanCreateLoops !== initialValues.whoCanCreateLoops) {
				payload.actions = [
					{
						action_id: values.type, // This should match the current type
						access_type_id: Number(values.whoCanCreateLoops),
					},
				];
			}

			// If no changes detected, don't make API call
			if (Object.keys(payload).length === 1) {
				// Only community_id exists
				showNotification('Info', 'No changes detected.');
				return;
			}

			setIsUpdating(true);
			updateCommunityAPI(payload)
				.then((data) => {
					if (data.code === 200 && community) {
						setCommunity({ ...community, ...payload });
						showNotification('Success!', 'Community has been updated successfully.');
						// Reset formik's dirty state since changes have been saved
						formik.resetForm({ values });
					}
				})
				.catch((error) => {
					showNotification('Error', 'Oops, Something went wrong!');
					console.error('UPDATE COMMUNITY ERROR::', error);
				})
				.finally(() => setIsUpdating(false));
		},
	});

	const addModerators = (selectedList: any) => {
		const payload = {
			community_id: community?.community_id,
			users: selectedList.map(({ member_id }: any) => ({ user_id: member_id })),
		};

		const membersIDSet = new Set(selectedList?.map(({ member_id }: any) => member_id));
		const updatedCommunityMembers = communityMembers?.map((mem) =>
			membersIDSet?.has(mem.member_id) ? { ...mem, role: 3 } : mem,
		);

		setIsModeratorsAdding(true);
		addCommunityModeratorsAPI(payload)
			.then((data: any) => {
				if (data.code === 200 && community) {
					setCommunity({
						...community,
						moderators: [
							...(community?.moderators || []),
							...(data?.data?.moderators_added || []),
						],
					});
					setCommunityMembers(updatedCommunityMembers);
					if (data?.data?.moderators_added?.length > 1) {
						showNotification('Success!', 'Admins are added successfully!');
					} else {
						showNotification('Success!', 'Admin added successfully!');
					}
				}
			})
			.catch((error) => {
				console.error('ADD COMMUNITY MODERATORS ERROR::', error);
			})
			.finally(() => {
				setIsCanvasOpen(false);
				setIsModeratorsAdding(false);
			});
	};

	const updateGuidelines = async ({ guidelines: updatedGuidelines }: any) => {
		const payload = {
			guidelines: updatedGuidelines,
			community_id: community?.community_id,
		};
		await updateCommunityAPI(payload)
			.then((data) => {
				if (data.code === 200 && community) {
					if (data?.data?.guidelines?.added) {
						const newGuidelines = {
							...community,
							guidelines: [
								...(community.guidelines || []),
								...(data?.data?.guidelines?.added || []),
							],
						};
						setCommunity(newGuidelines);
					}

					if (
						(updatedGuidelines?.deleted || updatedGuidelines?.updated) &&
						!updatedGuidelines?.added
					) {
						setCommunity({
							...community,
							guidelines: updatedGuidelines?.updated,
						});
					}
					showNotification('Success!', 'Brand Guidelines has been updated successfully');
				}
			})
			.catch((error) => {
				showNotification('Error!', 'Oops, Something went wrong!');
				console.error('COMMUNITY UPDATE ERROR::', error);
			});
	};

	const handleRemoveAsModerator = (id: string) => {
		const payload = {
			community_id: community?.community_id,
			leaving_user_id: id,
		};
		leaveCommunityAPI(payload)
			.then((data) => {
				if (data.code === 200 && community) {
					setCommunity({
						...community,
						moderators:
							community?.moderators.filter((mod) => mod?.member_id !== id) || [],
					});

					setCommunityMembers(
						communityMembers.map((mem) =>
							mem?.member_id === id ? { ...mem, role: 2 } : mem,
						),
					);
				}
			})
			.catch((error) => {
				showNotification('Error', 'Oops, Something went wrong!');
				console.error('LEAVE COMMUNITY ERROR::', error);
			});
	};

	return (
		<>
			<AddModeratorsOffCanvas
				isCanvasOpen={isCanvasOpen}
				setIsCanvasOpen={setIsCanvasOpen}
				communityId={community?.community_id || ''}
				defaultModerators={community?.moderators || []}
				isAdding={isModeratorsAdding}
				onAddModerators={addModerators}
			/>

			<SwitchCommunityModal
				type={formik.values.type === 1 ? 2 : 1}
				isOpen={isCommunityTypeSwitch}
				setIsOpen={setIsCommunityTypeSwitch}
				onSwitch={(type: number) => {
					formik.setFieldValue('type', type);
					if (type === 2) {
						formik.setFieldValue(
							'whoCanCreateLoops',
							formik.values.whoCanCreateLoops === '3' ? '1' : '3',
						);
					}

					if (type === 1) {
						formik.setFieldValue(
							'whoCanCreateLoops',
							formik.values.whoCanCreateLoops === '1' ? '3' : '1',
						);
					}
				}}
			/>

			<Card stretch className='rounded-4' tag='form' onSubmit={formik.handleSubmit}>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							General
						</CardTitle>
					</CardLabel>
				</CardHeader>

				<CardBody className='pt-0' isScrollable>
					{/* COMMUNITY TYPE */}
					<div className='row'>
						<div className='col-12 mb-3'>
							<p className='fw-normal fs-16px'>Community Type</p>
						</div>
						<div className='col-12'>
							<ChecksGroup
								isValid={formik.isValid}
								isTouched={formik.touched.type}
								invalidFeedback={formik.errors.type}>
								<div className='mb-4'>
									<CustomChecks
										type='radio'
										label='Public'
										name='type'
										value={1}
										onChange={() => setIsCommunityTypeSwitch(true)}
										checked={formik.values.type}
										icon='LockOpenOutline'
										description={`Your community and posts can be seen by anyone, even if they don't have an account on ${brandName}.`}
										disabled={isReadOnlyField('communities')}
									/>
								</div>

								<CustomChecks
									type='radio'
									label='Private'
									name='type'
									value={2}
									onChange={() => setIsCommunityTypeSwitch(true)}
									checked={formik.values.type}
									icon='LockOutline'
									description='Only people you approve can see and participate in this community.'
									disabled={isReadOnlyField('communities')}
								/>
							</ChecksGroup>
						</div>
					</div>

					<DividerComponent />

					{/* WHO CAN CREATE LOOPS */}
					<div className='row'>
						<div className='col-12 mb-3'>
							<p className='fw-normal fs-16px'>Who can create Groups</p>
						</div>
						<div className='col-12'>
							<ChecksGroup
								isValid={formik.isValid}
								isTouched={formik.touched.whoCanCreateLoops}
								invalidFeedback={formik.errors.whoCanCreateLoops}>
								<div className='mb-4'>
									<CustomChecks
										type='radio'
										label='All community members'
										name='whoCanCreateLoops'
										value={formik.values.type === 1 ? '1' : '3'}
										onChange={formik.handleChange}
										checked={formik.values.whoCanCreateLoops}
										icon='GroupsOutline'
										description='All members can create new Groups.'
										disabled={isReadOnlyField('communities')}
									/>
								</div>
								<CustomChecks
									type='radio'
									label='Admins'
									name='whoCanCreateLoops'
									value={formik.values.type === 1 ? '2' : '4'}
									onChange={formik.handleChange}
									checked={formik.values.whoCanCreateLoops}
									icon='Moderators'
									description='Only Admins can create new Groups.'
									disabled={isReadOnlyField('communities')}
								/>
							</ChecksGroup>
						</div>
					</div>

					<DividerComponent />

					{/* COMMUNITY GUIDELINES */}
					<div className='row'>
						<CommunityGuidelines
							guidelinesList={community?.guidelines || []}
							onSave={updateGuidelines}
						/>
					</div>

					<DividerComponent />

					{/* ADMINS */}
					{hasPermission('community_members', 'view') && (
						<>
							<div className='row mb-3'>
								<div className='col'>
									<label className='fw-semibold fs-14px' htmlFor='description'>
										Admins
									</label>
								</div>
								<div className='col-auto'>
									<Button
										icon='Add'
										color='primary'
										className='px-4'
										isLight
										isDisable={
											!hasPermission(
												'community_members',
												['create', 'edit'],
												true,
											)
										}
										onClick={() => {
											setIsCanvasOpen(true);
											track('ModeratorAdded', {
												moderator_name: community?.moderators[0]?.name,
											});
										}}>
										Add Admins
									</Button>
								</div>
							</div>
							<div className='row'>
								{community?.moderators?.map(
									({ profile_image, nickname, name, bio, member_id }: any) => (
										<div className='col-auto mb-3' key={member_id}>
											<GeneralModeratorsCard
												item={{
													profileImage: profile_image,
													nickname,
													name,
													bio,
													id: member_id,
													isOwner: false,
												}}
												onRemove={handleRemoveAsModerator}
												isRemovable
											/>
										</div>
									),
								)}
							</div>
						</>
					)}
				</CardBody>

				<CardFooter>
					<CardFooterRight>
						<Button
							color='primary'
							className='px-4'
							type='submit'
							isDisable={
								!hasPermission('communities', ['create', 'edit'], true) ||
								!formik.dirty
							}>
							{isUpdating && <Spinner color='light' isSmall inButton />}
							Save
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default CommunityGeneral;
