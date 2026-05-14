import { useState, useEffect, useRef } from 'react';
import { FormikProps } from 'formik';
import { fetchMetaDataAPI, validateURLAPI } from '@lib/api/onbordingstep';
import { flexibleUrlRegex } from '@lib/regex';
import { debounce } from '../../../../helpers/helpers';

const URL_ERROR_MESSAGES = {
	invalid_url: 'Invalid URL',
	global_domain_blocked: 'This link has been blocked. Please add a different link',
	brand_linkout_link_blocked: 'This link has been blocked. Please add a different link',
	brand_linkout_domain_blocked: 'This link has been blocked. Please add a different link',
} as const;

type TFormValues = {
	url: string;
	linkTitle: string;
};

interface UseUrlValidationProps {
	formik: FormikProps<TFormValues>;
	setImageURL: (url: string | null) => void;
	convertImageUrlToBlob: (url: string) => void;
	brandId?: number;
}

const fetchURLMetadataDebounce = debounce(
	({
		url,
		formik,
		setImageURL,
		convertImageUrlToBlob,
		setIsFetching,
		setServerValidationError,
		brandId,
		skipMetadata,
	}) => {
		// First validate the URL
		validateURLAPI({
			url,
			is_linkout: true,
			...(brandId && { brand_id: brandId }),
		})
			.then((validateRes: any) => {
				if (validateRes.data?.valid_url === false) {
					// URL is not valid, show error and stop
					const reason = validateRes.data.reason || 'invalid_url';
					const errorMessage =
						(URL_ERROR_MESSAGES[reason as keyof typeof URL_ERROR_MESSAGES] as string) ||
						URL_ERROR_MESSAGES.invalid_url;

					formik.setFieldValue('linkTitle', '');
					setImageURL(null);
					setServerValidationError(errorMessage);
					formik.setFieldTouched('url', true, false);
					formik.setFieldError('url', errorMessage);
					setIsFetching(false);
				} else {
					setServerValidationError('');
					if (skipMetadata) {
						// title/image already set from suggestion, skip fetch
						setIsFetching(false);
						return;
					}
					// URL is valid, proceed to fetch metadata
					fetchMetaDataAPI({ url })
						.then((res: any) => {
							if (res.data) {
								formik.setFieldValue('linkTitle', res.data.title ?? '');
								if (res.data.image) {
									setImageURL(res.data.image);
									convertImageUrlToBlob(res.data.image);
								}
							}
						})
						.catch(() => {
							formik.setFieldValue('linkTitle', '');
							setImageURL(null);
						})
						.finally(() => setIsFetching(false));
				}
			})
			.catch(() => {
				// Error during validation
				const errorMsg = 'Failed to validate URL';
				setServerValidationError(errorMsg);
				formik.setFieldTouched('url', true, false);
				formik.setFieldError('url', errorMsg);
				formik.setFieldValue('linkTitle', '');
				setImageURL(null);
				setIsFetching(false);
			});
	},
	500,
);

export const useUrlValidation = ({
	formik,
	setImageURL,
	convertImageUrlToBlob,
	brandId,
}: UseUrlValidationProps) => {
	const [urlInputVal, setUrlInputVal] = useState('');
	const [isFetching, setIsFetching] = useState(false);
	const [serverValidationError, setServerValidationError] = useState<string>('');
	const skipNextFetchRef = useRef(false);

	const handleURLChange = (e: React.ChangeEvent<HTMLInputElement>, skip = false) => {
		skipNextFetchRef.current = skip;
		setIsFetching(!skip);
		setServerValidationError('');
		formik.handleChange(e);
		if (skip) {
			// Clear any stale server-set field errors; setFieldValue triggers Yup revalidation
			formik.setFieldError('url', undefined);
			formik.setFieldValue('url', e.target.value, true);
		}
		setUrlInputVal(e.target.value);
	};

	useEffect(() => {
		if (skipNextFetchRef.current) {
			skipNextFetchRef.current = false;
			return;
		}
		setIsFetching(true);
		if (flexibleUrlRegex.test(urlInputVal)) {
			fetchURLMetadataDebounce({
				url: urlInputVal,
				formik,
				setImageURL,
				convertImageUrlToBlob,
				setIsFetching,
				setServerValidationError,
				brandId,
				skipMetadata: false,
			});
		} else {
			setIsFetching(false);
			formik.setFieldValue('linkTitle', '');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlInputVal]);

	return {
		urlInputVal,
		isFetching,
		serverValidationError,
		handleURLChange,
	};
};
