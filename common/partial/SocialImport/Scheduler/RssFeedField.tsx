import React, { FC, useEffect, useState } from 'react';
import { Form, useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import { Close } from '@components/icon/material-icons';
import { flexibleUrlRegex } from '@lib/regex';
import { checkRssUrlAPI, uploadRssUrlAPI } from '@lib/api/rssFeed';
import { TAuthorisationFormValues, TQueryParamsFormValues, TQueryParamsSelection } from '../type';
import { formatInitialValues } from '../functions';
import FormatModal from '../FormatModal';
import QueryParameter, { initialQueryParamsValues } from '../QueryParameter';
import Authorisation, { initialAuthorisationValues } from '../Authorisation';
import FieldValidation from '../FieldValidation';
import { getUploadSource } from './functions';

/* ---------------------------------------------------------------------- */
/* Props for RSS Feed Form                                                */
/* ---------------------------------------------------------------------- */
interface IRssFeedFormProps {
	urlType: 'rss' | 'xml' | 'json';
	onSubmit: (values: any[]) => void;
	onCancel?: () => void;
	socialItems: any[];
	onFieldValue?: (value: string) => void;
	setFieldMapping?: (mapping: Record<string, string>) => void;

	// Query Parameter
	initialParameterValues?: TQueryParamsFormValues;
	onQueryParameterValues?: (values: TQueryParamsFormValues) => void;
	onHasQueryParamError?: (hasError: boolean) => void;

	// Authorisation
	initialAuthValues?: TAuthorisationFormValues;
	onAuthValues?: (values: TAuthorisationFormValues) => void;
	onHasAuthorisationError?: (hasError: boolean) => void;

	initialFieldMapping?: Record<string, string>;
	isEditMode?: boolean;
	onIsApiLoading?: (isLoading: boolean) => void;
}

/* ---------------------------------------------------------------------- */
/* Form validation schema                                                */
/* ---------------------------------------------------------------------- */
const validationSchema = Yup.object({
	url: Yup.string().required('RSS URL is required').url('Enter a valid URL'),
});

const RssFeedForm: FC<IRssFeedFormProps> = ({
	urlType,
	onSubmit,
	onCancel,
	socialItems,
	onFieldValue,
	setFieldMapping,

	// Query Parameter
	initialParameterValues,
	onQueryParameterValues,
	onHasQueryParamError,

	// Authorisation
	initialAuthValues,
	onAuthValues,
	onHasAuthorisationError,

	initialFieldMapping,

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	isEditMode,
	onIsApiLoading,
}) => {
	const URL_TYPE_CONFIG = {
		rss: {
			label: 'RSS Feed',
			inputLabel: 'Add RSS Feed',
			placeholder: 'Drop an RSS URL',
		},
		json: {
			label: 'JSON',
			inputLabel: 'Add JSON',
			placeholder: 'Drop a JSON URL',
		},
		xml: {
			label: 'XML',
			inputLabel: 'Add XML',
			placeholder: 'Drop an XML URL',
		},
	};
	const currentConfig = URL_TYPE_CONFIG[urlType];
	/**
	 * Extract RSS value from socialItems
	 * (handles both object and string formats)
	 */
	const rssValue =
		typeof socialItems?.[0] === 'object' ? socialItems?.[0]?.value : socialItems?.[0] || '';

	/* ---------------------------------------------------------------------- */
	/* Local states                                                           */
	/* ---------------------------------------------------------------------- */
	const [isOpen, setIsOpen] = useState(false);
	const [urlIsExist, setUrlIsExist] = useState(!!rssValue);
	const [isLoading, setIsLoading] = useState(false);
	const [fieldValue, setFieldValue] = useState(rssValue || '');
	const [fieldError, setFieldError] = useState('');
	const [localAuthValues, setLocalAuthValues] = useState(
		initialAuthValues || initialAuthorisationValues,
	);

	useEffect(() => {
		setLocalAuthValues(initialAuthValues || initialAuthorisationValues);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [initialAuthValues]);

	/* ---------------------------------------------------------------------- */
	/*  Formik form configuration                                             */
	/* ---------------------------------------------------------------------- */
	const formik = useFormik({
		initialValues: {
			url: rssValue,
		},
		validationSchema,
		onSubmit: () => {
			/**
			 * Transform RSS URL into the required format
			 * before passing to parent component
			 */
			// const finalValue = [
			// 	{
			// 		value: values?.url,
			// 		label: 'RSS Feed',
			// 		kind: 'rss',
			// 		children: [],
			// 	},
			// ];
			// onSubmit(finalValue);
		},
	});

	/* ---------------------------------------------------------------------- */
	/*  Handle form submission                                                */
	/* ---------------------------------------------------------------------- */
	const handleSunmit = (values: any) => {
		const finalValue = [
			{
				value: values?.url,
				label: `${urlType} Feed`,
				kind: urlType,
				children: [],
			},
		];
		onSubmit(finalValue);
	};

	/* ---------------------------------------------------------------------- */
	/*  Handle RSS URL input change                                           */
	/* ---------------------------------------------------------------------- */
	/* - Validate URL format
	 * - Check RSS URL existence via API
	 * - Upload RSS URL if valid
	 */
	const checkAndUploadUrl = async (url: string, authValues: typeof localAuthValues) => {
		setFieldError('');
		setIsLoading(true);
		onIsApiLoading?.(true);

		try {
			const apiSource = getUploadSource(urlType);

			const pauloadURL = {
				url,
				source: apiSource,
				...(authValues?.is_authorisation_available && {
					is_authorisation_available: true,
					authorization: authValues.authorization,
				}),
			};

			const res = await checkRssUrlAPI(pauloadURL);

			if (res?.code !== 200) {
				setFieldError('Something went wrong. Please try again.');
				setUrlIsExist(false);
				return;
			}

			if (res.data.error) {
				setFieldError(res.data.error);
				setUrlIsExist(false);
				return;
			}

			await uploadRssUrlAPI({
				files: [{ url, source: 'rss', mimetype: 'video/mp4' }],
			});

			setUrlIsExist(true);
			setIsOpen(true);
		} catch (error) {
			console.error('RSS IMPORT ERROR::', error);
			setFieldError('Unable to fetch feed details. Please check the URL and try again.');
			setUrlIsExist(false);
		} finally {
			setIsLoading(false);
			onIsApiLoading?.(false);
		}
	};

	const handleOnChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;

		setFieldValue(value);
		onFieldValue?.(value);
		formik.setFieldValue('url', value);
		setUrlIsExist(false);

		// Stop if empty
		if (!value) {
			onAuthValues?.(initialAuthorisationValues);
			onQueryParameterValues?.(initialQueryParamsValues);
			return;
		}

		// Regex validation
		if (!flexibleUrlRegex.test(value) && value) {
			setFieldError('The link you entered is invalid, please try again with a different URL');
			setUrlIsExist(false);
			return;
		}

		if (value) await checkAndUploadUrl(value, localAuthValues);
	};

	/* ---------------------------------------------------------------------- */
	/*  Reset form value when accordion opens                                 */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (isOpen) {
			formik.setFieldValue('url', rssValue);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, rssValue]);

	// Set form state based on initialFieldMapping (e.g. when editing existing config)
	// useEffect(() => {
	// 	if (initialFieldMapping && fieldValue && !isEditMode && !isLoading) {
	// 		setUrlIsExist(true);
	// 		// setIsOpen(true);
	// 	}
	// }, [initialFieldMapping, fieldValue, isEditMode, isLoading]);

	return (
		<div className='col-12 my-4 border border-gray-300 border-radius-12 p-3'>
			{/* ----------------- Header section ---------------- */}
			<div className='d-flex align-items-center justify-content-between gap-3 row flex-nowrap'>
				<div className='d-flex align-items-center gap-3 col-11 overflow-hidden'>
					{/* RSS icon */}
					{urlType === 'rss' && <Icon icon='CustomRss' size='3x' />}
					{urlType === 'json' && <Icon icon='CustomJSON' size='3x' />}
					{urlType === 'xml' && <Icon icon='CustomXml' size='3x' />}
					{/* RSS label + current URL */}
					<div>
						<p className='fs-14px text-gray-900 mb-0'>{currentConfig.label}</p>
						{!isOpen && socialItems?.length > 0 && (
							<p className='fs-12 text-gray-600 fw-normal mb-0'>
								{socialItems[0]?.value || socialItems?.[0]}
							</p>
						)}
					</div>
				</div>
				{/* Expand / Collapse icon */}
				{rssValue && (
					<div className='col-auto'>
						<Icon
							icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
							size='2x'
							onClick={() => setIsOpen(!isOpen)}
							className='cursor-pointer'
						/>
					</div>
				)}
			</div>

			{/* ----------------- Form section ---------------- */}
			{(socialItems.length === 0 || isOpen) && (
				<>
					<hr className='text-gray-600' />

					<Form onSubmit={formik.handleSubmit}>
						{/* RSS URL input */}
						<FormGroup id='url' label={currentConfig.inputLabel} isRequired>
							<InputGroup>
								<InputGroupText>
									<Icon
										className='text-gray-600 fs-3'
										icon='Link'
										forceFamily='material'
									/>
								</InputGroupText>
								<Close
									className={classNames(
										'text-gray-600 position-absolute w-16px h-16px cursor-pointer z-6 end-0 margin-top-19 translate-middle-y me-1',
										{
											'd-none': !fieldValue || urlIsExist || isLoading,
										},
									)}
									onClick={() => {
										setFieldValue('');
										setFieldError('');
										setUrlIsExist(false);
										formik.setFieldValue('url', '');
									}}
								/>
								{/* Loading spinner during validation */}
								<div className='position-absolute end-0 z-6 translate-middle-y me-1 margin-top-19'>
									<Spinner
										isSmall
										color='primary'
										className={isLoading ? 'd-block' : 'd-none'}
									/>
								</div>
								{/* Success icon after validation */}
								<Icon
									icon='CheckCircle'
									className={classNames(
										'position-absolute z-6 end-0 margin-top-19 translate-middle-y me-1 fs-18px',
										{
											'd-none': !urlIsExist || isLoading,
										},
									)}
									size='lg'
									color='success'
								/>
								<Input
									id='url'
									name='url'
									type='text'
									placeholder={currentConfig.placeholder}
									className='fw-medium pe-5'
									value={fieldValue}
									onChange={handleOnChange}
									isTouched={fieldValue !== ''}
									invalidFeedback={fieldError}
									isValid={fieldError === '' && fieldValue !== ''}
									onBlur={formik.handleBlur}
								/>
							</InputGroup>
						</FormGroup>

						<div className='row'>
							{/* JSON URL */}
							{urlType !== 'rss' && (
								<>
									{/* JSON Field validation */}
									{urlIsExist && fieldValue && (
										<div className='col-12 mt-3'>
											<FieldValidation
												urlIsExist={urlIsExist}
												urlType={urlType}
												initialValue={initialFieldMapping}
												fieldValue={fieldValue}
												onError={(error) => setFieldError(error)}
												authorisationValues={initialAuthValues}
												onMappingChange={setFieldMapping}
												onLoadingChange={(loading) => {
													setIsLoading(loading);
													onIsApiLoading?.(loading);
												}}
											/>
										</div>
									)}
									{/* JSON Format Modal and Info */}
									{!fieldValue && (
										<div className='col-12 mt-3'>
											<FormatModal />
										</div>
									)}
									{/* Authorisation section */}
									<div className='col-12 mt-3'>
										<Authorisation
											urlIsExist={urlIsExist}
											initialSetValues={initialAuthValues}
											onChange={(values: TAuthorisationFormValues) => {
												const authChanged =
													JSON.stringify(values) !==
													JSON.stringify(localAuthValues);
												setLocalAuthValues(values);
												onAuthValues?.(values);
												if (
													authChanged &&
													fieldValue &&
													flexibleUrlRegex.test(fieldValue)
												) {
													checkAndUploadUrl(fieldValue, values);
												}
											}}
											onError={(hasError) => {
												onHasAuthorisationError?.(hasError);
											}}
										/>
									</div>
								</>
							)}
							{/* Query parameters section */}
							<div className='col-12 mt-3'>
								<QueryParameter
									urlIsExist={urlIsExist}
									initialSetValues={formatInitialValues(initialParameterValues)}
									onChange={(values: TQueryParamsSelection) => {
										onQueryParameterValues?.(values as TQueryParamsFormValues);
									}}
									onError={(hasError) => onHasQueryParamError?.(hasError)}
								/>
							</div>
						</div>

						{/* Action buttons */}
						<div className='d-flex justify-content-end gap-2'>
							<Button
								type='button'
								isLink
								color='primary'
								className='mt-3'
								onClick={() => {
									if (rssValue) {
										setIsOpen(!isOpen);
									} else {
										formik.resetForm();
										onCancel?.();
									}
								}}>
								Cancel
							</Button>
							<Button
								color='primary'
								isDisable={!fieldValue || fieldError !== '' || isLoading}
								className='mt-3'
								onClick={() => handleSunmit(formik.values)}>
								Save
							</Button>
						</div>
					</Form>
				</>
			)}
		</div>
	);
};

export default RssFeedForm;
