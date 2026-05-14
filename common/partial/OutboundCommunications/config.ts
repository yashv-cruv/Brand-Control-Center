import * as Yup from 'yup';
import { flexibleUrlRegex, phoneNumberRegex, usernameReg } from '@lib/regex';
import {
	TEmailServiceProvider,
	TFormFieldConfig,
	TPushServiceProvider,
	TSmsServiceProvider,
} from './types';

const noOnlySpace = (value: string) => {
	return typeof value === 'string' && value.trim() !== '';
};

/* Functions to generate initial config objects for services */

const generateEmailServiceConfig = (extraFields: { [key: string]: string } = {}) => ({
	senderName: '',
	from: '',
	replyToEmailAddress: '',
	...extraFields,
});

const generateSmsServiceConfig = (extraFields: { [key: string]: string } = {}) => ({
	from: '',
	...extraFields,
});

const generatePushServiceConfig = (extraFields: { [key: string]: string } = {}) => ({
	...extraFields,
});

/* Functions to generate Yup validation schemas for services */

const generateEmailServiceValidation = (extraFields: Record<string, Yup.AnySchema> = {}) => ({
	senderName: Yup.string()
		.required('Sender name is required')
		.test('no-space-only', 'Invalid sender name', noOnlySpace),
	from: Yup.string().required('From email address is required').email('Invalid email'),
	replyToEmailAddress: Yup.string()
		.required('Reply email address is required')
		.email('Invalid email'),
	...extraFields,
});

const generateSmsServiceValidation = (extraFields: Record<string, Yup.AnySchema> = {}) => ({
	from: Yup.string()
		.required('From is required')
		.matches(phoneNumberRegex, 'Invalid phone number'),
	...extraFields,
});

const generatePushServiceValidation = (extraFields: Record<string, Yup.AnySchema> = {}) => ({
	...extraFields,
});

/* Functions to generate table columns for services */

const generateEmailServiceTableColumns = (extraColumns: { key: string; label: string }[] = []) => [
	{ key: 'sender', label: 'Sender' },
	{ key: 'novuIdentifier', label: 'Name' },
	{ key: 'identifier', label: 'Identifier' },
	...extraColumns,
	{ key: 'actions', label: 'Actions' },
];

const generateSmsServiceTableColumns = (extraColumns: { key: string; label: string }[] = []) => [
	{ key: 'from', label: 'Sender' },
	{ key: 'novuIdentifier', label: 'Name' },
	{ key: 'identifier', label: 'Identifier' },
	...extraColumns,
	{ key: 'actions', label: 'Actions' },
];

const generatePushServiceTableColumns = (extraColumns: { key: string; label: string }[] = []) => [
	{ key: 'novuIdentifier', label: 'Name' },
	{ key: 'identifier', label: 'Identifier' },
	...extraColumns,
	{ key: 'actions', label: 'Actions' },
];

/* Initial value objects for email, SMS, and push services */

const emailServiceConfigs = {
	Genuin: {
		from_name: '',
		from_email: '',
		reply_to: '',
		address: '',
		zip: '',
		city: '',
		state: '',
		country: '',
	},
	SendGrid: generateEmailServiceConfig({ ipPoolName: '', apiKey: '' }),
	Postmark: generateEmailServiceConfig({ apiKey: '' }),
	Mailgun: generateEmailServiceConfig({ baseUrl: '', user: '', domain: '', apiKey: '' }),
	SES: generateEmailServiceConfig({ apiKey: '', secretKey: '', region: '' }),
	Mandrill: generateEmailServiceConfig({ apiKey: '' }),
};

const smsServiceConfigs = {
	Genuin: {},
	Twilio: generateSmsServiceConfig({ accountSid: '', token: '' }),
	MessageBird: generateSmsServiceConfig({ accessKey: '' }),
	Nexmo: generateSmsServiceConfig({ apiKey: '', secretKey: '' }),
	Plivo: generateSmsServiceConfig({ accountSid: '', token: '' }),
	Telnyx: generateSmsServiceConfig({ apiKey: '', messageProfileId: '' }),
};

const pushServiceConfigs = {
	Genuin: {},
	OneSignal: generatePushServiceConfig({ applicationId: '', apiKey: '', apiVersion: '' }),
	'Firebase Cloud Messaging': generatePushServiceConfig({ serviceAccount: '' }),
	'Pusher Beams': generatePushServiceConfig({ instanceId: '', secretKey: '' }),
	'Expo Push': generatePushServiceConfig({ apiKey: '' }),
	Pushpad: generatePushServiceConfig({ apiKey: '', applicationId: '' }),
};

/* Validation schema objects for services */

const emailServiceValidations = {
	Genuin: Yup.object({
		from_name: Yup.string()
			.required('Sender name is required')
			.test('no-space-only', 'Invalid sender name', noOnlySpace),
		from_email: Yup.string()
			.required('Sender email address is required')
			.email('Enter a valid email address'),
		reply_to: Yup.string()
			.required('Reply email address is required')
			.email('Enter a valid email address'),
		address: Yup.string()
			.required('Company address is required')
			.test('no-space-only', 'Invalid company address', noOnlySpace),
		zip: Yup.string()
			.required('Zip code is required')
			.test('no-space-only', 'Invalid zip code', noOnlySpace),
		city: Yup.string()
			.required('City is required')
			.test('no-space-only', 'Invalid city', noOnlySpace),
		state: Yup.string()
			.required('State code is required')
			.length(2, 'State code must be exactly 2 characters')
			.test('no-space-only', 'Invalid state', noOnlySpace),
		country: Yup.string().required('Country is required'),
	}),
	SendGrid: Yup.object({
		...generateEmailServiceValidation({
			ipPoolName: Yup.string().test('no-space-only', 'Invalid IP pool name', (val) =>
				val ? noOnlySpace(val) : true,
			),
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
		}),
	}),
	Postmark: Yup.object({
		...generateEmailServiceValidation({
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
		}),
	}),
	Mailgun: Yup.object({
		...generateEmailServiceValidation({
			baseUrl: Yup.string().url('Invalid URL'),
			user: Yup.string()
				.required('Username is required')
				.matches(usernameReg, 'Invalid username'),
			domain: Yup.string()
				.required('Domain is required')
				.matches(flexibleUrlRegex, 'Invalid domain'),
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
		}),
	}),
	SES: Yup.object({
		...generateEmailServiceValidation({
			apiKey: Yup.string()
				.required('Access ID is required')
				.test('no-space-only', 'Invalid access id', noOnlySpace),
			secretKey: Yup.string()
				.notRequired()
				.test('no-space-only', 'Invalid secret access id', (val) =>
					val ? noOnlySpace(val) : true,
				),
			region: Yup.string().required('Region is required'),
		}),
	}),
	Mandrill: Yup.object({
		...generateEmailServiceValidation({
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
		}),
	}),
};

const smsServiceValidations = {
	Twilio: Yup.object({
		...generateSmsServiceValidation({
			accountSid: Yup.string()
				.required('Account SID id required')
				.test('no-space-only', 'Invalid account sid', noOnlySpace),
			token: Yup.string()
				.required('Auth token is required')
				.test('no-space-only', 'Invalid auth token', noOnlySpace),
		}),
	}),
	MessageBird: Yup.object({
		...generateSmsServiceValidation({
			accessKey: Yup.string()
				.required('Access key is required')
				.test('no-space-only', 'Invalid access key', noOnlySpace),
		}),
	}),
	Nexmo: Yup.object({
		...generateSmsServiceValidation({
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
			secretKey: Yup.string()
				.required('Api secret key is required')
				.test('no-space-only', 'Invalid api secret key', noOnlySpace),
		}),
	}),
	Plivo: Yup.object({
		...generateSmsServiceValidation({
			accountSid: Yup.string()
				.required('Account SID is required')
				.test('no-space-only', 'Invalid account sid', noOnlySpace),
			token: Yup.string()
				.required('Auth token is required')
				.test('no-space-only', 'Invalid auth token', noOnlySpace),
		}),
	}),
	Telnyx: Yup.object({
		...generateSmsServiceValidation({
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
			messageProfileId: Yup.string()
				.required('Message profile ID is required')
				.test('no-space-only', 'Invalid message profile id', noOnlySpace),
		}),
	}),
};

const pushServiceValidations = {
	OneSignal: Yup.object({
		...generatePushServiceValidation({
			applicationId: Yup.string()
				.required('Application ID is required')
				.test('no-space-only', 'Invalid application id', noOnlySpace),
			apiKey: Yup.string()
				.required('Api key is required')
				.test('no-space-only', 'Invalid api key', noOnlySpace),
			apiVersion: Yup.string()
				.required('One signal api is required')
				.test('no-space-only', 'Invalid one signal api', noOnlySpace),
		}),
	}),
	'Firebase Cloud Messaging': Yup.object({
		...generatePushServiceValidation({
			serviceAccount: Yup.string()
				.required('Service account is required')
				.test('is-json', 'Invalid JSON format', (value) => {
					if (!value) return false;
					try {
						const parsedValue = JSON.parse(value);
						if (
							typeof parsedValue === 'object' &&
							parsedValue !== null &&
							!Array.isArray(parsedValue)
						) {
							return true; // It's valid if it's a non-null object or array
						}
						return false;
					} catch (e) {
						return false;
					}
				}),
		}),
	}),
	'Pusher Beams': Yup.object({
		...generatePushServiceValidation({
			instanceId: Yup.string()
				.required('Instance ID is required')
				.test('no-space-only', 'Invalid instance id', noOnlySpace),
			secretKey: Yup.string()
				.required('Secret key is required')
				.test('no-space-only', 'Invalid secret key', noOnlySpace),
		}),
	}),
	'Expo Push': Yup.object({
		...generatePushServiceValidation({
			apiKey: Yup.string()
				.required('Access token is required')
				.test('no-space-only', 'Invalid access token', noOnlySpace),
		}),
	}),
	Pushpad: Yup.object({
		...generatePushServiceValidation({
			apiKey: Yup.string()
				.required('Auth token is required')
				.test('no-space-only', 'Invalid auth token', noOnlySpace),
			applicationId: Yup.string()
				.notRequired()
				.test('no-space-only', 'Invalid project id', (val) =>
					val ? noOnlySpace(val) : true,
				),
		}),
	}),
};

/* Table columns config */
const emailColumnsConfig = {
	Genuin: [
		{ key: 'sender', label: 'Sender' },
		{ key: 'address', label: 'Address' },
		{ key: 'status', label: 'Status' },
		{ key: 'actions', label: 'Actions' },
	],
	SendGrid: generateEmailServiceTableColumns([{ key: 'ipPoolName', label: 'IP Pool Name' }]),
	Postmark: generateEmailServiceTableColumns(),
	Mailgun: generateEmailServiceTableColumns([
		{ key: 'baseUrl', label: 'Base URL' },
		{ key: 'user', label: 'Username' },
		{ key: 'domain', label: 'Domain' },
	]),
	SES: generateEmailServiceTableColumns([{ key: 'region', label: 'Region' }]),
	Mandrill: generateEmailServiceTableColumns(),
};

const smsColumnsConfig = {
	Genuin: [],
	Twilio: generateSmsServiceTableColumns(),
	MessageBird: generateSmsServiceTableColumns(),
	Nexmo: generateSmsServiceTableColumns(),
	Plivo: generateSmsServiceTableColumns(),
	Telnyx: generateSmsServiceTableColumns(),
};

const pushColumnsConfig = {
	Genuin: [],
	OneSignal: generatePushServiceTableColumns(),
	'Firebase Cloud Messaging': generatePushServiceTableColumns(),
	'Pusher Beams': generatePushServiceTableColumns(),
	'Expo Push': generatePushServiceTableColumns(),
	Pushpad: generatePushServiceTableColumns(),
};

/* Services list options for service provider dropdown */

const emailSeviceOptions = [
	{ label: 'Genuin', value: 'Genuin' },
	{ label: 'SendGrid', value: 'SendGrid' },
	{ label: 'Postmark', value: 'Postmark' },
	{ label: 'Mailgun', value: 'Mailgun' },
	{ label: 'SES', value: 'SES' },
	{ label: 'Mandrill', value: 'Mandrill' },
];

const smsSeviceOptions = [
	{ label: 'Genuin', value: 'Genuin' },
	{ value: 'Twilio', label: 'Twilio' },
	{ value: 'MessageBird', label: 'MessageBird' },
	{ value: 'Nexmo', label: 'Nexmo' },
	{ value: 'Plivo', label: 'Plivo' },
	{ value: 'Telnyx', label: 'Telnyx' },
];

const pushSeviceOptions = [
	{ label: 'Genuin', value: 'Genuin' },
	{ value: 'OneSignal', label: 'OneSignal' },
	{ value: 'Firebase Cloud Messaging', label: 'Firebase Cloud Messaging' },
	{ value: 'Pusher Beams', label: 'Pusher Beams' },
	{ value: 'Expo Push', label: 'Expo Push' },
	{ value: 'Pushpad', label: 'Pushpad' },
];

/* Initial values for form population */

const initialValue = {
	email: emailServiceConfigs,
	sms: smsServiceConfigs,
	push: pushServiceConfigs,
};

/* Validation schemas for form fields */

const validationSchema = {
	email: emailServiceValidations,
	sms: smsServiceValidations,
	push: pushServiceValidations,
};

/* Tables columns config for render tables columns dynamically  */

const tableColumnsByService = {
	email: emailColumnsConfig,
	sms: smsColumnsConfig,
	push: pushColumnsConfig,
};

/* Services list options for dropdown */
const servicesOptions: Record<string, { label: string; value: string }[]> = {
	email: emailSeviceOptions,
	sms: smsSeviceOptions,
	push: pushSeviceOptions,
};

/* Form fields config for form fields */

type FormFieldsConfig = {
	email: { [key in TEmailServiceProvider]: TFormFieldConfig[] };
	sms: { [key in TSmsServiceProvider]: TFormFieldConfig[] };
	push: { [key in TPushServiceProvider]: TFormFieldConfig[] };
};

const formFieldsConfig: FormFieldsConfig = {
	email: {
		Genuin: [
			{
				id: 'from_name',
				label: 'Sender Name',
				placeholder: 'Eg. John Doe',
				type: 'string',
				isRequired: true,
				info: {
					tooltip: 'This is the friendly name that will be shown to the recipients.',
				},
			},
			{
				id: 'from_email',
				label: 'Sender Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
			},
			{
				id: 'reply_to',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
			{
				id: 'address',
				label: 'Company Address',
				placeholder: 'Enter Company Address',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'Company address is required to be added in promotional emails for compliance with anti-spam laws.',
				},
			},
			{
				id: 'zip',
				label: 'Zip Code',
				placeholder: 'Enter Zip Code',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'city',
				label: 'City',
				placeholder: 'Enter City',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'state',
				label: 'State Code',
				placeholder: 'Enter State Code',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'country',
				label: 'Country',
				placeholder: 'Enter Country',
				type: 'country',
				isRequired: true,
			},
		],
		SendGrid: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'ipPoolName',
				label: 'IP Pool Name',
				placeholder: 'Enter IP Pool Name',
				type: 'string',
				isRequired: false,
			},
			{
				id: 'senderName',
				label: 'Sender Name',
				placeholder: 'Enter Sender Name',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
				additionalLabel: 'Use the email used to authenticate your delivery provider.',
			},
			{
				id: 'replyToEmailAddress',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
		],
		Postmark: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'senderName',
				label: 'Sender Name',
				placeholder: 'Enter Sender Name',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
				additionalLabel: 'Use the email used to authenticate your delivery provider.',
			},
			{
				id: 'replyToEmailAddress',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
		],
		Mailgun: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'baseUrl',
				label: 'Base URL',
				placeholder: 'Enter base URL',
				type: 'string',
				isRequired: false,
			},
			{
				id: 'user',
				label: 'Username',
				placeholder: 'Enter username',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'domain',
				label: 'Domain',
				placeholder: 'Enter domain',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'senderName',
				label: 'Sender Name',
				placeholder: 'Enter sender name',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
				additionalLabel: 'Use the email used to authenticate your delivery provider.',
			},
			{
				id: 'replyToEmailAddress',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
		],
		SES: [
			{
				id: 'apiKey',
				label: 'Access ID',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'secretKey',
				label: 'Secret Access ID',
				placeholder: '',
				type: 'password',
				isRequired: false,
			},
			{
				id: 'region',
				label: 'Region',
				placeholder: 'Enter region',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'senderName',
				label: 'Sender Name',
				placeholder: 'Enter sender name',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
				additionalLabel: 'Use the email used to authenticate your delivery provider.',
			},
			{
				id: 'replyToEmailAddress',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
		],
		Mandrill: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'senderName',
				label: 'Sender Name',
				placeholder: 'Enter sender name',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: {
					tooltip:
						'This email address will be used to send promotional emails. A verification email will be sent  confirm its ownership.',
				},
				additionalLabel: 'Use the email used to authenticate your delivery provider.',
			},
			{
				id: 'replyToEmailAddress',
				label: 'Reply Email Address',
				placeholder: 'Eg. johndoe@companyname.com',
				type: 'string',
				isRequired: true,
				info: { tooltip: 'This is the email address that recipients reply to.' },
			},
		],
	},
	sms: {
		Genuin: [],
		Twilio: [
			{
				id: 'accountSid',
				label: 'Account SID',
				placeholder: 'Enter account SID',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'token',
				label: 'Auth token',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From',
				placeholder: 'Enter Sender Phone Number',
				type: 'phoneNumber',
				isRequired: true,
			},
		],
		MessageBird: [
			{
				id: 'accessKey',
				label: 'Access key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From',
				placeholder: 'Enter Sender Phone Number',
				type: 'phoneNumber',
				isRequired: true,
			},
		],
		Nexmo: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'secretKey',
				label: 'API Secret Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From',
				placeholder: 'Enter Sender Phone Number',
				type: 'phoneNumber',
				isRequired: true,
			},
		],
		Plivo: [
			{
				id: 'accountSid',
				label: 'Account SID',
				placeholder: 'Enter Account SID',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'token',
				label: 'Auth token',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From',
				placeholder: 'Enter Sender Phone Number',
				type: 'phoneNumber',
				isRequired: true,
			},
		],
		Telnyx: [
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'messageProfileId',
				label: 'Message Profile ID',
				placeholder: 'Enter Message Profile ID',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'from',
				label: 'From',
				placeholder: 'Enter Sender Phone Number',
				type: 'phoneNumber',
				isRequired: true,
			},
		],
	},
	push: {
		Genuin: [],
		OneSignal: [
			{
				id: 'applicationId',
				label: 'Application ID',
				placeholder: 'Enter Application ID',
				type: 'string',
				isRequired: true,
			},
			{
				id: 'apiKey',
				label: 'API Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'apiVersion',
				label: 'One Signal API',
				placeholder: 'Enter One Signal API',
				type: 'string',
				isRequired: true,
			},
		],
		'Firebase Cloud Messaging': [
			{
				id: 'serviceAccount',
				label: 'Service Account',
				placeholder: '',
				type: 'password',
				isRequired: true,
				info: { tooltip: 'Entire JSON file' },
			},
		],
		'Pusher Beams': [
			{
				id: 'instanceId',
				label: 'Instance ID',
				placeholder: 'Enter Instance ID',
				type: 'string',
				isRequired: true,
				info: { tooltip: '' },
			},
			{
				id: 'secretKey',
				label: 'Secret Key',
				placeholder: '',
				type: 'password',
				isRequired: true,
				info: { tooltip: '' },
			},
		],
		'Expo Push': [
			{
				id: 'apiKey',
				label: 'Access Token',
				placeholder: '',
				type: 'password',
				isRequired: true,
				info: { tooltip: '' },
			},
		],
		Pushpad: [
			{
				id: 'apiKey',
				label: 'Auth Token',
				placeholder: '',
				type: 'password',
				isRequired: true,
			},
			{
				id: 'applicationId',
				label: 'Project ID',
				placeholder: 'Enter Project ID',
				type: 'string',
				isRequired: false,
			},
		],
	},
};

export const DEFAULT_PROVIDERS: Record<string, string> = {
	email: 'Genuin',
	sms: 'Genuin',
	push: 'Genuin',
};

export { initialValue, validationSchema, formFieldsConfig, servicesOptions, tableColumnsByService };
