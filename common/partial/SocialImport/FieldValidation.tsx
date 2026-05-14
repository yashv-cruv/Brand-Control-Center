import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import CustomSelect from '@components/CustomSelect';
import { getMapVideoFieldsAPI } from '@lib/api/rssFeed';
import OCTOGIF from '@assets/GIF/gathering-high.gif';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { SelectOption } from './type';

type FieldConfig = {
	key: string;
	label: string;
	required?: boolean;
};

type Props = {
	urlIsExist?: boolean;
	urlType?: string;
	fieldValue?: string;
	onMappingChange?: (mapping: Record<string, string>) => void;
	initialValue?: Record<string, string>;
	onLoadingChange?: (loading: boolean) => void;
	onError?: (error: string) => void;
	onRequiredFieldError?: (error: string) => void;
	authorisationValues?: {
		is_authorisation_available: boolean;
		authorization: {
			type: string;
			username?: string;
			password?: string;
			token?: string;
		};
	};
};

const REQUIRED_FIELDS: FieldConfig[] = [
	{ key: 'video_id', label: 'video_id', required: true },
	{ key: 'video_url', label: 'video_url', required: true },
	{ key: 'video_description', label: 'video_description', required: true },
	{ key: 'duration', label: 'Duration', required: false },
	{ key: 'thumbnail', label: 'Thumbnail', required: false },
	{ key: 'published_at', label: 'Published At', required: false },
];

const FieldValidation: React.FC<Props> = ({
	urlIsExist,
	urlType,
	fieldValue,
	onMappingChange,
	initialValue,
	onLoadingChange,
	onError,
	onRequiredFieldError,
	authorisationValues,
}) => {
	const [loading, setLoading] = useState(false);
	const [tempMapping, setTempMapping] = useState<
		Record<string, { path: string; confidence: number }>
	>({});
	const [requiredFieldError, setRequiredFieldError] = useState<string>('');

	// store API data for reuse (for confidence on change)
	const apiDataRef = useRef<any>(null);

	// store options for each field to avoid re-computation on every change
	const optionsRef = useRef<Record<string, SelectOption[]>>({});

	// process API predictions and map to our required fields
	const processPredictions = (predictions: any[], fields: FieldConfig[], allPaths: string[]) => {
		const mapping: Record<string, { path: string; confidence: number }> = {};
		const optionsMap: Record<string, SelectOption[]> = {};

		fields.forEach((field) => {
			const prediction = predictions.find((p) => p.og_key === field.key);

			let predictionOptions: SelectOption[] = [];

			if (prediction?.match_result?.length) {
				const sorted = [...prediction.match_result].sort(
					(a, b) => b.confidence_score - a.confidence_score,
				);

				predictionOptions = sorted.map((item) => ({
					label: `${item.json_path}`,
					value: item.json_path,
					confidence: item.confidence_score,
				}));

				// auto-select best match
				mapping[field.key] = {
					path: sorted[0].json_path,
					confidence: sorted[0].confidence_score,
				};
			} else {
				mapping[field.key] = {
					path: '',
					confidence: 0,
				};
			}

			// Add all available paths (avoid duplicates)
			const availableOptions: SelectOption[] = allPaths
				.filter((path) => !predictionOptions.some((opt) => opt.value === path))
				.map((path) => ({
					label: path,
					value: path,
					confidence: 0,
				}));

			// Merge both
			optionsMap[field.key] = [...predictionOptions, ...availableOptions];
		});

		return { mapping, optionsMap };
	};

	const isAuthValid = () => {
		if (!authorisationValues?.is_authorisation_available) return true;

		const auth = authorisationValues?.authorization;

		if (auth?.type === 'basic') {
			return !!auth.username && !!auth.password;
		}

		if (auth?.type === 'bearer') {
			return !!auth.token;
		}

		return false;
	};

	useEffect(() => {
		if (initialValue && Object.keys(initialValue).length > 0) {
			return;
		}
		if (urlIsExist && fieldValue) {
			// Skip API if auth is invalid
			if (!isAuthValid()) {
				console.warn('Authorization is incomplete, skipping API call');
				return;
			}

			const fetchJson = async () => {
				const sourceMap: Record<string, string> = {
					rss: 'uploads_rss',
					xml: 'uploads_xml',
					json: 'uploads_json',
				};

				const apiSource = sourceMap[urlType as keyof typeof sourceMap] || 'uploads_rss';

				setLoading(true);
				onLoadingChange?.(true);
				onError?.('');

				try {
					const payload = {
						url: fieldValue,
						source: apiSource,
						...(authorisationValues?.is_authorisation_available && {
							is_authorisation_available: true,
							authorization: authorisationValues.authorization,
						}),
					};

					const response = await getMapVideoFieldsAPI(payload);

					if (response?.data?.error) {
						onError?.(response?.data?.error);
						return;
					}

					if (response.code === 200) {
						const apiDummyData = response.data;
						const firstItem = apiDummyData.predictions[0];

						// store data for later (onChange usage)
						apiDataRef.current = firstItem;

						const { mapping, optionsMap } = processPredictions(
							apiDummyData.predictions,
							REQUIRED_FIELDS,
							apiDummyData.availabe_paths,
						);

						setTempMapping(mapping);
						optionsRef.current = optionsMap;
					} else {
						console.error('API error');
					}
				} catch (error) {
					console.error('Error uploading video:', error);
				} finally {
					setLoading(false);
					onLoadingChange?.(false);
				}
			};

			fetchJson();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlIsExist, fieldValue, initialValue, authorisationValues]);

	/* -------------------- Handle Change -------------------- */
	const handleChange = (key: string, value: string | number) => {
		const selectedPath = String(value);

		setTempMapping((prev) => {
			const selectedOption = optionsRef.current[key]?.find(
				(opt) => opt.value === selectedPath,
			);

			return {
				...prev,
				[key]: {
					path: selectedPath,
					confidence: selectedOption?.confidence || 0, // ✅ correct source
				},
			};
		});
	};

	const handleClearFieldValue = (key: string) => {
		const updatedMapping = { ...tempMapping };
		delete updatedMapping[key];
		setTempMapping(updatedMapping);
	};

	// whenever tempMapping changes, pass mapping to parent and validate required fields
	useEffect(() => {
		if (Object.keys(tempMapping).length === 0) return;

		const formattedMapping: Record<string, string> = {};

		Object.keys(tempMapping).forEach((key) => {
			if (tempMapping[key]?.path) {
				formattedMapping[key] = tempMapping[key].path;
			}
		});

		onMappingChange?.(formattedMapping);

		const missingRequired = REQUIRED_FIELDS.filter(
			(field) => field.required && !tempMapping[field.key]?.path,
		);

		if (missingRequired.length > 0) {
			const errorMsg = `Required fields not mapped: ${missingRequired.map((f) => f.key).join(', ')}`;
			setRequiredFieldError(errorMsg);
			onRequiredFieldError?.(errorMsg);
		} else {
			setRequiredFieldError('');
			onRequiredFieldError?.('');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tempMapping, onMappingChange]);

	// if initialValue is provided (e.g. from saved mapping), set it up
	useEffect(() => {
		if (initialValue) {
			const mapping: Record<string, { path: string; confidence: number }> = {};

			REQUIRED_FIELDS.forEach((field) => {
				const path = initialValue[field.key] || '';

				mapping[field.key] = {
					path,
					confidence: 0, // no API → no confidence
				};
			});

			setTempMapping(mapping);

			// also set options so dropdown works
			const optionsMap: Record<string, SelectOption[]> = {};

			REQUIRED_FIELDS.forEach((field) => {
				optionsMap[field.key] = Object.values(initialValue).map((path) => ({
					label: path,
					value: path,
					confidence: 0,
				}));
			});

			optionsRef.current = optionsMap;
		}
	}, [initialValue]);

	/* -------------------- UI -------------------- */
	return (
		<div className='border border-gray-300 border-radius-12'>
			<div
				className={classNames(
					'd-flex align-items-center justify-content-between bg-gray-100 p-3 py-2.5 rounded-top-2',
				)}>
				<p className='fs-14px fw-semibold mb-0'>
					{urlType === 'json' ? 'JSON' : 'XML'} Field Validation{' '}
					{!loading && Object.keys(tempMapping).length > 0 && fieldValue && (
						<span className='bg-rico-200 text-success px-2 py-0 border-radius-8 border border-rico-600 fs-12px fw-medium ms-2'>
							Fields matched
						</span>
					)}
				</p>
			</div>
			{/*  -------------------- Fields -------------------- */}
			<div className='position-relative'>
				{REQUIRED_FIELDS.map((field, index) => (
					<div
						key={field.key}
						className={classNames(
							'd-flex align-items-center justify-content-between p-3',
							{
								'border-bottom': index !== REQUIRED_FIELDS.length - 1,
							},
						)}>
						{/*  -------------------- Fields Label -------------------- */}
						<div className='w-auto'>
							<span className='text-gray-900'>{field.label}</span>
						</div>

						{/*  -------------------- Fields Dropdown -------------------- */}
						<div className='d-flex align-items-center gap-4 w-75'>
							<span
								className={
									field.required
										? 'text-danger fs-10px bg-flamingo-200 px-2 py-1 border-radius-4'
										: 'text-gray-600 fs-10px bg-light px-2 py-1 border-radius-4'
								}>
								{field.required ? 'Required' : 'Optional'}
							</span>
							<CustomSelect
								options={optionsRef.current[field.key] || []}
								placeholder='Select field'
								value={tempMapping[field.key]?.path ?? ''}
								onChange={(value) => handleChange(field.key, value)}
								showSelected
								className='w-100'
								isMatched={!!tempMapping[field.key]?.path}
								matchPercentage={
									tempMapping[field.key]?.confidence > 0
										? tempMapping[field.key]?.confidence
										: undefined
								}
								optionMaxWidth={185}
							/>
							{!field.required && tempMapping[field.key]?.path && (
								<Button
									className='p-0 m-0'
									isLink
									onClick={() => handleClearFieldValue(field.key)}>
									<Icon icon='Close' className='w-20px h-20px text-gray-600' />
								</Button>
							)}
						</div>
					</div>
				))}
				{/*  -------------------- Required Field Error -------------------- */}
				{!loading && requiredFieldError && (
					<div className='px-3 py-2 text-danger fs-12px border-top'>
						{requiredFieldError}
					</div>
				)}
				{/*  -------------------- GIF OCTA -------------------- */}
				{loading && (
					<div
						className='position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white border-radius-12 flex-column'
						style={{
							opacity: 0.9,
						}}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={OCTOGIF}
							alt='OCTO'
							width={120}
							height={120}
							className='rounded-circle mb-3'
						/>
						<p className='text-center fs-16px text-gray-800'>
							AI is mapping the required fields...{' '}
						</p>
						<p className='text-center fs-12px text-gray-800'>
							This process takes approximately 10-15 seconds.{' '}
						</p>
					</div>
				)}
			</div>
		</div>
	);
};

export default FieldValidation;
