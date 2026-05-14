import React, { FC, useState } from 'react';
import * as Yup from 'yup';
import { FormikProps, useFormik } from 'formik';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { CustomizeFormValues } from '@common/partial/AdCreative/type';
import { updateAdCreativeAPI } from '@lib/api/adCreative';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import AdCreativeCode from './AdCreativeCode';
import CustomizePreview from './Preview';
import CustomizeOptions from './CustomizeOptions';
import { useAdCreativeStore } from '../store';
import { dashboardPagesMenu } from '../../../../menu';

interface ICustomize {
	kind?: string;
	selectedDetail?: any;
}

const Customize: FC<ICustomize> = ({ kind, selectedDetail }) => {
	const { track } = useRudderEvents();
	const router = useBrandRouter();

	const { additionalDetails, selectedDetails } = useAdCreativeStore();
	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [payloadState, setPayloadState] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [adReelSize, setAdReelSize] = useState('');

	const formik: FormikProps<CustomizeFormValues> = useFormik<CustomizeFormValues>({
		initialValues: {
			adName: (selectedDetails?.name || selectedDetail?.name) ?? 'Ad 1',
			gtmi: (selectedDetails?.gtm_id || selectedDetail?.gtm_id) ?? '',
			size: '300×600',
			buttonDelay: (selectedDetails?.delay || selectedDetail?.delay) ?? 3,
			redirectToProfile:
				(selectedDetails?.disable_profile_redirect ||
					selectedDetail?.disable_profile_redirect) ??
				true,
			enableEngagementTools:
				(selectedDetails?.enable_engagement_tools ||
					selectedDetail?.enable_engagement_tools) ??
				true,
			autoplayVideo: (selectedDetails?.auto_swipe || selectedDetail?.auto_swipe) ?? true,
		},
		validationSchema: Yup.object({
			adName: Yup.string(),
			gtmi: Yup.string(),
			size: Yup.string(),
			buttonDelay: Yup.string(),
			redirectToProfile: Yup.boolean(),
			enableEngagementTools: Yup.boolean(),
			autoplayVideo: Yup.boolean(),
		}),
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			const payload = {
				gtm_id: values?.gtmi,
				delay: values?.buttonDelay,
				disable_profile_redirect: values?.redirectToProfile,
				enable_engagement_tools: values?.enableEngagementTools,
				auto_swipe: values?.autoplayVideo,
				name: values?.adName,
				videos: additionalDetails,
			};
			setPayloadState(payload);
			setAdReelSize(values?.size);
		},
	});

	const SaveAndUpdateEdit = () => {
		const payload = {
			adCreative_id: selectedDetails?._id || selectedDetail?._id || router.query?.id,
			status:
				kind === 'update'
					? selectedDetails?.status === 1 || selectedDetail?.status === 1
						? 'activate'
						: 'deactivate'
					: 'activate',
			delay: formik?.values?.buttonDelay ?? 3,
			disable_profile_redirect: formik?.values?.redirectToProfile ?? true,
			enable_engagement_tools: formik?.values?.enableEngagementTools ?? true,
			auto_swipe: formik?.values?.autoplayVideo ?? true,
			name: formik?.values?.adName,
			...(formik?.values?.gtmi && { gtm_id: formik?.values?.gtmi }),
			...(additionalDetails?.length > 0 && { videos: additionalDetails }),
		};
		setPayloadState(payload);
		setIsLoading(true);
		updateAdCreativeAPI(payload)
			.then((res: any) => {
				if (res.code === 200) {
					showNotification('Success', 'Ad creative updated successfully!');
					// setIsViewEmbedCode(true);
					track('AdCreativesEdited', {
						post_count: payloadState.videos.length,
						post_title: payloadState.name,
						videos: payloadState.videos,
					});
				}
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => setIsLoading(false));
	};

	const videoId = selectedDetails?._id || selectedDetail?._id || router?.query?.id;

	return (
		<>
			<AdCreativeCode
				isOpen={modalStatus}
				setIsOpen={setModalStatus}
				formik={formik}
				adCreativeId={router?.query?.id as string}
			/>
			<Card className='h-100 shadow-lg rounded-4'>
				<CardHeader borderSize={1}>
					<div className='col-6'>
						<InputGroup isWrap>
							<InputGroupText className='text-gray-600 fw-medium'>
								Ad Name
							</InputGroupText>
							<Input
								id='adName'
								type='text'
								className='text-gray-900 fw-medium'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.adName}
								isValid={formik.isValid}
								isTouched={formik.touched.adName}
								invalidFeedback={formik.errors.adName}
								placeholder='Ad 1'
							/>
						</InputGroup>
					</div>
					{kind === 'update' && (
						<div className='col-6 text-end'>
							<Button
								isLight
								color='primary'
								className='px-3'
								tag='a'
								to={router.generatePath(
									dashboardPagesMenu.grow.subMenu.editPosts.path,
									{ videoId },
								)}
								// to={`/grow/off-site/edit-posts?videoId=${videoId}`}
							>
								Edit Posts
							</Button>
						</div>
					)}
				</CardHeader>
				<CardBody isScrollable className='p-0'>
					<div className='row h-100 m-0'>
						<div className='col-8  border-end pt-3'>
							<CustomizePreview
								tagId={videoId}
								parameters={payloadState}
								size={adReelSize}
							/>
						</div>
						<div className='col-4 p-4'>
							<CustomizeOptions formik={formik} />
						</div>
					</div>
				</CardBody>
				<CardFooter className='border-top'>
					<CardFooterRight>
						<Button
							type='button'
							color='primary'
							isLight
							className='px-3'
							onClick={() => {
								setModalStatus(true);
							}}>
							View Code
						</Button>
						<Button
							isDisable={isLoading}
							type='submit'
							color='primary'
							className='px-3'
							onClick={SaveAndUpdateEdit}>
							{isLoading && <Spinner isSmall className='me-2' />}
							Save and Update
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default Customize;
