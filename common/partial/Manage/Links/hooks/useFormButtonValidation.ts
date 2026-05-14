import { useMemo } from 'react';

interface UseFormValidationProps {
	formik: any;
	isValidURL: boolean;
	variant?: 'blocked' | 'custom' | 'global' | 'create';
	mode?: 'create' | 'edit';
	initialValues?: any;
}

/**
 * Helper function to compare arrays content-wise, ignoring order
 */
const arraysHaveSameContent = (arr1: any[] = [], arr2: any[] = []): boolean => {
	if (arr1.length !== arr2.length) return false;

	// For each item in arr1, check if it exists in arr2
	return arr1.every((item1) => {
		return arr2.some((item2) => {
			// For objects, compare by JSON stringify
			// For primitives, direct comparison
			if (typeof item1 === 'object' && item1 !== null) {
				return JSON.stringify(item1) === JSON.stringify(item2);
			}
			return item1 === item2;
		});
	});
};

/**
 * Custom hook to handle form button validation logic
 */
export const useFormButtonValidation = ({
	formik,
	isValidURL,
	variant,
	mode,
	initialValues,
}: UseFormValidationProps) => {
	const hasEmptyLinks = useMemo(() => {
		return (
			formik.values.importSource === 'url' &&
			formik.values.links?.some((link: string) => !link.trim())
		);
	}, [formik.values.importSource, formik.values.links]);

	const hasFormikErrors = useMemo(() => {
		return (
			formik.values.importSource === 'url' &&
			Array.isArray(formik.errors?.links) &&
			formik.errors.links.some(Boolean)
		);
	}, [formik.values.importSource, formik.errors?.links]);

	const hasChanges = useMemo(() => {
		if (mode === 'edit' && initialValues) {
			// Check if name has changed
			const nameChanged = formik.values.name !== initialValues.name;

			// Check if communities/groups have changed (ignoring array order)
			const communitiesChanged = !arraysHaveSameContent(
				formik.values.communities,
				initialValues.communities,
			);
			const groupsChanged = !arraysHaveSameContent(
				formik.values.groups,
				initialValues.groups,
			);

			return nameChanged || communitiesChanged || groupsChanged;
		}
		return formik.dirty;
	}, [mode, formik.dirty, formik.values, initialValues]);

	const isButtonDisabled = useMemo(() => {
		// Common checks - in edit mode, use custom change detection
		if (!hasChanges || formik.isSubmitting) return true;

		// Edit mode - only check if name is valid
		if (mode === 'edit') {
			return !formik.isValid;
		}

		// CSV mode - must have a file
		if (formik.values.importSource === 'csv') {
			return !formik.values.csvFile;
		}

		// URL mode - must have valid URLs and no empty links
		if (formik.values.importSource === 'url') {
			// For blocked variant: only check empty links and formik validation errors
			if (variant === 'blocked') {
				return hasEmptyLinks || hasFormikErrors;
			}
			// For other variants: also check API validation (isValidURL)
			return !isValidURL || hasEmptyLinks || hasFormikErrors;
		}

		return false;
	}, [
		hasChanges,
		formik.isSubmitting,
		formik.isValid,
		formik.values.importSource,
		formik.values.csvFile,
		mode,
		variant,
		isValidURL,
		hasEmptyLinks,
		hasFormikErrors,
	]);

	return {
		hasEmptyLinks,
		hasFormikErrors,
		isButtonDisabled,
	};
};
