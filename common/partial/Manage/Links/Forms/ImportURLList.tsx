'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormikProps } from 'formik';
import Button from '@components/bootstrap/Button';
import { ContentEditableInput } from '@components/forms/ContentEditableInput';
import { linkoutValidateAPI } from '@lib/api/manage-links';
import { flexibleUrlRegex } from '@lib/regex';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';

type FormValues = {
	links: string[];
	variant: string;
	onIsValid?: (status: boolean) => void;
};

const ImportURLList = ({
	formik,
	variant,
	onIsValid,
	listUuid,
	isNewList,
	selectedBlockedTab,
}: {
	formik: FormikProps<FormValues>;
	variant: string;
	onIsValid: any;
	listUuid?: string;
	isNewList?: boolean;
	selectedBlockedTab?: 'blocked-links' | 'blocked-domains';
}) => {
	const isBlockedVariant = variant === 'blocked';
	const current = Array.isArray(formik.values.links) ? formik.values.links : [];

	const maxCountReached = current.length >= 10;
	const hasMultiple = current.length > 1;
	const lastUrl = current[current.length - 1]?.trim();

	/* ---------------- API loader & cache ---------------- */

	const [loadingMap, setLoadingMap] = useState<Record<number, boolean>>({});
	const validationCacheRef = useRef<
		Record<string, { exists: boolean; blocked: boolean; invalid: boolean }>
	>({});

	const setLoading = (idx: number, value: boolean) => {
		setLoadingMap((prev) => ({ ...prev, [idx]: value }));
	};

	const isAnyLoading = Object.values(loadingMap).some(Boolean);

	/* ---------------- Helpers ---------------- */

	const getTouchedStatus = useCallback(
		(index: number) =>
			Array.isArray(formik.touched?.links) ? Boolean(formik.touched.links[index]) : false,
		[formik.touched?.links],
	);

	const getFieldError = useCallback(
		(index: number) =>
			Array.isArray(formik.errors?.links)
				? (formik.errors.links[index] as string | undefined)
				: undefined,
		[formik.errors?.links],
	);

	const hasAnyLinkError = useCallback(() => {
		if (!Array.isArray(formik.errors?.links)) return false;
		return formik.errors.links.some(Boolean);
	}, [formik.errors?.links]);

	const isValidUrlFormat = (value: string): boolean => {
		if (!value || typeof value !== 'string') return false;

		try {
			const normalizedValue = value.match(/^https?:\/\//) ? value : `https://${value}`;

			const url = new URL(normalizedValue);

			// Validate hostname (must have at least one dot)
			if (!url.hostname || !url.hostname.includes('.')) {
				return false;
			}

			return true;
		} catch {
			return false;
		}
	};

	/* ---------------- Validation ---------------- */

	const getErrorFromFlags = (flags: { exists: boolean; blocked: boolean; invalid: boolean }) => {
		if (flags.invalid) return 'Invalid URL';
		if (flags.blocked) return 'The blocked links are not allowed';
		if (!isBlockedVariant && flags.exists) return 'This URL already exists';
		return undefined;
	};

	const debounceTimersRef = useRef<Record<number, NodeJS.Timeout>>({});

	const validateLink = async (idx: number, value: string) => {
		if (!value || !isValidUrlFormat(value)) return;
		// Skip API validation if the value doesn't match the flexibleUrlRegex
		if (!flexibleUrlRegex.test(value)) return;

		// ✅ Use cached result (no second API call)
		const cached = validationCacheRef.current[value];
		if (cached) {
			const errorMessage = getErrorFromFlags(cached);
			formik.setFieldTouched(`links.${idx}`, true, false);
			formik.setFieldError(`links.${idx}`, errorMessage || '');
			onIsValid(!errorMessage);
			return;
		}

		try {
			setLoading(idx, true);

			// Normalize URL to ensure it has a protocol before sending to API
			const normalizedValue = value.match(/^https?:\/\//) ? value : `https://${value}`;

			// Build payload based on scenario
			const payload: any = { link: normalizedValue };

			// Scenario 1: Add link to specific list (exclude listId '1', '2' which is "All Links" & "Global Blocked List")
			if (listUuid && listUuid !== '1' && listUuid !== '2') {
				payload.list_uuid = listUuid;
			}

			// Scenario 3: Add link while creating the list
			if (isNewList !== undefined) {
				payload.is_new_list = isNewList;
			}

			// Scenario 2: Add link to global (no additional params, just link)

			const res = await linkoutValidateAPI(payload);
			const flags = {
				exists: Boolean(res?.data?.is_exist),
				blocked: Boolean(res?.data?.is_blocked),
				invalid: Boolean(res?.data?.is_invalid),
			};

			validationCacheRef.current[value] = flags;

			const errorMessage = getErrorFromFlags(flags);

			formik.setFieldTouched(`links.${idx}`, true, false);
			formik.setFieldError(`links.${idx}`, errorMessage || '');
			onIsValid(!errorMessage);
		} catch (error: any) {
			const message = error?.response?.data?.message || 'Unable to validate URL';

			validationCacheRef.current[value] = {
				exists: true,
				blocked: false,
				invalid: false,
			};

			formik.setFieldTouched(`links.${idx}`, true, false);
			formik.setFieldError(`links.${idx}`, message);
			onIsValid(false);
		} finally {
			setLoading(idx, false);
		}
	};

	const validateLinkWithDebounce = (idx: number, value: string) => {
		// If the value does not match the flexible url regex, don't call the API
		if (!flexibleUrlRegex.test(value)) {
			onIsValid(false);
			return;
		}

		// If the value does not match the flexible url regex, don't call the API
		if (!flexibleUrlRegex.test(value)) {
			onIsValid(false);
			return;
		}

		if (debounceTimersRef.current[idx]) {
			clearTimeout(debounceTimersRef.current[idx]);
		}

		debounceTimersRef.current[idx] = setTimeout(() => {
			validateLink(idx, value);
		}, 500);
	};

	useEffect(() => {
		return () => {
			// eslint-disable-next-line react-hooks/exhaustive-deps
			Object.values(debounceTimersRef.current).forEach(clearTimeout);
		};
	}, []);

	/* ---------------- Button State ---------------- */

	const isAddDisabled = !lastUrl || hasAnyLinkError() || isAnyLoading || maxCountReached;

	/* ---------------- Render ---------------- */

	const handleBlur = (idx: number, value: string) => {
		formik.setFieldTouched(`links.${idx}`, true, false);

		const cached = validationCacheRef.current[value];
		if (cached) {
			const errorMessage = getErrorFromFlags(cached);
			if (errorMessage) {
				formik.setFieldError(`links.${idx}`, errorMessage);
			}
		}
	};

	return (
		<div className='d-flex flex-column align-items-start gap-2'>
			{current.map((url, idx) => (
				<div key={`url-${idx?.toString()}`} className='w-100 d-flex align-items-start'>
					<div className='flex-grow-1 position-relative'>
						<ContentEditableInput
							id={`links.${idx}`}
							value={url ?? ''}
							onChange={(val: string) => {
								formik.setFieldValue(`links.${idx}`, val);
								validateLinkWithDebounce(idx, val);
							}}
							onBlur={() => handleBlur(idx, formik.values.links[idx])}
							isTouched={getTouchedStatus(idx)}
							isValid={!getFieldError(idx)}
							invalidFeedback={getFieldError(idx)}
							placeholder={
								selectedBlockedTab === 'blocked-domains'
									? 'Enter the domain you want to block'
									: 'Enter or paste your URL'
							}
							allowEnterKey={false}
							allowPasteNewLines={false}
						/>
					</div>

					{hasMultiple && (
						<Button
							icon='Delete'
							isLink
							className='ms-1 text-gray-600 flex-shrink-0'
							onClick={() => {
								const updated = current.filter((_, i) => i !== idx);
								formik.setFieldValue('links', updated);
							}}
						/>
					)}
				</div>
			))}

			{!maxCountReached && (
				<Button
					// icon='Add'
					color='primary'
					type='button'
					isLink
					isDisable={isAddDisabled}
					onClick={() => {
						if (isAddDisabled) return;
						formik.setFieldValue('links', [...current, '']);
					}}>
					{isAnyLoading ? (
						<Spinner isSmall className='me-2' />
					) : (
						<Icon icon='add' size='lg' className='me-1' />
					)}
					{selectedBlockedTab === 'blocked-domains' ? 'Add Domain' : 'Add URL'}
				</Button>
			)}
		</div>
	);
};

export { ImportURLList };
