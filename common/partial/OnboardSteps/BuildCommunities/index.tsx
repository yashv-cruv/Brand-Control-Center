'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import * as Yup from 'yup';
import { useRouter, useSearchParams } from 'next/navigation';
import classNames from 'classnames';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';

import { hasPermission } from '@common/function/permissionUtils';
import { updateBrandInfoAPI } from '@lib/api/v2/brand';

import CurateDashboard from '@common/partial/Curate/Activity/CurateDashboard';
import useCurateDashboardData from '@common/partial/Curate/Context/Activity/useCurateDashboardData';
import { useCurateActivity } from '@common/partial/Curate/Context/Activity';
import { useFormik } from 'formik';
import {
	addSocialAPI,
	deleteSocialAPI,
	getOnboardingSIStatusAPI,
	socialImportAPI,
	updateSocialAPI,
} from '@lib/api/social-imports';
import { getHandleChanges, validateHandle } from '@common/function/validation/validateHandle';
import showNotification from '@components/extras/showNotification';
import { useOptionsStore } from '@providers/store';
import { IStatusDataType } from '@type/common/social-import-type';
import { getCommunityListAPI, getSocialDetailsAPI } from './api';
import BuildCommunitiesAlert from './BuildCommunitiesAlert';
import SocialMedia from '../ConsumerBrands/SocialMedia';
// import { useBuildCommunitiesStore } from './store';

interface IBuildCommunities {
	onStepCompleted?: (step: string, grp: string) => void;
	onSuccessStep: () => Promise<void>;
	isStepCompleted: boolean;
	status?: string;
}

interface AddHandleResponse {
	invalid_socials: Array<{ social_id: string }>;
	duplicate_socials: Array<{ social_id: string }>;
}
const BuildCommunities: FC<IBuildCommunities> = ({
	onStepCompleted,
	onSuccessStep,
	isStepCompleted,
	status,
}) => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const brandId = useOptionsStore.getState().brand?.brand_id;

	const { isInitialLoad, loadDashboardData, resetStore } = useCurateDashboardData(status);

	const { communities } = useCurateActivity();

	const isCommunityBuild = communities?.length > 0;

	const [socialDetails, setSocialDetails] = useState<any>(null);

	const [mediaAssetsStatus, setMediaAssetsStatus] = useState<
		'IMPORT' | 'PENDING' | 'FAILED' | 'FINISHED' | null
	>(null);
	const [failedMessage, setFailedMessage] = useState(
		`We couldn't fetch the videos from the provided handle. Please try again with a different handle.`,
	);

	// ----------------------------------
	// Mount: set defaults
	// Unmount: remove params
	// ----------------------------------
	useEffect(() => {
		const params = new URLSearchParams(searchParams.toString());
		let shouldReplace = false;

		// default view
		if (!params.get('view')) {
			params.set('view', 'grid');
			shouldReplace = true;
		}

		// default status
		if (!params.get('status')) {
			params.set('status', 'pending');
			shouldReplace = true;
		}

		if (shouldReplace) {
			router.replace(`?${params.toString()}`, { scroll: false });
		}

		loadDashboardData();

		return () => {
			resetStore();

			// remove params on unmount
			const cleanupParams = new URLSearchParams(window.location.search);
			cleanupParams.delete('view');
			cleanupParams.delete('status');

			const query = cleanupParams.toString();
			router.replace(query ? `?${query}` : '/', {
				scroll: false,
			});
		};

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// ----------------------------------
	// Read params
	// ----------------------------------
	const view = searchParams.get('view') ?? 'grid';

	// ----------------------------------
	// Submit
	// ----------------------------------
	const handleOnSubmit = async () => {
		onStepCompleted?.('TAB_WHITE_LABEL_SETTINGS', 'BRAND_COMMUNITY');

		if (!isStepCompleted) {
			await updateBrandInfoAPI({
				step_to_be_completed: 'brand_community',
			});
		}

		await onSuccessStep();
	};

	const handleUpdate = (updatedHandles: any[]) => {
		if (updatedHandles.length === 0) return [];

		return updatedHandles.map((handle) => {
			const updateSocialPayload = {
				main_brand_id: socialDetails?.brand_socials.brand.brand_id ?? brandId,
				social_id: handle.socialId,
				handle: handle.inputValue,
				platform: handle.value,
			};
			return updateSocialAPI(updateSocialPayload);
		});
	};

	const handleAdd = (addedHandles: any[], addHandleResponse: AddHandleResponse) => {
		if (addedHandles.length === 0) return [];

		return addedHandles.map((handle) => {
			const addSocialPayload = {
				main_brand_id: socialDetails?.brand_socials.brand.brand_id ?? brandId,
				socials: [
					{
						handle: handle.inputValue,
						platform: handle.value,
					},
				],
			};
			return addSocialAPI(addSocialPayload).then((response) => {
				if (response) {
					addHandleResponse.invalid_socials.push(...response.data.invalid_socials);
					addHandleResponse.duplicate_socials.push(...response.data.duplicate_socials);
				}
			});
		});
	};

	const handleDelete = (deletedHandles: any[]) => {
		if (deletedHandles.length === 0) return [];

		const deleteSocialPayload = {
			main_brand_id: socialDetails?.brand_socials.brand.brand_id ?? brandId,
			social_ids: deletedHandles.map((handle) => handle.socialId),
		};
		return [deleteSocialAPI(deleteSocialPayload)];
	};

	const validationSchema = Yup.object({
		handles: Yup.array().of(
			Yup.object().shape({
				value: Yup.string().required('Please select a platform'),
				inputValue: Yup.string()
					.required('This field is required')
					.test(
						'validate-handle',
						'Invalid Social Media Handle',
						function (value, context) {
							const platform = context.parent.value;
							return validateHandle(platform, value);
						},
					),
				socialId: Yup.string(),
			}),
		),
	});

	const formik: any = useFormik({
		initialValues: {
			handles: [{ value: 'youtube', inputValue: '', socialId: '' }],
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: async (values: any) => {
			const initialHandles = socialDetails?.brand_socials.social_data.map((item: any) => ({
				value: item.platform,
				inputValue: item.handle,
				socialId: item.social_id,
			}));
			const currentHandles = values.handles;

			const { addedHandles, updatedHandles, deletedHandles } = getHandleChanges(
				initialHandles ?? [],
				currentHandles,
			);

			const allPromises: Promise<any>[] = [];
			const addHandleResponse: AddHandleResponse = {
				invalid_socials: [],
				duplicate_socials: [],
			};
			allPromises.push(...handleUpdate(updatedHandles));
			allPromises.push(...handleAdd(addedHandles, addHandleResponse));
			allPromises.push(...handleDelete(deletedHandles));

			try {
				await Promise.all(allPromises);
				if (
					addHandleResponse.duplicate_socials.length ||
					addHandleResponse.invalid_socials.length
				) {
					let message;

					if (
						addHandleResponse.duplicate_socials.length &&
						addHandleResponse.invalid_socials.length
					) {
						message =
							'Some handles already exist, and others are currently in use by another brand';
					} else if (addHandleResponse.duplicate_socials.length) {
						message = 'Added handle already exists';
					} else {
						message = 'Added handle is currently in use by another brand';
					}

					setFailedMessage(message);
					setMediaAssetsStatus('FAILED');
					return;
				}

				// eslint-disable-next-line @typescript-eslint/no-use-before-define
				const socialIds = await getSocialDetails();

				const payload = {
					brand_id: socialDetails?.brand_socials.brand.brand_id ?? brandId,
					social_ids: socialIds,
				};

				if (socialIds.length !== 0) {
					setMediaAssetsStatus('PENDING');
					const res = await socialImportAPI(payload);
					if (res.code === 200) {
						setMediaAssetsStatus('PENDING');
						handleOnSubmit();
					}
				}
			} catch (error) {
				setMediaAssetsStatus('FAILED');
			}
		},
	});

	const getSocialDetails = useCallback(() => {
		return getSocialDetailsAPI()
			.then((data) => {
				if (data.code === 200) {
					const socials = data.data.brand_socials.social_data;
					if (socials.length > 0) {
						const initialHandles = socials.map((item: any) => ({
							value: item.platform,
							inputValue: item.handle,
							socialId: item.social_id,
						}));
						formik.setValues({
							handles: initialHandles,
						});
						setSocialDetails(data.data);
						const socialIds = initialHandles.map((handle: any) => handle.socialId);
						return socialIds;
					}
				}
				return [];
			})
			.catch(() => {
				return [];
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [setSocialDetails]);

	const getStatus = useCallback(() => {
		setSocialDetails(null);
		getOnboardingSIStatusAPI()
			.then((response: IStatusDataType) => {
				if (response.data.status === 'completed') {
					getCommunityListAPI({ statusFilter: 'all' }).then((res) => {
						if (res) {
							setMediaAssetsStatus('FINISHED');
							// setCommunityList(res);
						}
						if (res?.length === 0) {
							setMediaAssetsStatus('FAILED');
						}
					});
				} else if (response.data.status === 'failed') {
					setMediaAssetsStatus('FAILED');
				} else if (
					response.data.status === 'processing' ||
					response.data.status === 'pending'
				) {
					setMediaAssetsStatus('PENDING');
				} else {
					setMediaAssetsStatus('IMPORT');
				}
				getSocialDetails();
			})
			.catch((error: any) => {
				if (error.response.data.code === 1404 || error.response.data.code === 1410) {
					setMediaAssetsStatus('IMPORT');
				} else {
					showNotification(
						'Oops, something went wrong!',
						'Failed to get social-import status',
					);
				}
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [brandId, getSocialDetails]);

	useEffect(() => {
		getStatus();
	}, [getStatus]);

	return (
		<Card stretch className='mb-0'>
			<CardHeader className='pb-0'>
				<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
					<Icon icon='LocalLibrary' color='primary' size='3x' className='fs-1' />
					<div>
						<p className='small text-gray-600 fw-lighter mb-2'>Step 1 of 4</p>
						<h4 className='fw-semibold text-gray-900'>
							{isCommunityBuild ? 'Publish your community' : 'Build your community'}
						</h4>
						<p className='mb-0 fw-lighter text-gray-700'>
							{isCommunityBuild
								? 'Review and approve the posts to publish them within your community.'
								: 'Genuin AI will automatically create your community by importing videos from your social media while maintaining all your linkouts.'}
						</p>
					</div>
				</div>
			</CardHeader>

			<CardBody isScrollable className='h-100'>
				{/* {isInitialLoad.current ? (
					<div className='w-100 h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<CurateDashboard
						defaultView={view}
						sourcePage='import-video'
						refetchDashboardData={async () => {
							await loadDashboardData(true);
						}}
						kind='onBoard'
					/>
				)} */}
				{mediaAssetsStatus === null || isInitialLoad.current ? (
					<div className='d-flex justify-content-center align-items-center w-100 h-100'>
						<Spinner color='primary' />
					</div>
				) : (
					// eslint-disable-next-line react/jsx-no-useless-fragment
					<>
						{mediaAssetsStatus === 'FINISHED' ? (
							<CurateDashboard
								defaultView={view}
								sourcePage='import-video'
								refetchDashboardData={async () => {
									await loadDashboardData(true);
								}}
								kind='onBoard'
							/>
						) : (
							<>
								<div className='row position-relative'>
									{mediaAssetsStatus === 'PENDING' && (
										<BuildCommunitiesAlert kind='processing' />
									)}
									<SocialMedia
										formik={formik}
										onSetDeleteSocialIds={() => {}}
										isEntireSocialDisabled={mediaAssetsStatus === 'PENDING'}
										permissions='activity'
									/>

									<div
										className='col-auto position-absolute bottom-0 end-0'
										style={{
											zIndex: 99,
										}}>
										<Button
											color='primary'
											className={classNames('px-4', {
												'fw-semibold': mediaAssetsStatus === 'PENDING',
											})}
											rounded={1}
											onClick={formik.handleSubmit}
											isLink={mediaAssetsStatus === 'PENDING'}
											isDisable={
												!(formik.isValid && formik.dirty) ||
												mediaAssetsStatus === 'PENDING'
											}>
											{mediaAssetsStatus === 'PENDING' && (
												<Spinner isSmall inButton color='primary' />
											)}
											{mediaAssetsStatus === 'PENDING'
												? 'Importing videos...'
												: 'Import'}
										</Button>
									</div>
								</div>
								<div className='col-12 mt-4'>
									{mediaAssetsStatus === 'FAILED' && (
										<div className='mt-3'>
											<BuildCommunitiesAlert
												kind='failed'
												failedMessage={failedMessage}
											/>
										</div>
									)}
								</div>
							</>
						)}
					</>
				)}
			</CardBody>

			<div className='px-4'>
				<hr className='my-0 text-gray-300 opacity-50' />
			</div>

			<CardFooter className='min-h-auto'>
				<CardFooterRight>
					<Button
						type='submit'
						color='primary'
						onClick={handleOnSubmit}
						isDisable={!hasPermission('activity', ['create', 'edit'])}>
						Continue
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default BuildCommunities;
