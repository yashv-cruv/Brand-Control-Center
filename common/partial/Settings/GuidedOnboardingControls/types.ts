import { FormikProps } from 'formik';

export type TFormikProps = FormikProps<any>;
export type TDeviceType = 'web' | 'mobile';
export type TWebCtaType = 'both' | 'app' | 'login' | string;
export interface IGuidedOnboardingControlsProps {
	mobile: any;
	web: any;
	webCtaType: TWebCtaType;
	onSaveSuccess: () => Promise<void>;
}
