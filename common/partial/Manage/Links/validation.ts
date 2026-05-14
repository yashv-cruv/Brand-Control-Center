import * as Yup from 'yup';
import { flexibleUrlRegex } from '@lib/regex';
import { MAX_URL_LENGTH } from './constants';

/**
 * Yup validation schema for links based on import source
 */
export const createLinksValidationSchema = () => {
	return Yup.array().of(
		Yup.string()
			.required('This URL seems incomplete or incorrect')
			.matches(flexibleUrlRegex, 'This URL seems incomplete or incorrect')
			.max(MAX_URL_LENGTH, 'This URL is too long'),
	);
};

/**
 * Create conditional validation schema for links field
 */
export const getLinksConditionalValidation = () => {
	return Yup.array().when('importSource', {
		is: (value: 'csv' | 'url') => value === 'url',
		then: () => createLinksValidationSchema(),
		otherwise: () => Yup.array().notRequired(),
	});
};
