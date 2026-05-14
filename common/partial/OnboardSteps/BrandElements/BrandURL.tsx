import { hasPermission } from '@common/function/permissionUtils';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import { fetchBrandDataAPI } from '@lib/api/onbordingstep';
import { useOptionsStore } from '@providers/store';
import { useFormik } from 'formik';
import { useSearchParams } from 'next/navigation';
import PropTypes from 'prop-types';
import { FC, useEffect, useState } from 'react';
import * as Yup from 'yup';

interface BrandURLProps {
	websiteURL?: string;
	onIsLoading?: (loading: boolean) => void;
	onWebsiteUrl?: (url: string | undefined) => void;
	onCLickButton: (click: boolean) => void;
	onResponse: (res: boolean) => void;
	brandInfo: (data: any) => void;
}

// URL Validation Schema (shared between both modes)
const validationSchemaURL = Yup.object({
	url: Yup.string()
		.required("You'll need to enter a URL.")
		.matches(
			/^(https?:\/\/)?([\w-]+(?:\.[\w-]+)*)(:\d+)?(\/\S*)?$/,
			'Sorry, but this URL is invalid.',
		)
		.min(3, 'URL must have at least 3 characters.'),
});

// Legacy component using fetchBrandDataAPI
const BrandURLLegacy: FC<BrandURLProps> = ({
	websiteURL,
	onIsLoading,
	onWebsiteUrl,
	onCLickButton,
	onResponse,
	brandInfo,
}) => {
	const [isLoading, setIsLoading] = useState(false);

	const formikUrl = useFormik({
		initialValues: {
			url: '',
		},
		validationSchema: validationSchemaURL,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: async ({ url }) => {
			let normalizedUrl = url.trim();
			if (!normalizedUrl.match(/^https?:\/\//)) {
				normalizedUrl = `http://${normalizedUrl}`;
			}
			const payload = {
				url: normalizedUrl,
			};
			if (onIsLoading) onIsLoading(true);
			if (onCLickButton) onCLickButton(true);
			if (onWebsiteUrl) onWebsiteUrl(normalizedUrl);

			setIsLoading(true);
			try {
				const res = await fetchBrandDataAPI(payload);
				if (!res.data) return;

				if (onResponse) onResponse(true);

				brandInfo(res.data);
			} catch (error) {
				console.error('FETCH METADATA ERROR::', error);
				if (onResponse) onResponse(true);
				formikUrl.setErrors({ url: 'Sorry, but this URL is invalid.' });
			} finally {
				if (onIsLoading) onIsLoading(false);
			}
		},
	});

	useEffect(() => {
		formikUrl.setFieldValue('url', websiteURL);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [websiteURL]);

	return (
		<form onSubmit={formikUrl.handleSubmit}>
			<div className='row mb-2'>
				<div className='col'>
					<FormGroup id='url'>
						<Input
							type='text'
							onChange={formikUrl.handleChange}
							onBlur={formikUrl.handleBlur}
							value={formikUrl.values.url}
							isValid={formikUrl.isValid}
							isTouched={formikUrl.touched.url}
							invalidFeedback={formikUrl.errors.url}
							validFeedback='Looks good!'
							placeholder='brand-website.com'
							disabled={isLoading}
						/>
					</FormGroup>
				</div>
				<div className='col-auto'>
					{isLoading ? (
						<Button isLink color='primary' isDisable={isLoading} className='fw-light'>
							<Spinner isSmall className='me-2' /> Importing assets...
						</Button>
					) : (
						<Button
							type='submit'
							color='primary'
							className='px-4'
							isDisable={
								!formikUrl.isValid && !hasPermission('brand_assets', 'create')
							}>
							Continue
						</Button>
					)}
				</div>
			</div>
			<div className='row'>
				<div className='col-12'>
					<small className='text-gray-700'>
						By continuing, Genuin AI will import your brand assets from your website.
					</small>
				</div>
			</div>
		</form>
	);
};

// GenAI component using Maya orchestration
const BrandURLGenAI: FC<BrandURLProps> = ({
	websiteURL,
	onIsLoading,
	onWebsiteUrl,
	onCLickButton,
	onResponse,
	brandInfo,
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const [showVideo, setShowVideo] = useState(false);
	const { brand, user } = useOptionsStore();

	const checkOnboardingStatus = async (brandId: string) => {
		const response = await fetch(
			`${process.env.NEXT_PUBLIC_MAYA_URL}/api/v1/maya/onboarding_status?brand_id=${brandId}`,
		);
		if (!response.ok) throw new Error(`Status check failed: ${response.status}`);
		return response.json();
	};

	const startChatSession = async (payload: {
		brand_id: number;
		message: string;
		agent_id: string;
		user_id: string;
		is_onboarding: boolean;
		brand_url: string;
	}) => {
		const response = await fetch(`${process.env.NEXT_PUBLIC_MAYA_URL}/api/v1/maya/chat/start`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});
		if (!response.ok) throw new Error(`Start session failed: ${response.status}`);
		return response.json();
	};

	const streamChatSession = async (sessionId: string) => {
		const response = await fetch(
			`${process.env.NEXT_PUBLIC_MAYA_URL}/api/v1/maya/chat/stream/${sessionId}`,
			{ headers: { Accept: 'text/event-stream' } },
		);
		if (!response.ok) throw new Error(`Stream failed: ${response.status}`);
		const reader = response.body?.getReader();
		if (reader) {
			while (true) {
				const { done } = await reader.read();
				if (done) break;
			}
		}
	};

	const emitGenaiMessages = (brandUrl: string) => {
		const prompts = [
			`Gather brand assets from ${brandUrl}`,
			`Generate brand categories, topics, and keywords for ${brand?.name} from ${brandUrl} to personalize a brand feed.`,
			`Generate brand guidelines for ${brand?.name} from ${brandUrl} to ensure consistent brand messaging.`,
			`Generate a brand persona of mission, vision, values, policies, procedures, working conditions, code of conduct/behavioral expectations, do's, and don'ts for ${brand?.name} from ${brandUrl}.`,
			`Gather social media handles for ${brand?.name} from ${brandUrl}.`,
			`Generate a brand type for ${brand?.name} from ${brandUrl}.`,
			`Generate and fetch consumer brands for ${brand?.name} from ${brandUrl}.`,
		];
		prompts.forEach((prompt) => {
			window.dispatchEvent(
				new CustomEvent('genai:message', {
					detail: {
						message: prompt,
						agent_id: process.env.NEXT_PUBLIC_CONTENT_STRATEGIST_ID,
					},
				}),
			);
		});
	};

	const formikUrl = useFormik({
		initialValues: {
			url: '',
		},
		validationSchema: validationSchemaURL,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: async ({ url }) => {
			let normalizedUrl = url.trim();
			if (!normalizedUrl.match(/^https?:\/\//)) {
				normalizedUrl = `http://${normalizedUrl}`;
			}

			if (onIsLoading) onIsLoading(true);
			if (onCLickButton) onCLickButton(true);
			if (onWebsiteUrl) onWebsiteUrl(normalizedUrl);

			setIsLoading(true);
			setShowVideo(true);

			try {
				const startResponse = await startChatSession({
					brand_id: brand?.brand_id ?? 0,
					message: `Onboard ${brand?.name} (${normalizedUrl}) with brand id ${brand?.brand_id}`,
					agent_id: 'maya',
					user_id: user?.user_id ?? '',
					is_onboarding: true,
					brand_url: normalizedUrl,
				});

				await streamChatSession(startResponse.data.session_id);

				emitGenaiMessages(normalizedUrl);
			} catch (error) {
				console.error('Maya Chat API Error:', error);
				formikUrl.setErrors({ url: 'Sorry, something went wrong. Please try again.' });
			} finally {
				setIsLoading(false);
			}
		},
	});

	useEffect(() => {
		let isMounted = true;

		const initOnboarding = async () => {
			if (!brand?.brand_id) return;

			try {
				const { data } = await checkOnboardingStatus(String(brand.brand_id));

				if (!isMounted) return;

				if (data.brand_url) {
					formikUrl.setFieldValue('url', data.brand_url);
					if (onWebsiteUrl) onWebsiteUrl(data.brand_url);
				}

				if (data.onboarded) {
					emitGenaiMessages(data.brand_url);
				} else if (data.session_id) {
					setIsLoading(true);
					setShowVideo(true);
					if (onIsLoading) onIsLoading(true);
					if (onCLickButton) onCLickButton(true);

					await streamChatSession(data.session_id);

					if (!isMounted) return;

					emitGenaiMessages(data.brand_url);
					setIsLoading(false);
				}
			} catch (error) {
				if (isMounted) {
					console.error('Onboarding status check failed:', error);
				}
			}
		};

		const timeoutId = setTimeout(() => {
			if (isMounted) {
				initOnboarding();
			}
		}, 1000);

		return () => {
			isMounted = false;
			clearTimeout(timeoutId);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [brand?.brand_id]);

	useEffect(() => {
		if (websiteURL && !formikUrl.values.url) {
			formikUrl.setFieldValue('url', websiteURL);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [websiteURL]);

	return (
		<>
			<form onSubmit={formikUrl.handleSubmit}>
				<div className='row mb-2'>
					<div className='col'>
						<FormGroup id='url'>
							<Input
								type='text'
								onChange={formikUrl.handleChange}
								onBlur={formikUrl.handleBlur}
								value={formikUrl.values.url}
								isValid={formikUrl.isValid}
								isTouched={formikUrl.touched.url}
								invalidFeedback={formikUrl.errors.url}
								validFeedback='Looks good!'
								placeholder='brand-website.com'
								disabled={isLoading}
							/>
						</FormGroup>
					</div>
					<div className='col-auto'>
						{isLoading ? (
							<Button
								isLink
								color='primary'
								isDisable={isLoading}
								className='fw-light'>
								<Spinner isSmall className='me-2' /> Importing assets...
							</Button>
						) : (
							<Button
								type='submit'
								color='primary'
								className='px-4'
								isDisable={
									!formikUrl.isValid && !hasPermission('brand_assets', 'create')
								}>
								Continue
							</Button>
						)}
					</div>
				</div>
				<div className='row'>
					<div className='col-12'>
						<small className='text-gray-700'>
							By continuing, Genuin AI will import your brand assets from your
							website.
						</small>
					</div>
				</div>
			</form>
			{showVideo && (
				<div
					className='mt-4'
					style={{
						width: '100%',
						aspectRatio: '16/9',
						borderRadius: '8px',
						overflow: 'hidden',
					}}>
					<iframe
						width='100%'
						height='100%'
						src='https://www.youtube.com/embed/g9q2RPDxJWQ?autoplay=1&mute=1&loop=1&playlist=g9q2RPDxJWQ&rel=0&modestbranding=1&controls=0'
						title='Brand Onboarding Video'
						frameBorder='0'
						allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
						allowFullScreen
					/>
				</div>
			)}
		</>
	);
};

// Main component that switches between Legacy and GenAI based on query param
const BrandURL: FC<BrandURLProps> = (props) => {
	const searchParams = useSearchParams();
	const isGenAIMode = searchParams.get('onboard') === 'genai';

	if (isGenAIMode) {
		return <BrandURLGenAI {...props} />;
	}

	return <BrandURLLegacy {...props} />;
};

BrandURL.propTypes = {
	onIsLoading: PropTypes.func,
	onWebsiteUrl: PropTypes.func,
};

export default BrandURL;
