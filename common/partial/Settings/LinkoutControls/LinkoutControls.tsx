'use client';

import { useEffect, useMemo, useState } from 'react';
import { Formik } from 'formik';
import Card, { CardBody, CardFooter } from '@components/bootstrap/Card';
import { hasPermission } from '@common/function/permissionUtils';
import Alert from '@components/bootstrap/Alert';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { getLinkoutControlsAPI, updateLinkoutControlsAPI } from '@lib/api/v2/settings';
import { unflattenObject } from '@common/function/formikUtils';
import { TFormData } from './types';
import { LinkoutDelay, LinkRedirection, LinkStyle, LinkSourcePref } from './Forms';
import CommonHeaderSection from '../PlayerControls/CommonHeaderSection';
import LinkoutControlsInitialLoader from './InitialLoader';
import PrototypePreview from '../GuidedOnboardingControls/PrototypePreview';
import DesktopPreview from '../PlayerControls/DesktopPreview';
import { createConfig, TActionType } from './helpers';

const Divider = () => {
	return (
		<div className='col-12'>
			<div className='border border-1' />
		</div>
	);
};

export const LinkoutControls = () => {
	const [type, setType] = useState<'mobile' | 'web'>('web');
	const [linkoutControls, setLinkoutControls] = useState<TFormData | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [actionType, setActionType] = useState<TActionType>('default' as TActionType);

	const DEFAULT_FIELD_NAME = useMemo(() => {
		return type === 'web' ? 'environments.web' : 'environments.app';
	}, [type]);

	const fetchLinkoutControls = async () => {
		setIsLoading(true);
		try {
			const { code, data } = await getLinkoutControlsAPI();
			if (code === 200 && data) {
				const formattedData: TFormData = {
					environments: {
						web: {
							linkout_delay: {
								appear_after: data.web_configs?.linkout_delay?.appear_after ?? 1,
								type: data.web_configs?.linkout_delay?.type ?? 1,
							},
							style: {
								show_arrow: data.web_configs?.cta_config?.show_arrow_icon ?? true,
								corner_radius: data.web_configs?.cta_config?.button_radius ?? 20,
								button_color:
									data.web_configs?.cta_config?.button_color ?? '#0052E2',
								button_text_color:
									data.web_configs?.cta_config?.text_color ?? '#FFFFFF',
							},
							linkouts_inappbrowser: data.web_configs?.linkouts_inappbrowser
								? 'inApp'
								: 'external',
							linkout_source_preference:
								data.web_configs?.linkout_source_preference ??
								'any_relevant_open_web_domains',
						},
						app: {
							linkout_delay: {
								appear_after: data.mobile_configs?.linkout_delay?.appear_after ?? 1,
								type: data.mobile_configs?.linkout_delay?.type ?? 1,
							},
							style: {
								show_arrow:
									data.mobile_configs?.cta_config?.show_arrow_icon ?? true,
								corner_radius: data.mobile_configs?.cta_config?.button_radius ?? 20,
								button_color:
									data.mobile_configs?.cta_config?.button_color ?? '#0052E2',
								button_text_color:
									data.mobile_configs?.cta_config?.text_color ?? '#FFFFFF',
							},
							linkouts_inappbrowser: data.mobile_configs?.linkouts_inappbrowser
								? 'inApp'
								: 'external',
							linkout_source_preference:
								data.mobile_configs?.linkout_source_preference ??
								'any_relevant_open_web_domains',
						},
					},
				};
				setLinkoutControls(formattedData);
			} else {
				console.error('Invalid API response:', { code, data });
			}
		} catch (error) {
			console.error('Error fetching linkout controls:', error);
			showNotification('Error', 'Failed to fetch linkout controls');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchLinkoutControls();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleSubmit = async (values: TFormData, { setSubmitting, setErrors }: any) => {
		try {
			// Validate that at least one linkout source preference is selected for each environment
			const errors: any = {};
			if (!values.environments.web.linkout_source_preference) {
				errors.environments = {
					...errors.environments,
					web: {
						linkout_source_preference:
							'Please select at least one linkout source preference.',
					},
				};
			}
			if (!values.environments.app.linkout_source_preference) {
				errors.environments = {
					...errors.environments,
					app: {
						linkout_source_preference:
							'Please select at least one linkout source preference.',
					},
				};
			}

			if (Object.keys(errors).length > 0) {
				setErrors(errors);
				setSubmitting(false);
				return;
			}

			// Transform form data to API format
			const apiPayload = {
				web_configs: {
					linkout_delay: {
						type: values.environments.web.linkout_delay.type,
						appear_after: values.environments.web.linkout_delay.appear_after,
					},
					cta_config: {
						text_color: values.environments.web.style.button_text_color,
						show_arrow_icon: values.environments.web.style.show_arrow,
						button_radius: values.environments.web.style.corner_radius,
						button_color: values.environments.web.style.button_color,
					},
					linkout_source_preference:
						values.environments.web.linkout_source_preference ||
						'any_relevant_open_web_domains',
					linkouts_inappbrowser:
						values.environments.web.linkouts_inappbrowser === 'inApp',
				},
				mobile_configs: {
					linkout_delay: {
						type: values.environments.app.linkout_delay.type,
						appear_after: values.environments.app.linkout_delay.appear_after,
					},
					cta_config: {
						text_color: values.environments.app.style.button_text_color,
						show_arrow_icon: values.environments.app.style.show_arrow,
						button_radius: values.environments.app.style.corner_radius,
						button_color: values.environments.app.style.button_color,
					},
					linkout_source_preference:
						values.environments.app.linkout_source_preference ||
						'any_relevant_open_web_domains',
					linkouts_inappbrowser:
						values.environments.app.linkouts_inappbrowser === 'inApp',
				},
			};

			const response = await updateLinkoutControlsAPI(apiPayload);

			if (response.code === 200) {
				showNotification('Success', 'Linkout controls updated successfully');
				await fetchLinkoutControls();
			} else {
				showNotification('Error', response.message || 'Failed to update linkout controls');
			}
		} catch (error: any) {
			showNotification('Error', error?.message || 'Failed to update linkout controls');
		} finally {
			setSubmitting(false);
		}
	};

	if (isLoading || !linkoutControls) {
		return <LinkoutControlsInitialLoader />;
	}

	return (
		<Formik initialValues={linkoutControls} onSubmit={handleSubmit} enableReinitialize>
			{(formik) => (
				<div className='row'>
					<div className='col-6'>
						<Card stretch className='rounded-1 p-5'>
							{type === 'mobile' ? (
								<PrototypePreview action={actionType} type='linkout-controls' />
							) : (
								<DesktopPreview
									params={JSON.stringify({
										...unflattenObject(createConfig(formik?.values)),
									})}
								/>
							)}
						</Card>
					</div>
					<div className='col-6'>
						<Card stretch className='rounded-1'>
							<CommonHeaderSection
								title='Linkout Controls'
								type={type}
								isChangesInForm={formik.dirty}
								onTypeSwitch={setType}
								onResetForm={formik.resetForm}
							/>

							<CardBody isScrollable className='pt-0'>
								<div className='row g-4'>
									<LinkSourcePref fieldName={DEFAULT_FIELD_NAME} />
									<Divider />
									<LinkStyle fieldName={DEFAULT_FIELD_NAME} />
									<Divider />
									<LinkoutDelay
										fieldName={DEFAULT_FIELD_NAME}
										platformType={type}
										setActionType={setActionType}
									/>
									<Divider />
									<LinkRedirection
										fieldName={DEFAULT_FIELD_NAME}
										setActionType={setActionType}
									/>
								</div>
							</CardBody>
							<CardFooter className='d-flex justify-content-between align-items-center gap-3'>
								<Alert className='border-radius-8 small bg-light-100 border border-light border-1 fw-medium text-gray-700 mb-0 flex-grow-1'>
									Changes may take up to 15 minutes to reflect on your embeds for
									end users.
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
									}
									type='submit'>
									{formik.isSubmitting && <Spinner isSmall inButton />}
									Save
								</Button>
							</CardFooter>
						</Card>
					</div>
				</div>
			)}
		</Formik>
	);
};
