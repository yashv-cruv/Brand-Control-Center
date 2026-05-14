export type TEmailServiceProvider =
	| 'Genuin'
	| 'SendGrid'
	| 'Postmark'
	| 'Mailgun'
	| 'SES'
	| 'Mandrill';

export type TSmsServiceProvider =
	| 'Genuin'
	| 'Twilio'
	| 'MessageBird'
	| 'Nexmo'
	| 'Plivo'
	| 'Telnyx';

export type TPushServiceProvider =
	| 'Genuin'
	| 'OneSignal'
	| 'Firebase Cloud Messaging'
	| 'Pusher Beams'
	| 'Expo Push'
	| 'Pushpad';

export type TService = 'email' | 'sms' | 'push';

export type TFormFieldConfig = {
	id: string;
	label: string;
	placeholder: string;
	type: 'string' | 'password' | 'phoneNumber' | 'country' | string;
	isRequired: boolean;
	info?: { tooltip: string };
	additionalLabel?: string;
};

export type TStepsState = {
	email: number;
	sms: number;
	push: number;
};
