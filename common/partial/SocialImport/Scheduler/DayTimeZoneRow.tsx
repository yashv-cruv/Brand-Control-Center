import React, { useEffect, useRef } from 'react';
import { useFormikContext } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import { TIME_ZONE } from '@common/data/timeUtils';
import { addMinutesToTime } from './functions';

/* -------------------------------------------------------------------------- */
/* PROPS                                                                      */
/* -------------------------------------------------------------------------- */
interface Props {
	index: number; // Index of the scheduler row inside Formik's schedulers array
	dayField: string; // Formik field name for day selection (e.g. 'day')
	timeField: string; // Formik field name for time selection (e.g. 'importTime' or 'postTime')
	timeZoneField: string; // Formik field name for time zone selection
	isEditMode?: boolean; // Flag to indicate if the scheduler is in edit mode (true) or create mode (false)

	/**
	 * Configuration for the day dropdown
	 */
	dayConfig: {
		label: string;
		options: any[];
		disabled: boolean;
	};
}

/**
 * Day Time Zone Row
 * ------------------------------------------------------------------
 * Day Time Zone Row Sections:
 * - Day dropdown selection
 * - Time selection from date picker
 * - Time zone dropdown selection
 */
const DayTimeZoneRow: React.FC<Props> = ({
	index,
	dayField,
	timeField,
	timeZoneField,
	dayConfig,
	isEditMode,
}) => {
	// Access Formik state and helpers
	const { values, setFieldValue } = useFormikContext<any>();

	/**
	 * Time difference (in minutes) between import time and post time
	 * 240 minutes = 4 hours
	 */
	const MINUTES = 240;

	// Import time value for the current scheduler row
	// eslint-disable-next-line prefer-destructuring
	const importTime = values.schedulers[index].importTime;

	// Import frequency value for the current scheduler row
	// eslint-disable-next-line prefer-destructuring
	const importFrequency = values.schedulers[index].importFrequency;

	// Tracks the previous importFrequency so we can distinguish
	// Formik re-initialization (edit load) from genuine user changes.
	const prevImportFrequencyRef = useRef<string | null>(null);

	/**
	 * Sync scheduler fields based on import settings.
	 *
	 * - When the active time field is `postTime` and `importTime` changes,
	 *   automatically sets `postTime` to `importTime + 4 hours`.
	 *
	 * - Maps `importFrequency` to the corresponding `postFrequency`,
	 *   but ONLY when the user actively changes the import frequency
	 *   (not on initial mount or Formik re-initialization from API data).
	 */
	useEffect(() => {
		const prevFrequency = prevImportFrequencyRef.current;
		const isUserChange = prevFrequency !== null && prevFrequency !== importFrequency;
		prevImportFrequencyRef.current = importFrequency;

		if (timeField === 'postTime' && importTime && !values.schedulers[index].postTime) {
			const nextPostTime = addMinutesToTime(importTime, MINUTES);
			setFieldValue(`schedulers.${index}.postTime`, nextPostTime);
		}

		// Only sync postFrequency when the user actively changes importFrequency
		if (isUserChange) {
			if (importFrequency === 'weekly') {
				setFieldValue(`schedulers.${index}.postFrequency`, 'postWeekly');
			}
			if (importFrequency === 'monthly') {
				setFieldValue(`schedulers.${index}.postFrequency`, 'postMonthly');
			}
		}

		if (
			values.schedulers[index].importFrequency === 'hourly' &&
			!values.schedulers[index][dayField]
		) {
			setFieldValue(`schedulers.${index}.${dayField}`, 1);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [importTime, index, setFieldValue, timeField, importFrequency]);

	// Sync postTimeZone with importTimeZone when timeZoneField is 'postTimeZone'
	useEffect(() => {
		if (timeZoneField === 'postTimeZone') {
			const importTZ = values.schedulers[index].importTimeZone;
			const postTZ = values.schedulers[index].postTimeZone;

			if (importTZ && importTZ !== postTZ) {
				setFieldValue(`schedulers.${index}.postTimeZone`, importTZ);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [values.schedulers[index].importTimeZone]);

	return (
		<div className='row mb-4'>
			{/* --------------------- Day dropdown selection -------------------- */}
			<div className='col-4'>
				<p className='fs-14px fw-medium mb-2'>
					{dayConfig.label}
					{!dayConfig.disabled && <span className='text-danger'>*</span>}
				</p>
				<CustomSelect
					options={dayConfig.options}
					placeholder='Select day'
					value={values.schedulers[index][dayField]}
					onChange={(val) => setFieldValue(`schedulers.${index}.${dayField}`, val)}
					disabled={dayConfig.disabled}
					showSelected
				/>
			</div>

			{/* --------------------- Time selection from date picker -------------------- */}
			<div className='col-4'>
				<p className='fs-14px fw-medium mb-2'>
					{values.schedulers[index].importFrequency === 'hourly' ? 'Starting At' : 'Time'}
					<span className='text-danger'>*</span>
				</p>
				<FormGroup>
					<Input
						type='time'
						value={values.schedulers[index][timeField] || ''}
						onChange={(e: any) => {
							const selectedTime = e.target.value;

							setFieldValue(`schedulers.${index}.${timeField}`, selectedTime);

							// If this row is controlling importTime, update postTime automatically
							if (
								timeField === 'importTime' &&
								selectedTime &&
								values.schedulers[index].postingType === 'scheduled'
							) {
								const nextPostTime = addMinutesToTime(selectedTime, MINUTES);
								setFieldValue(`schedulers.${index}.postTime`, nextPostTime);
							}
						}}
					/>
				</FormGroup>
			</div>

			{/* --------------------- Time zone dropdown selection -------------------- */}
			<div className='col-4'>
				<p className='fs-14px fw-medium mb-2'>
					Time zone <span className='text-danger'>*</span>
				</p>
				<Tooltips
					className={isEditMode ? 'd-block mb-3' : 'd-none'}
					placement='right'
					title='Posting timezone is automatically set based on the import timezone'>
					<div>
						<CustomSelect
							options={TIME_ZONE}
							placeholder='Select time zone'
							value={values.schedulers[index][timeZoneField]}
							onChange={(val) =>
								setFieldValue(`schedulers.${index}.${timeZoneField}`, val)
							}
							showSelected
							disabled={isEditMode}
						/>
					</div>
				</Tooltips>
			</div>
		</div>
	);
};

export default DayTimeZoneRow;
