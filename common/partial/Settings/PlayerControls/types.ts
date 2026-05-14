import { FormikProps } from 'formik';

export type TFormikProps = FormikProps<any>;
export type TReactionType = 'spark' | 'like' | 'thumbs_up' | 'laugh' | 'support' | 'custom';
export interface IPlayerControls {
	web: any;
	mobile: any;
	reactionType: TReactionType;
	onSaveSuccess: () => Promise<void>;
}
