import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { updateBrandShareAPI } from '@lib/api/agreement';
import classNames from 'classnames';
import { isNaN, useFormik } from 'formik';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const WatchTimeRateInput = ({ agreementDetails, isSuperAdmin }: any) => {
	const [minuteValue, setMinuteValue] = useState<any>(0.02);
	const [error, setError] = useState('');
	const [isEditing, setIsEditing] = useState(false);
	const [isEditingDetails, setIsEditingDetails] = useState(false);
	const spanRef = useRef<HTMLSpanElement>(null);
	const [inputWidth, setInputWidth] = useState(50);
	const [noteLoading, setNoteLoading] = useState(false);
	const [minuteLoading, setMinuteLoading] = useState(false);

	useEffect(() => {
		setMinuteValue(agreementDetails?.costPerMinute);
	}, [agreementDetails?.costPerMinute]);

	const validateValue = (value: string) => {
		const num = parseFloat(value);
		if (!value || isNaN(num)) return 'Value must be a number';
		if (num < 0.01 || num > 9.99) return 'Value must be between 0.01 and 9.99';
		if (!/^\d{0,2}(\.\d{0,2})?$/.test(value)) return 'Only up to 2 decimal places allowed';
		return '';
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		if (/^[0-9]*\.?[0-9]*$/.test(value)) {
			setMinuteValue(value);
			setError(validateValue(value));
		}
	};

	const handleCancel = () => {
		setIsEditing(false);
		setError('');
	};
	const handleSave = () => {
		const payload = {
			cost_per_minute: Number(minuteValue),
		};
		setMinuteLoading(true);
		updateBrandShareAPI(payload)
			.then((data) => {
				if (data.code === 200) {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Pricing
							of video minute watch time has been updated.
						</>,
						'',
					);
					setIsEditing(false);
				}
			})
			.catch(() => showNotification('Error', 'Please try again later'))
			.finally(() => setMinuteLoading(false));
	};

	const formik = useFormik({
		initialValues: { termDetails: agreementDetails.notes ?? '' },
		enableReinitialize: true,
		onSubmit: (values) => {
			const payload = {
				brand_share: Number(agreementDetails.brand),
				genuin_share: Number(agreementDetails.genuin),
				notes: values.termDetails,
			};
			setNoteLoading(true);
			updateBrandShareAPI(payload)
				.then((data) => {
					if (data.code === 200) {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Note updated successfully.
							</>,
							'',
						);
						setIsEditingDetails(false);
					}
				})
				.catch(() => showNotification('Error', 'Please try again later'))
				.finally(() => setNoteLoading(false));
		},
	});

	const handleEditDetailsCancel = () => {
		formik.resetForm();
		setIsEditingDetails(false);
	};

	useLayoutEffect(() => {
		if (spanRef.current) {
			const spanWidth = spanRef.current.offsetWidth;
			setInputWidth(spanWidth + 20); // Add some padding
		}
	}, [minuteValue]);

	const inputStyles = {
		fontSize: '40px',
		width: inputWidth,
		height: isEditing ? 60 : 39,
		border: isSuperAdmin && isEditing ? `1px solid ${error ? 'red' : '#E5E7EB'}` : 'none',
		borderRadius: 12,
		padding: isSuperAdmin ? '4px 8px' : '0px',
		outline: 'none',
		backgroundColor: 'white',
		cursor: isEditing ? 'text' : 'not-allowed',
	};

	return (
		<>
			<div className='mb-3'>
				<h5 className='fw-bold'>Pay as you go</h5>
				<p className='text-gray-600 fw-medium mb-3'>
					Omnichannel activation to scale it to 1M+ members
				</p>
				<div
					className={classNames('d-flex align-items-center justify-content-between', {
						'mt-4': isSuperAdmin,
					})}>
					<div
						className={classNames('d-flex align-items-start', {
							'align-items-center': isEditing,
						})}>
						<span style={{ lineHeight: '24px' }} className='fw-semibold fs-18px'>
							$
						</span>
						<span
							ref={spanRef}
							className='position-absolute fw-semibold'
							style={{
								visibility: 'hidden',
								fontSize: '40px',
								whiteSpace: 'pre',
							}}>
							{minuteValue || '0.00'}
						</span>
						<Input
							type='text'
							value={minuteValue}
							onChange={handleChange}
							readOnly={!isEditing}
							style={inputStyles}
							className={classNames('shadow-none fw-semibold p-0', {
								'p-2 ms-2': isEditing,
							})}
						/>
						<span
							className={classNames('text-gray-600', {
								'ms-3': isSuperAdmin && isEditing,
							})}>
							per <br /> minute watch time
						</span>
						<h6 className='bg-success-subtle text-success border-radius-8 fw-semibold mb-0 p-1 px-2 d-inline-block ms-3 white-space-nowrap'>
							Waived with Rev Share
						</h6>
					</div>
					{!isEditing && isSuperAdmin && (
						<Icon
							icon='Edit'
							size='2x'
							className='text-gray-600 fs-3 cursor-pointer'
							onClick={() => setIsEditing(true)}
						/>
					)}
				</div>

				{error && (
					<div className='small text-danger margin-left-18' style={{ width: 130 }}>
						{error}
					</div>
				)}

				{isEditing && (
					<div className='d-flex gap-3 justify-content-end my-4'>
						<Button type='button' isOutline color='primary' onClick={handleCancel}>
							Cancel
						</Button>
						<Button
							type='button'
							color='primary'
							isDisable={!!error}
							onClick={handleSave}>
							{minuteLoading && <Spinner isSmall inButton className='me-2' />}
							Save
						</Button>
					</div>
				)}
			</div>

			<div className='row'>
				<div className='col-12'>
					{isEditingDetails ? (
						<Input
							name='termDetails'
							onChange={formik.handleChange}
							value={formik.values.termDetails}
							isValid={formik.isValid}
							// @ts-ignore
							isTouched={formik.touched.termDetails}
							// @ts-ignore
							invalidFeedback={formik.errors.termDetails}
							onBlur={formik.handleBlur}
							placeholder='Enter term details'
						/>
					) : (
						<Button
							className={classNames(
								'text-gray-600 fw-medium cursor-pointer mb-0 border-0 p-0',
								{
									'cursor-default': isEditingDetails,
								},
							)}
							onClick={() => {
								if (isSuperAdmin) {
									setIsEditingDetails(true);
								}
							}}>
							{isSuperAdmin
								? formik.values.termDetails || 'Click to add note'
								: agreementDetails.notes}
						</Button>
					)}
				</div>

				{isEditingDetails && (
					<div className='col-12 mt-3 d-flex justify-content-end'>
						<Button
							type='button'
							isOutline
							color='primary'
							onClick={handleEditDetailsCancel}>
							Cancel
						</Button>
						<Button
							className='ms-3'
							color='primary'
							isDisable={!formik.dirty || !formik.isValid}
							onClick={formik.handleSubmit}>
							{noteLoading && <Spinner isSmall inButton className='me-2' />}
							Save
						</Button>
					</div>
				)}
			</div>
		</>
	);
};

export default WatchTimeRateInput;
