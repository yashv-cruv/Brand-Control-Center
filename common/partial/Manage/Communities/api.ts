import { FormikProps } from 'formik';
import { validateCommunityHandleAPI } from '@lib/api/community';
import { debounce } from '../../../../helpers/helpers';

type TDebounceProps = {
	val: string;
	formik: FormikProps<{ handle: string }>;
	setIsValidating: (arg: boolean) => void;
};

export const debouncedHandleValidate = debounce(
	({ val, formik, setIsValidating }: TDebounceProps) => {
		// Don't validate empty or too short values - let Yup handle required/min validation
		if (!val || val.trim().length < 3) {
			setIsValidating(false);
			return;
		}

		setIsValidating(true);
		validateCommunityHandleAPI(val)
			.then((data) => {
				// Handle is already taken - show error
				if (!data.data.is_valid) {
					formik.setFieldError(
						'handle',
						"This handle isn't available. Choose a different handle",
					);
					formik.setFieldTouched('handle', true);
				}
				// Handle is available - clear any existing errors
				else {
					formik.setFieldError('handle', undefined);
					formik.setFieldTouched('handle', true);
				}
			})
			.catch((error) => {
				let errorMessage = 'Unable to validate handle. Please try again.';

				if (error.response?.data?.code === '5231') {
					errorMessage = 'Invalid handle';
				}

				formik.setFieldError('handle', errorMessage);
				formik.setFieldTouched('handle', true);
				console.error('COMMUNITY HANDLE VALIDATE ERROR::', error);
			})
			.finally(() => setIsValidating(false));
	},
	400,
);
