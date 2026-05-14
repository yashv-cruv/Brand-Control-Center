import React, { FC, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import { TQueryParamsSelection, TQueryParamsFormValues } from './type';

/* ---------------------------------------------------------------------- */
/* Default Query Parameter Values                                         */
/* ---------------------------------------------------------------------- */
export const initialQueryParamsValues = {
	is_query_available: false,
	query_params: {
		page: {
			key: 'page',
			value: '',
			max_value: 0,
		},
		size: {
			value: '',
			max_value: 0,
		},
	},
};

const queryParamValidationSchema = Yup.object({
	is_query_available: Yup.boolean(),
	query_params: Yup.object().when('is_query_available', {
		is: true,
		then: (schema) =>
			schema.shape({
				page: Yup.object().shape({
					value: Yup.string().required('Value is required'),
				}),
				size: Yup.object().shape({
					value: Yup.string().required('Value is required'),
				}),
			}),
		otherwise: (schema) => schema.notRequired(),
	}),
});

interface Props {
	onChange?: (values: TQueryParamsSelection) => void;
	onError?: (hasError: boolean) => void;
	initialSetValues?: TQueryParamsFormValues;
	isDisable?: boolean;
	urlIsExist?: boolean;
}

const QueryParameter: FC<Props> = ({
	onChange,
	onError,
	initialSetValues,
	isDisable,
	urlIsExist,
}) => {
	/* ---------------------------------------------------------------------- */
	/* Formik Initialization                                                  */
	/* ---------------------------------------------------------------------- */
	const formik = useFormik<TQueryParamsFormValues>({
		initialValues: initialSetValues || initialQueryParamsValues,
		enableReinitialize: true,
		validationSchema: queryParamValidationSchema,
		onSubmit: (values) => {
			// eslint-disable-next-line @typescript-eslint/naming-convention
			const { key, value, max_value } = values.query_params.page;

			// Convert form values to API format by dynamically mapping `page.key` to `page` or `offset`
			const transformedValues: TQueryParamsSelection = {
				is_query_available: values.is_query_available,
				query_params: {
					[key]: {
						value: value || '',
						max_value: Number(max_value) || 0,
					},
					size: {
						value: values.query_params.size.value,
						max_value: Number(values.query_params.size.max_value) || 0,
					},
				},
			};

			onChange?.(transformedValues);
		},
	});

	/* ---------------------------------------------------------------------- */
	/* Propagate validation errors to parent                                  */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		const hasError = Object.keys(formik.errors).length > 0;
		onError?.(hasError);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formik.errors]);

	/* ---------------------------------------------------------------------- */
	/* if URL is not exist while auto false toggle                            */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (!urlIsExist && formik.values.is_query_available) {
			formik.setFieldValue('is_query_available', false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlIsExist]);

	/* ---------------------------------------------------------------------- */
	/* Trigger Initial Submit                                                 */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		formik.submitForm();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='border border-gray-300 border-radius-12 position-relative'>
			{/* ----------------- Query Parameter Header + Toggle ---------------- */}
			<div
				className={classNames(
					'd-flex align-items-center justify-content-between bg-gray-100 p-3 py-2 ',
					{
						'rounded-top-2': formik.values.is_query_available,
						'rounded-2': !formik.values.is_query_available,
					},
				)}>
				<p className='fs-14px fw-semibold mb-0'>Query Parameter</p>

				{/* Toggle switch to enable / disable query parameters */}
				<Checks
					id='isQueryQvailable'
					name='is_query_available'
					type='switch'
					checked={formik.values.is_query_available}
					className='w-40px h-24px cursor-pointer'
					onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
						await formik.setFieldValue('is_query_available', e.target.checked);
						formik.handleSubmit();
					}}
					disabled={isDisable}
				/>
			</div>

			{/* ----------------- Query Parameter Inputs (Visible only when enabled)  ---------------- */}
			{formik.values.is_query_available && (
				<>
					{/* ---------------------------- Page Parameters ---------------------------- */}
					<div className='p-3 row'>
						<div className='col-4'>
							{/* Static key field for page parameter */}
							<FormGroup id='pageKey' label='Key'>
								<CustomSelect
									options={[
										{ label: 'page', value: 'page' },
										{ label: 'offset', value: 'offset' },
									]}
									placeholder='Select type'
									value={formik?.values?.query_params?.page?.key}
									onChange={(value) => {
										formik.setFieldValue('query_params.page.key', value || '');
									}}
									onBlur={formik.handleSubmit}
									showSelected
									inputStyle={{ minWidth: '100px' }}
									defaultValue='page'
								/>
							</FormGroup>
						</div>

						<div className='col-4'>
							{/* Page number value */}
							<FormGroup id='pageValue' label='Value' isRequired>
								<Input
									id='pageValue'
									name='query_params.page.value'
									value={formik?.values?.query_params?.page?.value || ''}
									onChange={formik.handleChange}
									onBlur={formik.handleSubmit}
									type='text'
									placeholder='Value'
									disabled={isDisable}
									isValid={
										formik.touched?.query_params?.page &&
										!formik.errors?.query_params?.page?.value
									}
									invalidFeedback={
										formik.errors?.query_params?.page?.value as string
									}
								/>
							</FormGroup>
						</div>

						<div className='col-4'>
							{/* Maximum page limit */}
							<FormGroup id='pageMaxValue' label='Max Value'>
								<Input
									id='pageMaxValue'
									name='query_params.page.max_value'
									value={formik?.values?.query_params?.page?.max_value || ''}
									onChange={formik.handleChange}
									onBlur={formik.handleSubmit}
									placeholder='Max Value'
									component='NumberFormat'
									// @ts-ignore
									allowNegative={false}
									decimalScale={0}
									disabled={isDisable}
								/>
							</FormGroup>
						</div>
					</div>

					{/* ---------------------------- Size Parameters ---------------------------- */}
					<div className='pb-3 px-3 row pt-0'>
						<div className='col-4'>
							{/* Static key field for size parameter */}
							<FormGroup id='sizeKey'>
								<Input
									id='sizeKey'
									name='query_params.size.key'
									value='size'
									type='text'
									disabled
								/>
							</FormGroup>
						</div>

						<div className='col-4'>
							{/* Size value for pagination */}
							<FormGroup id='sizeValue' isRequired>
								<Input
									id='sizeValue'
									name='query_params.size.value'
									value={formik?.values?.query_params?.size?.value || ''}
									onChange={formik.handleChange}
									onBlur={formik.handleSubmit}
									type='text'
									placeholder='Value'
									disabled={isDisable}
									isValid={
										formik.touched?.query_params?.size &&
										!formik.errors?.query_params?.size?.value
									}
									invalidFeedback={
										formik.errors?.query_params?.size?.value as string
									}
								/>
							</FormGroup>
						</div>

						<div className='col-4'>
							{/* Maximum size limit */}
							<FormGroup id='sizeMaxValue'>
								<Input
									id='sizeMaxValue'
									name='query_params.size.max_value'
									value={formik?.values?.query_params?.size?.max_value || ''}
									onChange={formik.handleChange}
									onBlur={formik.handleSubmit}
									placeholder='Max Value'
									component='NumberFormat'
									// @ts-ignore
									allowNegative={false}
									decimalScale={0}
									disabled={isDisable}
								/>
							</FormGroup>
						</div>
					</div>
				</>
			)}
		</div>
	);
};

export default QueryParameter;
