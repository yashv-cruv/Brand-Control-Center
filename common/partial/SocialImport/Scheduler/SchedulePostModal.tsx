import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import dayjs from 'dayjs';
import { getCurrentTimeZoneOption, TIME_ZONE } from '@common/data/timeUtils';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import CustomSelect from '@components/CustomSelect';
import Alert from '@components/bootstrap/Alert';
import Checks, { IChecksProps } from '@components/bootstrap/forms/Checks';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { bulkPatchSchedulerAPI, bulkPostSchedulerAPI } from '@lib/api/scheduler';
import {
	convertToUTCISOString,
	convertUTCToTimezone,
	formatISOString,
	formatScheduledPostDate,
} from '../../../../helpers/helpers';
import schedulerMessages from './toastMsg';

type FormValues = {
	scheduleDate: string; // ISO string representing scheduled date & time
	timeZone: string; // Selected time zone value
	/**
	 * Publishing type
	 * - auto_publish: publish automatically
	 * - schedule: publish at selected date & time
	 */
	type: 'auto_publish' | 'scheduled' | 'draft';
	alreadyScheduled: boolean;
};

type TScheduleDetails = {
	scheduleDate: string | null | undefined; // ISO string
	timeZone: string | null | undefined;
};

interface Props {
	source: 'activity' | 'clipitImport' | 'uploadsImport' | 'reschedule'; // Indicates from which page/action the modal is opened
	open: boolean; // Controls modal visibility
	setOpen: (open: boolean) => void; //  Setter to toggle modal open state
	selectedVideoIds?: string[]; // selected post video
	isProcessing?: boolean; // Indicates whether submit action is in progress
	handleCancel: () => void; // Handler for cancel button click
	handleProceed?: (values: FormValues) => void; // Handler triggered on successful submit
	onResponse?: (values?: any) => void; // Notify parent component
	scheduleDetails?: TScheduleDetails;
	isAnySelectedVideoScheduled?: boolean; // Indicates if any of the selected videos are already scheduled (used for activity source)
}

interface RenderOptionProps extends IChecksProps {
	title: string;
	description: string;
}

/* ---------------------------------------------------------------------- */
/* Modal description messages based on source                             */
/* ---------------------------------------------------------------------- */
const MESSAGES = {
	activity: 'Choose when you want this post(s) to go live.',
	clipitImport: 'Choose how you want the content to be published once clips are generated.',
	uploadsImport: "Choose how you want the content to be published once it's uploaded.",
	reschedule: 'Choose when you want this post(s) to go live.',
} as const;

/* ---------------------------------------------------------------------- */
/* Schedule type options based on source                                  */
/* ---------------------------------------------------------------------- */
const SCHEDULE_POST_OPTIONS = {
	activity: [],
	clipitImport: [
		// {
		// 	id: 'draft',
		// 	name: 'type',
		// 	title: 'Save as drafts (manual posting)',
		// 	description:
		// 		'Fetched content will be saved as drafts and can be reviewed and published later from the Activity Dashboard.',
		// },
		{
			id: 'auto_publish',
			name: 'type',
			title: 'Auto Publish',
			description: 'Content will be published automatically after clips are generated.',
		},
		{
			id: 'scheduled',
			name: 'type',
			title: 'Schedule',
			description:
				'Set a specific date and time for the generated content to be published automatically.',
		},
	],
	uploadsImport: [
		// {
		// 	id: 'draft',
		// 	name: 'type',
		// 	title: 'Save as drafts (manual posting)',
		// 	description:
		// 		'Fetched content will be saved as drafts and can be reviewed and published later from the Activity Dashboard.',
		// },
		{
			id: 'auto_publish',
			name: 'type',
			title: 'Auto Publish',
			description: 'Content will be published automatically after uploading.',
		},
		{
			id: 'scheduled',
			name: 'type',
			title: 'Schedule',
			description:
				'Set a specific date and time for the uploaded content to be published automatically.',
		},
	],
	reschedule: [],
} as const;

/* ---------------------------------------------------------------------- */
/* Button configuration based on modal source                             */
/* ---------------------------------------------------------------------- */
const BUTTONS_CONFIG = {
	activity: { text: 'Schedule', icon: '' },
	clipitImport: { text: 'Get clips & Schedule', icon: 'AutoFixHigh' },
	uploadsImport: { text: 'Import & Schedule', icon: 'CustomImport' },
	reschedule: { text: 'Reschedule', icon: '' },
} as const;

/* ---------------------------------------------------------------------- */
/* Renders a single radio option with title and description.              */
/* ---------------------------------------------------------------------- */
const RenderOption: React.FC<RenderOptionProps> = ({
	title,
	description,
	id,
	className,
	...props
}) => {
	return (
		<label htmlFor={id} className='d-flex gap-2'>
			<Checks type='radio' className={`w-16px h-16px ${className}`} id={id} {...props} />
			<p className='fw-14px fw-medium m-0' id={id}>
				{title}
				<br />
				<span className='text-gray-600 fs-12px fw-normal'>{description}</span>
			</p>
		</label>
	);
};

/**
 * Schedule Post Modal
 * Modal used to schedule or auto_publish posts depending on the source (activity, import, reschedule).
 * ------------------------------------------------------------------
 * Scheduler Post Modal Sections:
 * - Schedule type options
 * - Date & time selection
 * - Informational alert
 */
const SchedulePostModal: React.FC<Props> = ({
	open,
	setOpen,
	selectedVideoIds,
	source,
	isProcessing,
	handleCancel,
	handleProceed,
	onResponse,
	scheduleDetails,
	isAnySelectedVideoScheduled,
}) => {
	// Get user's current timezone as default
	const defaultTimeZone = getCurrentTimeZoneOption() ?? TIME_ZONE[0];

	/* --------------------------------------------------------------------------- */
	/* Sets default schedule time to 1:30hr from current time                      */
	/* Returns formatted string for datetime-local input (YYYY-MM-DDTHH:mm)        */
	/* --------------------------------------------------------------------------- */
	// eslint-disable-next-line @typescript-eslint/no-shadow, @typescript-eslint/no-unused-vars
	const getDefaultScheduleDate = (source?: Props['source']) => {
		// Base time (local system time)
		// const baseTime =
		// 	source === 'clipitImport' || source === 'uploadsImport'
		// 		? dayjs().add(1, 'hour').add(90, 'minute')
		// 		: dayjs();
		const baseTime = dayjs().add(90, 'minute');
		// Convert base time to selected timezone
		const timeInSelectedZone = convertUTCToTimezone(
			baseTime.toISOString(),
			defaultTimeZone.value,
		);

		// Format for datetime-local input
		return formatISOString(timeInSelectedZone);
	};

	/* ---------------------------------------------------------------------- */
	/* Local State                                                            */
	/* ---------------------------------------------------------------------- */
	const [isLoading, setIsLoading] = useState(false);
	const [scheduleError, setScheduleError] = useState<string>('');

	/**
	 * Converts UTC ISO string to input field format for the selected timezone
	 */
	const getInitialValue = (isoStr: string, timeZone: string) => {
		// Handle fallback default date & time value
		if (!isoStr) {
			return getDefaultScheduleDate();
		}

		const utcIsoStringToTimezoneIsoString = convertUTCToTimezone(isoStr, timeZone);
		const formatTimezoneIsoStringForInputField = formatISOString(
			utcIsoStringToTimezoneIsoString,
		);
		return formatTimezoneIsoStringForInputField;
	};

	/**
	 * Validates if scheduled time is at least 1:30hr in the future from now
	 */
	const isScheduleTimeValid = (scheduleDate: string, timeZone: string): boolean => {
		if (!scheduleDate || !timeZone) return false;

		// Convert the selected datetime to UTC
		const utcISOString = convertToUTCISOString(scheduleDate, timeZone);
		if (!utcISOString) return false;

		// Calculate the minimum allowed time (current time + 1:30hr)
		const minAllowedTime = dayjs().add(1, 'hour').add(30, 'minute');
		const selectedTime = dayjs(utcISOString);

		// Check if selected time is at least 1:30hr in the future
		return selectedTime.isAfter(minAllowedTime) || selectedTime.isSame(minAllowedTime);
	};

	/* ---------------------------------------------------------------------- */
	/* Initialize Formik form                                                 */
	/* ---------------------------------------------------------------------- */
	const formik = useFormik<FormValues>({
		initialValues: {
			scheduleDate:
				scheduleDetails?.scheduleDate && scheduleDetails?.timeZone
					? getInitialValue(scheduleDetails.scheduleDate, scheduleDetails.timeZone)
					: getDefaultScheduleDate(),
			timeZone: scheduleDetails?.timeZone || defaultTimeZone?.value,
			type: 'auto_publish',
			alreadyScheduled: true,
		},
		onSubmit: (values) => {
			if (source === 'clipitImport' || source === 'uploadsImport') {
				if (values.type === 'scheduled') {
					const isValid = isScheduleTimeValid(values.scheduleDate, values.timeZone);
					if (!isValid) {
						showNotification(schedulerMessages.postScheduling.schedulePost.timeGap, '');
						return;
					}
				}
				handleProceed?.(values);
			} else {
				// Convert the input datetime (in selected timezone) to UTC ISO string
				const utcISOString = convertToUTCISOString(values.scheduleDate, values.timeZone);

				if (!utcISOString) {
					showNotification(
						'Invalid date or timezone format',
						'Please check your date and timezone selection.',
					);
					return;
				}

				// Re-validate at submit time in case time has elapsed since the user set it
				const minAllowedTime = dayjs().add(5, 'minute');
				if (dayjs(utcISOString).isBefore(minAllowedTime)) {
					showNotification(
						source === 'reschedule'
							? schedulerMessages.postScheduling.reschedulePost.timeGap
							: schedulerMessages.postScheduling.schedulePost.timeGap,
						'',
					);
					return;
				}

				const payload = {
					videos: selectedVideoIds,
					posting: {
						posting_type: 'scheduled',
						frequency: {
							frequency_type: 'custom',
							date_time: utcISOString,
							time_zone: values.timeZone,
						},
					},
					...(source === 'activity' && {
						reschedule: values.alreadyScheduled,
					}),
				};

				const apiCall =
					source === 'reschedule'
						? bulkPatchSchedulerAPI(payload)
						: bulkPostSchedulerAPI(payload);

				setIsLoading(true);
				apiCall
					.then(({ code }) => {
						if (code !== 200) {
							showNotification(
								source === 'reschedule'
									? schedulerMessages.postScheduling.reschedulePost.failed
									: schedulerMessages.postScheduling.schedulePost.failed,
								'',
							);
							return;
						}
						showNotification(
							<>
								<Icon icon='check' color='success' size='lg' className='me-2' />
								{source === 'reschedule'
									? schedulerMessages.postScheduling.reschedulePost.success
									: schedulerMessages.postScheduling.schedulePost.success}
							</>,
							source === 'reschedule'
								? schedulerMessages.postScheduling.reschedulePost.description
								: schedulerMessages.postScheduling.schedulePost.description,
						);
						// eslint-disable-next-line @typescript-eslint/no-use-before-define
						handleClose();
						onResponse?.(values);
					})
					.catch(() => {
						showNotification(
							source === 'reschedule'
								? schedulerMessages.postScheduling.reschedulePost.tryAgain
								: schedulerMessages.postScheduling.schedulePost.failed,
							'',
						);
					})
					.finally(() => setIsLoading(false));
			}
		},
	});

	/* ---------------------------------------------------------------------- */
	/* Reset form when modal opens with fresh default values                  */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (open) {
			const newScheduleDate =
				scheduleDetails?.scheduleDate && scheduleDetails?.timeZone
					? getInitialValue(scheduleDetails.scheduleDate, scheduleDetails.timeZone)
					: getDefaultScheduleDate();

			formik.setValues({
				scheduleDate: newScheduleDate,
				timeZone: scheduleDetails?.timeZone || defaultTimeZone?.value,
				type: 'scheduled',
				alreadyScheduled: true,
			});
			setScheduleError('');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	/* ---------------------------------------------------------------------- */
	/* Validate schedule time whenever date or timezone changes               */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (
			formik.values.type === 'scheduled' &&
			formik.values.scheduleDate &&
			formik.values.timeZone
		) {
			if (source === 'activity' || source === 'reschedule') {
				// For activity and reschedule, require at least 5 minutes gap for backend pickup
				const utcISOString = convertToUTCISOString(
					formik.values.scheduleDate,
					formik.values.timeZone,
				);
				const minAllowedTime = dayjs().add(5, 'minute');
				if (utcISOString && dayjs(utcISOString).isBefore(minAllowedTime)) {
					setScheduleError('Schedule time must be at least 5 minutes from now.');
				} else {
					setScheduleError('');
				}
			} else {
				const isValid = isScheduleTimeValid(
					formik.values.scheduleDate,
					formik.values.timeZone,
				);

				if (!isValid) {
					setScheduleError('Schedule time must be at least 1 hour 30 minutes from now.');
				} else {
					setScheduleError('');
				}
			}
		} else {
			setScheduleError('');
		}
	}, [formik.values.scheduleDate, formik.values.timeZone, formik.values.type, source]);

	/* ---------------------------------------------------------------------- */
	/*  Reset form and close modal                                            */
	/* ---------------------------------------------------------------------- */
	const handleClose = () => {
		formik.resetForm();
		setScheduleError('');
		setOpen(false);
	};

	return (
		<Modal
			isOpen={open}
			setIsOpen={() => handleClose()}
			titleId='schedule-post'
			isAnimation={false}
			isCentered>
			<ModalHeader
				setIsOpen={(isOpen) => {
					if (!isOpen) handleClose();
				}}
				className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='schedule-post'>
					Schedule Post(s)
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row g-4'>
					<div className='col-12'>
						<p className='fs-14px fw-medium'>{MESSAGES[source]}</p>
					</div>

					{/* --------------------- Schedule type options -------------------- */}
					{(source === 'clipitImport' || source === 'uploadsImport') && (
						<div className='col-12'>
							<div className='row g-3'>
								{SCHEDULE_POST_OPTIONS[source].map((option) => {
									return (
										<div className='col-12' key={option.id}>
											<RenderOption
												id={option.id}
												value={option.id}
												name={option.name}
												title={option.title}
												description={option.description}
												checked={formik.values.type}
												onChange={formik.handleChange}
											/>
										</div>
									);
								})}
							</div>
						</div>
					)}

					{/* --------------------- Date & time selection -------------------- */}
					{formik.values.type === 'scheduled' && (
						<div className='col-12'>
							<div className='row'>
								<div className='col-12'>
									<p className='m-0 fs-12px fw-medium text-gray-800'>
										Select date and time.
									</p>
								</div>
								<div className='col-6'>
									<Input
										id='scheduleDate'
										type='datetime-local'
										value={formik.values.scheduleDate}
										name='scheduleDate'
										onChange={formik.handleChange}
										// @ts-ignore
										// min={convertToUTCISOString(dayjs.utc().format("YYYY-MM-DDTHH:mm"))}
										// min={dayjs().format('YYYY-MM-DDTHH:mm')} // Optional: Disable past dates for startDate
									/>
								</div>
								<div className='col-6'>
									<CustomSelect
										className='fw-normal'
										options={TIME_ZONE}
										placeholder='Select time zone'
										value={formik.values.timeZone}
										onChange={(val) => formik.setFieldValue('timeZone', val)}
										showSelected
									/>
								</div>
								{/* {scheduleError && (
									<div className='col-12'>
										<p className='text-danger fs-12px fw-medium mb-0 mt-2'>
											{scheduleError}
										</p>
									</div>
								)} */}
							</div>
						</div>
					)}

					{/* Allow user to reschedule posts that are already scheduled */}
					{source === 'activity' && isAnySelectedVideoScheduled && (
						<div className='col-12'>
							<div className='d-flex gap-2 align-items-center'>
								<Checks
									id='showUsername'
									type='checkbox'
									onChange={(e: any) => {
										formik.setFieldValue('alreadyScheduled', e.target.checked);
									}}
									checked={formik.values.alreadyScheduled}
									className='w-16px h-16px cursor-pointer border-gray-300 border'
								/>
								<span>Apply new time for posts that are already scheduled</span>
							</div>
						</div>
					)}

					{/* --------------------- Informational alert -------------------- */}
					{(source === 'activity' || source === 'reschedule') &&
						formik.values.scheduleDate &&
						formik.values.timeZone &&
						(() => {
							// Convert input value to UTC ISO string
							const utcISOString = convertToUTCISOString(
								formik.values.scheduleDate,
								formik.values.timeZone,
							);

							if (!utcISOString) return null;

							// Get formatted dates for both local and scheduled timezone
							const scheduleInfo = formatScheduledPostDate(
								utcISOString,
								formik.values.timeZone,
							);

							if (typeof scheduleInfo === 'string') return null; // Error case

							return (
								<div className='col-12'>
									<Alert className='mt-2 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
										Your {selectedVideoIds?.length} post(s) are scheduled for
										publishing on {scheduleInfo.local.date} at{' '}
										{scheduleInfo.local.time} ({scheduleInfo.timeZone.date} at{' '}
										{scheduleInfo.timeZone.time}{' '}
										{scheduleInfo.timeZone.timeZone})
									</Alert>
								</div>
							);
						})()}
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					color='primary'
					onClick={handleCancel}
					isLink
					isDisable={isProcessing || isLoading}>
					Cancel
				</Button>
				<Button
					icon={isProcessing || isLoading ? '' : BUTTONS_CONFIG[source].icon}
					color='primary'
					onClick={formik.handleSubmit}
					isDisable={
						isProcessing ||
						isLoading ||
						(formik.values.type === 'scheduled' && !!scheduleError)
					}>
					{(isLoading || isProcessing) && <Spinner inButton isSmall />}
					{BUTTONS_CONFIG[source].text}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default SchedulePostModal;
