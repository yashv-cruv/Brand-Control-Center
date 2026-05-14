import React, { FC, useEffect, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Label from '@components/bootstrap/forms/Label';
import Spinner from '@components/bootstrap/Spinner';
import BrandProfileImage from '@components/BrandProfileImage';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import {
	checkBrandUpgradeAPI,
	subdomainSuggestionAPI,
	validateSubdomainAPI,
} from '@lib/api/onbording';
import { errorMessages } from '../../../public/locales/errors';
import useDebounce from '../../../hooks/useDebounce';
import { debounce } from '../../../helpers/helpers';

interface ISetupBrandProfile {
	onSetStep(val: number): void;
	onFormDetails(details: { logo: any; name: string; subdomain: string; userName: string }): void;
	isModalOpenSignup?: boolean;
	fromUsername?: string | null;
}

type TFormValues = {
	name: string;
	subdomain: string;
};

const useStyles = createUseStyles({
	subDomainLoader: ({ theme }: any) => ({
		top: '37px',
		right: theme.right,
	}),
});

const verifyDomain = debounce(({ setIsDomainLoading, domainName, setSubDomainName, formik }) => {
	if (domainName && domainName.length >= 3) {
		setIsDomainLoading(true);
		validateSubdomainAPI(domainName)
			.then((res) => {
				if (res.data.is_valid) {
					setSubDomainName(res.data.sub_domain);
					formik.setFieldValue('subdomain', res.data.sub_domain);
				} else {
					formik.setFieldError('subdomain', 'Preferred URL is not valid');
					formik.setFieldTouched('subdomain', true);
				}
				setIsDomainLoading(false);
			})
			.catch((error) => {
				if (error?.response?.data?.code === '1002') {
					formik.setFieldError('subdomain', errorMessages['1002']);
					formik.setFieldTouched('subdomain', true);
				}
				setIsDomainLoading(false);
			});
	}
}, 300);

const SetupBrandProfile: FC<ISetupBrandProfile> = ({
	onSetStep,
	onFormDetails,
	isModalOpenSignup,
	fromUsername,
}) => {
	// Get domain
	const subdomainURL: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	const theme = { theme: { right: subdomainURL === '.qa.begenuin.com' ? 160 : 136 } };

	const classes = useStyles(theme);

	const [profileFile, setProfileFile] = useState();
	const [domainName, setDomainName] = useState<string>('');
	const [isDomainLoading, setIsDomainLoading] = useState<boolean>(false);
	const [subDomainName, setSubDomainName] = useState('');
	const [isCbBrandValidating, setIsCbBrandValidating] = useState(false);
	const [brandNameInputVal, setBrandNameInputVal] = useState('');
	const [activeController, setActiveController] = useState<AbortController | null>(null);

	const checkCbToBrandUpgrade = (subdomain: string) => {
		const payload = {
			params: {
				subdomain,
				cb_username: fromUsername,
			},
		};
		setIsCbBrandValidating(true);
		checkBrandUpgradeAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					onSetStep(5);
				}
				if (data.code === '1021') {
					onSetStep(3);
				}
			})
			.catch((error: any) => console.error('CHECK CB TO BRAND UPGRADE ERROR:', error))
			.finally(() => setIsCbBrandValidating(false));
	};

	// Form validation
	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			.min(3, 'Brand name must be between 3 to 50 characters.')
			.max(50, 'Brand name must be between 3 to 50 characters.'),
		subdomain: Yup.string().required('Required'),
	});

	// Formik form setup account
	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			name: '',
			subdomain: '',
		},
		validationSchema,
		validateOnBlur: false,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values: TFormValues) => {
			if (values) {
				onFormDetails({
					logo: profileFile ?? '',
					name: values.name,
					subdomain: values.subdomain,
					userName: fromUsername ?? '',
				});
				if (fromUsername === formik.values.subdomain) {
					checkCbToBrandUpgrade(formik.values.subdomain);
				} else {
					onSetStep(3);
				}
			}
		},
	});

	const handleSubdomainSuggestion = (value: string) => {
		const controller = new AbortController();
		const { signal } = controller;
		const payload = {
			params: {
				name: value,
				cb_username: fromUsername || '',
			},
		};

		setIsDomainLoading(true);
		subdomainSuggestionAPI(payload, { signal })
			.then((response) => {
				setSubDomainName(response.data.sub_domain);
				formik.setFieldValue('subdomain', response.data.sub_domain);
			})
			.catch((error) => {
				if (error.name !== 'AbortError') {
					console.error('Error:', error);
					setSubDomainName('');
					formik.setFieldValue('subdomain', '');
				}
			})
			.finally(() => setIsDomainLoading(false));

		return controller;
	};

	useEffect(() => {
		verifyDomain({ setIsDomainLoading, domainName, setSubDomainName, formik });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [domainName]);

	const debouncedApiCall = useDebounce(
		(value: string, setController: (controller: AbortController) => void) => {
			const newController = handleSubdomainSuggestion(value);
			setController(newController);
		},
		500,
	);

	useEffect(() => {
		if (activeController) {
			activeController.abort();
		}
		if (brandNameInputVal) {
			debouncedApiCall(brandNameInputVal, setActiveController);
		} else {
			setSubDomainName('');
			formik.setFieldValue('subdomain', '');
		}

		return () => {
			if (activeController) {
				activeController.abort();
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [brandNameInputVal, debouncedApiCall]);

	return (
		<div className='row g-4'>
			<div className='col-lg-12 text-center mb-4'>
				<h5 className='fw-semibold'>Set up brand profile</h5>
			</div>
			<div
				className={
					isModalOpenSignup
						? `col-auto m-auto text-center position-relative`
						: `col-12 m-auto text-center position-relative`
				}>
				<BrandProfileImage
					icon
					onFileCropImg={(file: any) => setProfileFile(file)}
					isDisabled={false}
					modalTitle='Brand profile logo'
					isModalOpen={isModalOpenSignup ?? false}
					aspectRatio={1 / 1}
					maxSizeMB={3}
				/>
			</div>

			<div className='col-lg-12'>
				<FormGroup id='name' label='Brand Name'>
					<Input
						type='text'
						autoComplete='name'
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							formik.handleChange(e);
							setBrandNameInputVal(e.target.value);
						}}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						isValid={formik.isValid}
						isTouched={formik.touched.name}
						invalidFeedback={formik.errors.name}
						validFeedback='Looks good!'
						// className={formik.values.name.length >= 3 ? 'is-valid' : ''}
					/>
				</FormGroup>
			</div>
			<div className='col-lg-12 position-relative'>
				<FormGroup>
					<Label htmlFor='subdomain'>Enter Preferred URL</Label>
					<InputGroup>
						<Input
							readOnly={isDomainLoading}
							id='subdomain'
							autoComplete='subdomain'
							onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
								formik.handleChange(e);
								setDomainName(e.target.value);
							}}
							onBlur={formik.handleBlur}
							value={formik.values.subdomain}
							isValid={formik.isValid}
							isTouched={formik.touched.subdomain}
							invalidFeedback={formik.errors.subdomain}
							validFeedback='Looks good!'
							className={subDomainName && 'is-valid pe-3'}
						/>
						<InputGroupText className='bg-l10-brand-two'>{subdomainURL}</InputGroupText>
					</InputGroup>
				</FormGroup>
				{isDomainLoading && (
					<Spinner
						isSmall
						inButton
						className={`position-absolute z-9 bg-white ${classes.subDomainLoader}`}
					/>
				)}
			</div>
			<div className='col-12 text-center mt-5'>
				<Button
					color='dark'
					isDisable={
						formik.values.name === '' ||
						!!formik.errors.name ||
						formik.values.subdomain === '' ||
						!!formik.errors.subdomain ||
						!subDomainName ||
						isDomainLoading
					}
					onClick={() => {
						formik.handleSubmit();
					}}>
					Save
					{isCbBrandValidating && <Spinner className='ms-2' isSmall />}
				</Button>
			</div>
		</div>
	);
};

export default SetupBrandProfile;
