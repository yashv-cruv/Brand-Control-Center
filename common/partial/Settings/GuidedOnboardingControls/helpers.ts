import { createUseStyles } from 'react-jss';
import * as Yup from 'yup';
import { TWebCtaType } from './types';

const validateRange = (min: number = 1, max: number = 5) => {
	return {
		is: (val: boolean) => val === true,
		then: (schema: Yup.NumberSchema) => {
			return schema
				.required('Required')
				.min(min, `Limit exceeds. Minimum value is ${min}`)
				.max(max, `Limit exceeds. Maximum value is ${max}`);
		},
		otherwise: (schema: Yup.NumberSchema) => schema.notRequired(),
	};
};

export const validationSchema = (webCtaType?: TWebCtaType) => {
	if (webCtaType === 'app') {
		return Yup.object({
			get_app_popup__popup_after: Yup.number().when('get_app_popup__enable', validateRange()),
			idle_time_interruption__popup_after: Yup.number().when(
				'idle_time_interruption__enable',
				validateRange(60, 300),
			),
		});
	}

	return Yup.object({
		login_signup_popup__popup_after: Yup.number().when(
			'login_signup_popup__enable',
			validateRange(),
		),
		interest_selection_popup__popup_after: Yup.number().when(
			'interest_selection_popup__enable',
			validateRange(),
		),
		username_popup__popup_after: Yup.number().when('username_popup__enable', validateRange()),
		complete_profile_popup__popup_after: Yup.number().when(
			'complete_profile_popup__enable',
			validateRange(),
		),
		idle_time_interruption__popup_after: Yup.number().when(
			'idle_time_interruption__enable',
			validateRange(60, 300),
		),
	});
};

export const interruptionStyles = createUseStyles({
	inputWrapper: {
		/* Removed right side padding from input when is-valid, is-invalid */
		'& .form-control.is-invalid': {
			paddingRight: '1rem',
		},
		'& .form-control.is-valid': {
			paddingRight: '1rem',
		},

		/* Hide error message for input field */
		'& .invalid-feedback': {
			display: 'none',
		},
	},
});

/* Form fields */
export const INTERRUPTION_OPTIONS = [
	{
		id: 'login_signup_popup__enable',
		title: 'Enable Login/signup',
		subTitle:
			'A login/signup or get app interruption pop up will show based on your configuration',
		fieldId: 'login_signup_popup__popup_after',
	},
	{
		id: 'interest_selection_popup__enable',
		title: 'Enable Interest selection popup',
		subTitle: 'A popup to select the interest for customising feed',
		fieldId: 'interest_selection_popup__popup_after',
	},
	{
		id: 'username_popup__enable',
		title: 'Enable username popup',
		subTitle: 'A popup to select to input username',
		fieldId: 'username_popup__popup_after',
	},
	{
		id: 'complete_profile_popup__enable',
		title: 'Enable complete profile popup',
		subTitle: 'A popup to completing the user profile',
		fieldId: 'complete_profile_popup__popup_after',
	},
	{
		id: 'get_app_popup__enable',
		title: 'Enable Get App',
		subTitle: 'A get app interruption pop up will show based on your configuration',
		fieldId: 'get_app_popup__popup_after',
	},
];

export const IDEL_TIME_OPTIONS = [
	{
		id: 'idle_time_interruption__enable',
		title: 'Idle Time Interruption',
		subTitle:
			'A popup appears after the screen remains idle for a specified duration. Customize the delay as needed.',
		unit: 'seconds',
		fieldId: 'idle_time_interruption__popup_after',
	},
];

/* Input Field Default Values */
export const DEFAULT_VALUES = {
	login_signup_popup__popup_after: 5,
	interest_selection_popup__popup_after: 5,
	username_popup__popup_after: 5,
	complete_profile_popup__popup_after: 5,
	idle_time_interruption__popup_after: 60,
	get_app_popup__popup_after: 5,
};

export type TActionType = keyof typeof actionTypes;

export const actionTypes = {
	login_signup_popup__enable: 'login-signup-enabled',
	interest_selection_popup__enable: 'interest-selection-popup-enabled',
	username_popup__enable: 'username-popup-enabled',
	complete_profile_popup__enable: 'complete-profile-popup-enabled',
	idle_time_interruption__enable: 'idle-time-interruption-enabled',
	gesture_guidance: 'gestures-enabled',
	// "default" key is common for all disabled state
	default: 'interruption-default',
};

/* Returns the first key with a boolean 'true' value from the object, or 'default' if none is found.  */
export function getFirstTrueBooleanKey(obj: Record<string, any>): TActionType {
	const entry = Object?.entries(obj)?.find(
		([, value]) => typeof value === 'boolean' && value === true,
	);
	return entry ? (entry[0] as TActionType) : 'default';
}
