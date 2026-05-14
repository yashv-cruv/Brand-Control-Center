import React, { FC, useEffect, useRef, useState } from 'react';
import { useFormikContext } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import useDebounce from '@hooks/useDebounce';
import { getSchedulerTitleCheckedAPI } from '@lib/api/scheduler';
import { FormValues } from './type';

interface Props {
	index: number;
	isEditMode?: boolean;
	initialName?: string;
	method?: string;
}

const SchedulerNameField: FC<Props> = ({ index, isEditMode, initialName, method }) => {
	const { values, errors, touched, setFieldValue, setFieldTouched, setFieldError } =
		useFormikContext<FormValues>();

	const abortControllerRef = useRef<AbortController | null>(null);
	const schedulerError = errors.schedulers?.[index];

	const [schedulerNameToValidate, setSchedulerNameToValidate] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	/* -------------------------------------------------------------------------- */
	/* Debounced scheduler name validation with API call                           */
	/* - Runs on initial load (edit mode)                                          */
	/* - Runs on every change while typing (debounced)                             */
	/* - Prevents race conditions using AbortController                            */
	/* -------------------------------------------------------------------------- */
	const debouncedValidateSchedulerName = useDebounce(
		async (value: string) => {
			// Skip empty values
			if (!value) return;

			// Client-side validation before API call
			if (value.length < 3) {
				setFieldError(
					`schedulers.${index}.name`,
					'Scheduler name must be at least 3 characters',
				);
				return;
			}

			// Cancel any in-flight API request to avoid race conditions
			abortControllerRef.current?.abort();
			const controller = new AbortController();
			abortControllerRef.current = controller;

			setIsLoading(true);

			try {
				// API call to check scheduler name uniqueness
				const res = await getSchedulerTitleCheckedAPI({
					title: value,
					source: method === 'social_import' ? 'social_import' : 'uploads_rss',
				});

				// Show error if name already exists
				if (res.data.exists) {
					setFieldError(`schedulers.${index}.name`, 'Scheduler name already exists');
				} else {
					// setFieldError(`schedulers.${index}.name`, '');
				}
			} catch (err) {
				// Ignore aborted requests (expected during fast typing)
			} finally {
				setIsLoading(false);
			}
		},
		500, // Debounce delay in milliseconds
	);

	/* -------------------------------------------------------------------------- */
	/* Trigger validation ON INITIAL LOAD (Edit mode)                              */
	/* - Runs once when SchedulerItem mounts                                       */
	/* - Ensures existing scheduler name is validated immediately                 */
	/* -------------------------------------------------------------------------- */
	useEffect(() => {
		const name = values.schedulers[index]?.name;
		if (!name) return;
		// Mark field as touched so validation errors are visible immediately
		setFieldTouched(`schedulers.${index}.name`, true, false);

		// Create mode → always validate
		// Edit mode → only if name differs
		if (!isEditMode || initialName !== name) {
			setSchedulerNameToValidate(name);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/* -------------------------------------------------------------------------- */
	/* Trigger debounced validation whenever scheduler name changes                */
	/* - Fired both on initial load and on user typing                             */
	/* -------------------------------------------------------------------------- */
	useEffect(() => {
		if (!schedulerNameToValidate) return;

		debouncedValidateSchedulerName(schedulerNameToValidate);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [schedulerNameToValidate]);

	return (
		<div className='col-12 my-4'>
			<FormGroup
				className='position-relative'
				id={`schedulers.${index}.name`}
				label='Scheduler Name'
				currentCharLength={values.schedulers[index].name.length}
				charLength={24}
				isRequired>
				<div className='position-absolute end-0 z-6 translate-middle-y me-1 margin-top-15'>
					<Spinner isSmall color='primary' className={isLoading ? 'd-block' : 'd-none'} />
				</div>
				<Input
					type='text'
					name={`schedulers.${index}.name`}
					value={values.schedulers[index].name}
					onChange={(e: any) => {
						// eslint-disable-next-line prefer-destructuring
						const value = e.target.value;

						setFieldValue(`schedulers.${index}.name`, value);

						// mark touched immediately
						setFieldTouched(`schedulers.${index}.name`, true, false);

						if (!isEditMode || initialName !== value) {
							setSchedulerNameToValidate(value);
						}
					}}
					onBlur={() => {
						setFieldTouched(`schedulers.${index}.name`, true, false);
					}}
				/>
			</FormGroup>
			{/* Display validation error */}
			{typeof schedulerError === 'object' &&
				schedulerError?.name &&
				touched.schedulers?.[index]?.name && (
					<div className='mt-1 small text-danger'>{schedulerError.name}</div>
				)}
		</div>
	);
};

export default SchedulerNameField;
