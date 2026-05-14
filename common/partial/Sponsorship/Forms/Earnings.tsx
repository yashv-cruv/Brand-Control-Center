import React from 'react';
import dayjs from 'dayjs';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks from '@components/bootstrap/forms/Checks';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import SectionTitle from './SectionTitle';
import { TFormik } from './types';

interface IProps {
	formik: TFormik;
	isLive: boolean;
	canCreateOrEdit: boolean;
}

const DATE_FORMAT = 'YYYY-MM-DDTHH:mm';

const Earnings = ({ formik, isLive, canCreateOrEdit }: IProps) => {
	const formateDate = (value: string) => {
		if (!value) return '';
		return dayjs(value).format(DATE_FORMAT);
	};

	const getMinDate = (start_date: string) => {
		const today = dayjs().format(DATE_FORMAT);
		if (!start_date) return today;
		const startPlusOne = dayjs(start_date).add(1, 'day').format(DATE_FORMAT);
		return startPlusOne > today ? startPlusOne : today;
	};

	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='EARNINGS' />
			</div>
			<FormGroup
				className='col-12'
				label='Video View CPM'
				tooltipText='Video view CPM is defined on 3 sec video autoplay'
				isRequired>
				<InputGroup>
					<InputGroupText className='fs-14px fw-medium text-gray-600'>$</InputGroupText>
					<Input
						id='video_cpm'
						onChange={formik.handleChange}
						value={formik.values.video_cpm}
						isValid={formik.isValid}
						isTouched={formik.touched.video_cpm}
						invalidFeedback={formik.errors.video_cpm}
						disabled={!canCreateOrEdit || isLive}
						placeholder='Enter CPM'
						component='NumberFormat'
						// @ts-ignore
						allowNegative={false}
						decimalScale={2}
					/>
				</InputGroup>
			</FormGroup>
			<FormGroup
				className='col-12'
				label='Total Sponsorship Budget'
				tooltipText="Total amount allocated to this sponsorship. You'll get notified when budget is exhausted or left over."
				isRequired>
				<InputGroup>
					<InputGroupText className='fs-14px fw-medium text-gray-600'>$</InputGroupText>
					<Input
						id='budget'
						onChange={formik.handleChange}
						value={formik.values.budget}
						isValid={formik.isValid}
						isTouched={formik.touched.budget}
						invalidFeedback={formik.errors.budget}
						disabled={!canCreateOrEdit || isLive}
						placeholder='Enter Budget'
						component='NumberFormat'
						// @ts-ignore
						allowNegative={false}
						decimalScale={0}
					/>
				</InputGroup>
			</FormGroup>

			<FormGroup className='col-12' label='Sponsorship Period' isRequired>
				<div>
					<div>
						<label htmlFor='start_date'>Start Date</label>
						<FormGroup id='start_date'>
							<Input
								className='pe-3'
								id='start_date'
								type='datetime-local'
								value={formateDate(formik.values.start_date)}
								isValid={formik.isValid}
								isTouched={formik.touched.start_date}
								invalidFeedback={formik.errors.start_date}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const isoValue = e.target.value
										? dayjs(e.target.value).toISOString()
										: '';
									formik.setFieldValue('start_date', isoValue);
								}}
								placeholder='Select Start Date'
								disabled={!canCreateOrEdit || isLive}
								// @ts-ignore
								min={dayjs().format(DATE_FORMAT)} // Optional: Disable past dates for start_date
							/>
						</FormGroup>
					</div>
					<div className='mt-3'>
						<label htmlFor='end_date'>End Date</label>
						<FormGroup id='end_date'>
							<Input
								className='pe-3'
								id='end_date'
								type='datetime-local'
								value={formateDate(formik.values.end_date)}
								isValid={formik.isValid}
								isTouched={formik.touched.end_date}
								invalidFeedback={formik.errors.end_date}
								placeholder='Select End Date'
								// @ts-ignore
								min={getMinDate(formik.values.start_date)} // Set min as end_date value
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const isoValue = e.target.value
										? dayjs(e.target.value).toISOString()
										: '';
									formik.setFieldValue('end_date', isoValue);
								}}
								disabled={!canCreateOrEdit}
							/>
						</FormGroup>
					</div>
				</div>
			</FormGroup>

			<FormGroup
				className='col-12'
				label='Pacing'
				tooltipText='Controls how the budget is spent during the sponsorship.'>
				<div className='d-flex align-items-center gap-2'>
					<span className='form-label m-0'>ASAP</span>
					<Checks
						id='pacing'
						type='switch'
						onChange={(event) => {
							if (true) return;
							formik.handleChange(event);
						}}
						checked={formik.values.pacing === 'evenly'}
						className='w-40px h-24px cursor-pointer'
						disabled
					/>
					<span className='form-label m-0'>Evenly</span>
				</div>
			</FormGroup>
		</div>
	);
};

export { Earnings };
