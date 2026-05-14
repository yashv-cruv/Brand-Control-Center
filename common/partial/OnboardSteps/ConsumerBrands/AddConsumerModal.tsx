import React, { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import dayjs from 'dayjs';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import showNotification from '@components/extras/showNotification';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import {
	associateBrandsAPI,
	associateBrandsEditAPI,
	createConsumerAPI,
} from '@lib/api/brandsConsumer';
import { useOptionsStore } from '@providers/store';
import { validateHandle } from '@common/function/validation/validateHandle';
import { flexibleUrlRegex } from '@lib/regex';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { associateBrandDetailsAPI } from '@lib/api/consumerBrand';
import SocialMedia from './SocialMedia';
import EmailTagInput from './inviteEmails';
import SearchBrand from './SearchBrand';
import { createSocialArray, filterNewSocialHandle, transformSocialData } from './function';
import {
	TransformedSocialData,
	Suggestion,
	InputValues,
	PayloadExistBrand,
	PayloadNotExistBrand,
	IEditDetails,
} from './type';

interface AddConsumerProps {
	isOpenAddConsumer: boolean;
	setIsOpenAddConsumer(val: boolean): void;
	onResponse(res: any): void;
	editData?: IEditDetails;
	kind?: string;
}

const AddConsumer: FC<AddConsumerProps> = ({
	isOpenAddConsumer,
	setIsOpenAddConsumer,
	onResponse,
	editData,
	kind,
}) => {
	const { user, brand } = useOptionsStore();
	const { track } = useRudderEvents();
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [emails, setEmails] = useState<string[]>([]);
	const [inputValues, setInputValues] = useState<Suggestion>({} as Suggestion);
	const [suggestionsByEmail, setSuggestionsByEmail] = useState([]);
	const [brandHandle, setBrandHandle] = useState<string>('');
	const [newBrand, setNewBrand] = useState<boolean>(false);
	const [deleteSocialIds, setDeleteSocialIds] = useState([]);
	const [editBrandId, setEditBrandId] = useState<string | number | undefined>(undefined);
	const [socialHandle, setSocialHandle] = useState<TransformedSocialData[]>([]);
	const [webSiteStatus, setWebSiteStatus] = useState<boolean>(false);

	// Define validation validation Schema
	const validationSchema = Yup.object({
		genuin_id: Yup.string().when('isNewBrand', {
			is: (val: boolean) => val === false,
			then: (schema) => schema.required('Genuin id is required'),
			otherwise: (schema) => schema.notRequired(),
		}),
		cpm: Yup.number()
			.required('CPM is required')
			.positive('CPM must be a positive number')
			.min(10, 'CPM must be at least 10')
			.max(1000, 'CPM must be less than or equal to 1000')
			.test(
				'no-e-character',
				'CPM must not contain the letter "e".',
				(value) => !/e/i.test(value?.toString() || ''),
			),
		brand_name: Yup.string()
			.required('Invalid Brand Name')
			.test(
				'not-only-spaces',
				'Invalid brand name. It cannot contain only spaces.',
				(value: string) => value?.trim() !== '',
			),
		brand_URL: Yup.string()
			.required('Website is required')
			.matches(flexibleUrlRegex, 'Invalid URL.')
			.min(3, 'URL must have at least 3 characters.'),
		handles: Yup.array().of(
			Yup.object().shape({
				value: Yup.string().required('Please select a platform'),
				inputValue: Yup.string()
					.required('This field is required')
					.test(
						'not-only-spaces',
						'Invalid Social Media Handle',
						(value: string) => value?.trim() !== '',
					)
					.test(
						'validate-handle',
						'Invalid Social Media Handle',
						function (value, context) {
							const platform = context.parent.value;
							// @ts-ignore
							// eslint-disable-next-line react/no-this-in-sfc
							const { isHandleAdded } = this.options.context;
							if (isHandleAdded) {
								return validateHandle(platform, value);
							}
							return true;
						},
					),
			}),
		),
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const handleButtonClick = async () => {
		setIsSubmitting(true);
	};

	// Function to reset form and state
	const resetFormAndClose = () => {
		setIsOpenAddConsumer(false);
		setEmails([]);
		setSuggestionsByEmail([]);
		setInputValues({} as Suggestion);
		setIsLoading(false);
		setNewBrand(false);
		setIsSubmitting(false);
		setWebSiteStatus(false);
	};

	// Function to handle brand is already exist in genuine
	const handleExistBrand = (values: InputValues, formik: any) => {
		// @ts-ignore
		const updatedSocials = filterNewSocialHandle(values.handles || []);
		const payloadExistBrand: PayloadExistBrand = {
			brands: [
				{
					brand_id: inputValues.brand_id,
					cpm: Number(values.cpm),
					website: values.brand_URL,
					start_date: values.startDate,
					socials: updatedSocials,
					...(values.endDate && {
						end_date: values.endDate,
					}),
				},
			],
		};

		// Remove the first email from emails array
		const updatedEmails = emails.slice(1);

		// Conditionally add add_user_as_admin
		if (updatedEmails.length > 0) {
			payloadExistBrand.brands[0].add_user_as_admin = updatedEmails;
		}

		associateBrandsAPI(payloadExistBrand)
			.then((res) => {
				if (res.code === 200) {
					showNotification('Success!', 'Consumer Brands Added.');
					onResponse(res);
				}
				resetFormAndClose();
				formik.resetForm();
			})
			.catch((err) => {
				if (err?.response?.data?.code === '5282') {
					showNotification('Error!', 'The provided social handle(s) are duplicates.');
				} else {
					showNotification('Oops, something went wrong!', err?.response?.data?.message);
				}
			})
			.finally(() => setIsLoading(false));
	};

	// Function to handle for brand is not exist in genuine
	const handleNotExistBrand = (values: InputValues, formik: any) => {
		const updatedEmails = [...emails];
		updatedEmails.shift();

		// @ts-ignore
		const updatedSocials = createSocialArray(values.handles || []);

		const payloadNotExistBrand: PayloadNotExistBrand = {
			parent_brand_id: brand?.brand_id,
			cpm: Number(values.cpm),
			brand_name: values.brand_name ?? '',
			brand_url: values.brand_URL,
			email_id: emails[0],
			logged_in_user_id: user?.user_id,
			add_user_as_admin: updatedEmails,
			socials: updatedSocials,
			start_date: values.startDate,
			...(values.endDate && {
				end_date: values.endDate,
			}),
		};

		createConsumerAPI(payloadNotExistBrand)
			.then((res) => {
				if (res.code === 200) {
					showNotification('Success!', 'Consumer Brands Added.');
					onResponse(res);
				}
				resetFormAndClose();
				formik.resetForm();
			})
			.catch((err) => {
				if (err?.response?.data?.code === '5282') {
					showNotification('Error!', 'The provided social handle(s) are duplicates.');
				} else {
					showNotification('Oops, something went wrong!', err?.response?.data?.message);
				}
			})
			.finally(() => setIsLoading(false));
	};

	// handle edit
	const handleEditBrand = (values: any, id: any) => {
		// filter new emails
		const emailString = emails.filter((item: string) => typeof item === 'string');

		const newHandles = values.handles.filter(
			(h: any) =>
				!socialHandle.some(
					(sh: any) => sh.value === h.value && sh.inputValue === h.inputValue,
				),
		);

		const updatedSocials = createSocialArray(newHandles || []);

		// Initialize payload
		const payload: any = {
			brand_id: id,
			cpm: Number(values.cpm),
			...(values.endDate &&
				values.endDate !== 'Invalid Date' && {
					end_date: values.endDate,
				}),
			socials: {},
		};

		// Add socials if they exist
		if (deleteSocialIds.length > 0) {
			payload.socials.deleted_socials = deleteSocialIds;
		}

		if (updatedSocials.length > 0) {
			payload.socials.added_socials = updatedSocials;
		}

		// Remove socials key if it's empty
		if (Object.keys(payload.socials).length === 0) {
			delete payload.socials;
		}

		if (emailString.length > 0) {
			payload.add_user_as_admin = emailString;
		}

		associateBrandsEditAPI(payload)
			.then((res) => {
				if (res.code === 200) {
					showNotification('Success!', 'Consumer brands update successfully.');
					onResponse(res);
				}
				resetFormAndClose();
				// eslint-disable-next-line @typescript-eslint/no-use-before-define
				formik.resetForm();
			})
			.catch((err) => {
				if (err?.response?.data?.code === '5282') {
					showNotification('Error!', 'The provided social handle(s) are duplicates.');
				} else {
					showNotification('Oops, something went wrong!', err?.response?.data?.message);
				}
			})
			.finally(() => setIsLoading(false));
	};

	// handle submit
	const formik: any = useFormik({
		initialValues: {
			genuin_id: '',
			isNewBrand: false,
			cpm: null,
			brand_name: '',
			brand_URL: '',
			startDate: dayjs().format('YYYY-MM-DDTHH:mm'),
			endDate: '',
			handles: [{ value: 'youtube', inputValue: '', isOpen: false }],
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values) => {
			setIsLoading(true);
			// Determine which function to call based on the conditions
			if (kind === 'add') {
				if (inputValues.brand_id) {
					// @ts-ignore
					handleExistBrand(values, formik);
				} else {
					// @ts-ignore
					handleNotExistBrand(values, formik);
				}
				track('ConsumerBrandAdded', {
					brand_handle: values.brand_name,
					contact_emails: emails,
					website_url: values.brand_URL,
					earnings_cpm_floor_price: values.cpm,
					community_access_start_date: values.startDate,
					community_access_end_date: values.endDate,
					social_media: values.handles,
				});
			} else if (kind === 'edit' && editBrandId) {
				handleEditBrand(values, editBrandId);
				track('ConsumerBrandEdited', {
					brand_handle: values.brand_name,
					contact_emails: emails,
					website_url: values.brand_URL,
					earnings_cpm_floor_price: values.cpm,
					community_access_start_date: values.startDate,
					community_access_end_date: values.endDate,
					social_media: values.handles,
				});
			}
		},
	});

	useEffect(() => {
		// 	// @ts-ignore
		if (editData) {
			// @ts-ignore
			const transformedArray = transformSocialData(editData?.socials);
			formik.setFieldValue('genuin_id', editData?.brand_handle);
			formik.setFieldValue('brand_name', editData?.brand_name);
			formik.setFieldValue('cpm', editData?.cpm);
			formik.setFieldValue('brand_URL', editData?.website);
			// Convert the startDate and endDate to the correct format
			formik.setFieldValue(
				'startDate',
				dayjs(editData?.start_date).format('YYYY-MM-DDTHH:mm'),
			);
			formik.setFieldValue('endDate', dayjs(editData?.end_date).format('YYYY-MM-DDTHH:mm'));
			if (transformedArray) {
				formik.setFieldValue('handles', transformedArray);
			}
			setSocialHandle(transformedArray);
			setEditBrandId(editData?.brand_id);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [editData, kind === 'edit']);

	return (
		<OffCanvas
			setOpen={setIsOpenAddConsumer}
			isOpen={isOpenAddConsumer}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader
				setOpen={() => {
					resetFormAndClose();
					formik.resetForm();
				}}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					{kind === 'add' ? 'Add' : 'Edit'} Consumer Brand
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='consumer'>
				{/* SEARCH BRAND */}
				<SearchBrand
					formik={formik}
					suggestionsByEmail={suggestionsByEmail}
					emails={emails}
					onSetSearchHandle={(val) => {
						setBrandHandle(val);
						if (val === '') {
							formik.setFieldValue('brand_name', '');
							setNewBrand(false);
							setInputValues({} as Suggestion);
							formik.resetForm();
						}
					}}
					onSetNewBrand={(val) => setNewBrand(val)}
					editData={editData}
					kind={kind}
					onSuggestionId={(id) => {
						associateBrandDetailsAPI(id)
							.then((response) => {
								if (response.code === 200) {
									const transformedArray = transformSocialData(
										response?.data?.socials,
									);
									if (transformedArray) {
										formik.setFieldValue('handles', transformedArray);
									}

									if (kind === 'add') {
										formik.setFieldValue('brand_URL', response?.data?.website);
										if (response?.data?.website) setWebSiteStatus(true);
									}

									if (response?.data?.emails) {
										setEmails(response?.data?.emails);
									}

									setInputValues(response?.data);
									formik.setFieldValue('brand_name', response?.data?.name);
								}
							})
							.catch((error: any) => {
								console.log('GET ERROR SELECTED BRAND DETAILS ::', error);
							});
					}}
				/>

				{/* WEBSITE URL */}
				{newBrand && (
					<div className='col-12 mb-4'>
						<FormGroup id='brand_name'>
							<Label htmlFor='Brand Name'>
								Brand Name
								<span className='text-danger'>
									{' '}
									*
									<Tooltips
										className='ms-2'
										placement='right'
										title='Website URL will be used to fetch the brand elements'>
										<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
									</Tooltips>
								</span>
							</Label>
							<Input
								id='brand_name'
								type='text'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.brand_name}
								isValid={formik.touched.brand_name && !formik.errors.brand_name}
								isTouched={formik.touched.brand_name}
								invalidFeedback={formik.errors.brand_name}
								validFeedback='Looks good!'
							/>
						</FormGroup>
					</div>
				)}
				{((inputValues?.name && brandHandle) || kind === 'edit') && (
					<div className='col-12 mb-4'>
						<FormGroup id='brand_name'>
							<Label htmlFor='Brand Name'>
								Brand Name
								<span className='text-danger'>
									{' '}
									*
									<Tooltips
										className='ms-2'
										placement='right'
										title='Website URL will be used to fetch the brand elements'>
										<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
									</Tooltips>
								</span>
							</Label>
							<div className='form-control bg-gray-200 h-33px'>
								{formik.values.brand_name}
								{formik.values.brand_name && (
									<Icon
										icon='Verified'
										color='primary'
										size='lg'
										className='ms-2'
									/>
								)}
							</div>
						</FormGroup>
					</div>
				)}

				{/* CONTACT EMAILS */}
				<div className='col-12 mb-4'>
					<EmailTagInput
						onEmailsChange={(email) => setEmails(email)}
						onSetResponse={(res: any) => setSuggestionsByEmail(res)}
						suggestedEmail={emails[0]}
						suggestedId={inputValues?.brand_id}
						brandHandle={brandHandle}
						initialEmails={
							editData &&
							editData?.add_user_as_admin?.map((email: string) => ({
								editEmailAddress: email,
								removeIcon: true, // or any default value you want for the remove key
							}))
						}
						kind={kind}
						onSetBrandHandle={(status: boolean) => setNewBrand(status)}
						isSubmitting={isSubmitting}
					/>
				</div>

				{/* WEBSITE URL */}
				<div className='col-12 mb-4'>
					<FormGroup id='brand_URL'>
						<Label htmlFor='brand url'>
							Website URL
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='ms-3'
									placement='right'
									title='Website URL will be used to fetch the brand elements'>
									<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<Input
							id='brand_URL'
							type='text'
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.brand_URL}
							isValid={formik.touched.brand_URL && !formik.errors.brand_URL}
							isTouched={formik.touched.brand_URL}
							invalidFeedback={formik.errors.brand_URL}
							validFeedback='Looks good!'
							placeholder='Enter brand business website.'
							disabled={kind === 'edit' || webSiteStatus}
						/>
					</FormGroup>
					{kind === 'edit' && !formik?.values?.brand_URL && (
						<Alert className='border-radius-8 small mt-2 bg-light-100 d-flex align-items-start gap-2 flex-lg-nowrap border border-1 fw-medium text-gray-700 py-2'>
							<Icon icon='Info' className='flex-shrink-0 fs-4 text-gray-600' />
							The website you added couldn’t be saved as no brand elements were
							fetched. The Consumer Brand can update it later.
						</Alert>
					)}
				</div>
				<div className='col-12 mb-4'>
					<FormGroup id='cpm'>
						<Label htmlFor='cpm'>
							Earnings: CPM Floor Price
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='mb-3 ms-1'
									placement='right'
									title='Minimum amount you earn per 1,000 impressions.'>
									<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<InputGroup>
							<InputGroupText className='text-gray-700 fw-medium fs-12px'>
								CPM $
							</InputGroupText>
							<Input
								id='cpm'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.cpm}
								isValid={formik.touched.cpm && !formik.errors.cpm}
								isTouched={formik.touched.cpm}
								invalidFeedback={formik.errors.cpm}
								validFeedback='Looks good!'
								placeholder='Configure between $10 and $1,000'
								component='NumberFormat'
								// @ts-ignore
								onWheel={(e) => e.target.blur()} // Disable mouse wheel scroll
								onKeyDown={(e) => {
									if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
										e.preventDefault(); // Disable arrow key scroll
									}
								}}
								// @ts-ignore
								allowNegative={false}
								decimalScale={2}
								thousandSeparator={false}
								maxLength={6}
							/>
						</InputGroup>
					</FormGroup>
				</div>
				<div className='col-12 mb-4'>
					<Label htmlFor='website url'>Community Feed Access Period</Label>
					<div className='row'>
						<div className='col-6'>
							<FormGroup id='startDate' className='start-date'>
								<Input
									type='datetime-local'
									value={dayjs(formik.values.startDate).format(
										'YYYY-MM-DDTHH:mm',
									)}
									onChange={formik.handleChange}
									disabled={kind === 'edit'}
									// @ts-ignore
									min={dayjs().format('YYYY-MM-DDTHH:mm')} // Optional: Disable past dates for startDate
								/>
							</FormGroup>
						</div>
						<div className='col-6'>
							<FormGroup id='endDate' className='end-date'>
								<Input
									type='datetime-local'
									value={dayjs(formik.values.endDate).format('YYYY-MM-DDTHH:mm')}
									// @ts-ignore
									min={dayjs(formik.values.startDate)
										.add(1, 'day')
										.format('YYYY-MM-DDTHH:mm')} // Set min as startDate value
									onChange={formik.handleChange}
								/>
							</FormGroup>
						</div>
					</div>
				</div>
				{/* SOCIAL MEDIA */}
				<div className='col-12 mb-4'>
					<SocialMedia
						formik={formik}
						kind={kind}
						onSetDeleteSocialIds={(ids: any) => setDeleteSocialIds(ids)}
						newBrand={newBrand}
						permissions='brand_partners'
					/>
				</div>
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-12'>
					<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
						<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
						Note: Once you click ‘{kind === 'add' ? 'Add' : 'Save'},’ invitation will be
						sent to the Contact Emails.
					</Alert>
				</div>
				<div className='col-auto p-3'>
					<Button
						type='button'
						color='primary'
						isDisable={
							isLoading ||
							!formik.dirty ||
							(!emails?.length && !editData?.add_user_as_admin?.length) ||
							(formik.values.handles.some(
								(handle: any, index: number, arr: any) =>
									arr.findIndex(
										(item: any) =>
											item.value === handle.value &&
											item.inputValue === handle.inputValue,
									) !== index,
							) &&
								kind === 'add') ||
							(formik?.values?.handles?.[0]?.inputValue === '' && newBrand) ||
							formik?.errors?.handles?.length > 0
						}
						onClick={() => {
							formik.handleSubmit();
							handleButtonClick();
						}}>
						{isLoading && <Spinner isSmall className='me-2' />}
						{kind === 'add' ? 'Add' : 'Save'}
					</Button>
					<Button
						type='button'
						isLink
						color='primary'
						className='ms-3'
						onClick={() => {
							resetFormAndClose();
							formik.resetForm();
						}}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

AddConsumer.propTypes = {
	isOpenAddConsumer: PropTypes.bool.isRequired,
	setIsOpenAddConsumer: PropTypes.func.isRequired,
	onResponse: PropTypes.func.isRequired,
	kind: PropTypes.string,
};
AddConsumer.defaultProps = {
	kind: 'add',
};

export default AddConsumer;
