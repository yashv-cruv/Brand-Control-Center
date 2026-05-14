import { useFormik } from 'formik';
import { useState } from 'react';
import Card, { CardBody, CardFooter } from '@components/bootstrap/Card';
import showNotification from '@components/extras/showNotification';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { updatePlayerControlsAPI } from '@lib/api/v2/settings';
import { unflattenObject } from '@common/function/formikUtils';
import { hasPermission } from '@common/function/permissionUtils';
import Alert from '@components/bootstrap/Alert';
import VideoAspectRatioForm from './VideoAspectRatioForm';
import InFeedReactionForm from './InFeedReactionForm';
import VideoAutoplayForm from './VideoAutoplayForm';
import VideoPlayInFeedForm from './VideoPlayInFeedForm';
import TapBehaviorForm from './TapBehaviorForm';
import { createConfig, TActionType, validationSchema } from './helpers';
import CommonHeaderSection from './CommonHeaderSection';
import { IPlayerControls } from './types';
import DesktopPreview from './DesktopPreview';
import PrototypePreview from '../GuidedOnboardingControls/PrototypePreview';
import ShareCaptionsForm from './ShareCaptionForm';
import PlaybackSpeedEnableForm from './PlaybackSpeedEnableForm';
import ResumePlayback from './ResumePlayback';

const Divider = () => {
	return (
		<div className='col-12'>
			<div className='border border-1' />
		</div>
	);
};

const PlayerControls = ({ web, mobile, reactionType, onSaveSuccess }: IPlayerControls) => {
	const initialPreview = mobile?.video_autoplay__type
		? `video_autoplay__type__${mobile?.video_autoplay__type}`
		: 'default';

	const [type, setType] = useState<'mobile' | 'web'>('mobile');
	const [actionType, setActionType] = useState<TActionType>(initialPreview as TActionType);

	const formik = useFormik({
		initialValues: {
			...(type === 'mobile' ? mobile : web),
			reaction_type: reactionType ?? 'spark',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const config = createConfig(values);
			const isMobile = type === 'mobile';
			// Always set is_start_with_sound to false for Web
			if (!isMobile) {
				config.is_start_with_sound = false;
			}

			const payload = {
				reaction_type: values.reaction_type,
				[isMobile ? 'mobile_configs' : 'web_configs']: { ...unflattenObject(config) },
			};
			updatePlayerControlsAPI(unflattenObject(payload))
				.then(async ({ code }) => {
					if (code === 200) {
						await onSaveSuccess();
						showNotification('Success!', 'Settings updated successfully.');
						// track('RedirectionPreferenceUpdated', { type: values?.linkOut });
					}
				})
				.catch(() => showNotification('Error!', 'Oops, Something went wrong!'))
				.finally(() => setSubmitting(false));
		},
	});

	return (
		<div className='row'>
			<div className='col-6'>
				<Card stretch className='rounded-1 p-5'>
					{type === 'mobile' ? (
						<PrototypePreview action={actionType} type='player-controls' />
					) : (
						<DesktopPreview
							params={JSON.stringify({
								...unflattenObject(createConfig(formik?.values)),
								reaction_type: formik?.values?.reaction_type,
							})}
						/>
					)}
				</Card>
			</div>

			<div className='col-6'>
				<Card stretch className='rounded-1'>
					<CommonHeaderSection
						title='Player & Feed Controls'
						type={type}
						isChangesInForm={formik.dirty}
						onTypeSwitch={setType}
						onResetForm={formik.resetForm}
					/>

					<CardBody isScrollable className='pt-0'>
						<div className='row g-4'>
							{/* Forms */}
							<VideoAspectRatioForm formik={formik} />
							<Divider />
							<VideoAutoplayForm
								formik={formik}
								type={type}
								setActionType={setActionType}
							/>
							<Divider />
							<VideoPlayInFeedForm formik={formik} setActionType={setActionType} />

							<Divider />
							<ResumePlayback formik={formik} />

							<Divider />
							<TapBehaviorForm
								formik={formik}
								type={type}
								setActionType={setActionType}
							/>
							<Divider />

							<InFeedReactionForm
								formik={formik}
								setActionType={(action) => setActionType(action as TActionType)}
							/>

							<Divider />
							<PlaybackSpeedEnableForm formik={formik} />

							<Divider />
							<ShareCaptionsForm formik={formik} />
						</div>
					</CardBody>
					<CardFooter className='d-flex justify-content-between align-items-center gap-3'>
						<Alert className='border-radius-8 small bg-light-100 border border-light border-1 fw-medium text-gray-700 mb-0 flex-grow-1'>
							Changes may take up to 15 minutes to reflect on your embeds for end
							users.
						</Alert>
						<Button
							color='primary'
							onClick={formik.handleSubmit}
							className='flex-shrink-0 d-flex align-items-center gap-2'
							isDisable={
								formik.isSubmitting ||
								!formik.dirty ||
								!formik.isValid ||
								!hasPermission('player_controls', ['create', 'edit'])
							}>
							{formik.isSubmitting && <Spinner isSmall inButton />}
							Save
						</Button>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
};

export default PlayerControls;
