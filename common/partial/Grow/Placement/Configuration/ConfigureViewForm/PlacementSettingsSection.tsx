import React from 'react';
import { getIn, useFormikContext } from 'formik';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { FieldWrapper, SectionTitle } from './Components';
import { PlacementFormData } from '../../types';
import { placementCustomisation } from '../../functions';

type PlacementSettingsSectionProps = {
	fieldName: string;
	isReadOnly?: boolean;
	onValidationChange?: (hasError: boolean) => void;
};

export const PlacementSettingsSection: React.FC<PlacementSettingsSectionProps> = ({
	fieldName,
	isReadOnly,
	onValidationChange,
}) => {
	const { values, handleChange, setFieldValue } = useFormikContext<PlacementFormData>();

	const rowValue = getIn(values, `${fieldName}.grid_layout.row`);
	const columnValue = getIn(values, `${fieldName}.grid_layout.column`);

	const isRowAuto = rowValue === -1;
	const isColumnAuto = columnValue === -1;

	const [rowError, setRowError] = React.useState(false);
	const [columnError, setColumnError] = React.useState(false);

	// Notify parent of validation state
	React.useEffect(() => {
		if (onValidationChange) {
			onValidationChange(rowError || columnError);
		}
	}, [rowError, columnError, onValidationChange]);

	const handleAutoToggle = (type: 'row' | 'column', checked: boolean) => {
		const oppositeType = type === 'row' ? 'column' : 'row';
		const isOppositeAuto = type === 'row' ? isColumnAuto : isRowAuto;

		if (checked) {
			setFieldValue(`${fieldName}.grid_layout.${type}`, -1);
			// Clear error when auto is enabled
			if (type === 'row') setRowError(false);
			else setColumnError(false);
			// If opposite is also auto, turn it off and set to default value
			if (isOppositeAuto) {
				setFieldValue(`${fieldName}.grid_layout.${oppositeType}`, 1);
			}
		} else {
			setFieldValue(`${fieldName}.grid_layout.${type}`, 1);
		}
	};

	const handleBlur = (type: 'row' | 'column') => {
		const value = type === 'row' ? rowValue : columnValue;
		const isAuto = type === 'row' ? isRowAuto : isColumnAuto;

		if (!isAuto && (value === '' || value === null || value === undefined)) {
			if (type === 'row') {
				setRowError(true);
			} else {
				setColumnError(true);
			}
		} else if (type === 'row') {
			setRowError(false);
		} else {
			setColumnError(false);
		}
	};

	const renderGridLayoutItem = (
		type: 'row' | 'column',
		label: string,
		value: number,
		isAuto: boolean,
	) => {
		const hasError = type === 'row' ? rowError : columnError;

		return (
			<div className='d-flex align-items-center gap-3 justify-content-between'>
				<div className='fw-medium text-gray-900 fs-14px'>{label}</div>
				<div className='d-flex gap-1'>
					<div className='d-flex align-items-center gap-2 px-2'>
						<span className='text-muted fs-14'>Auto</span>
						<ChecksGroup>
							<Checks
								id={`${fieldName}.grid_layout.${type}_auto`}
								checked={isAuto}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									handleAutoToggle(type, e.target.checked)
								}
								type='switch'
								className='w-40px h-24px'
								disabled={isReadOnly}
							/>
						</ChecksGroup>
					</div>
					<div
						className='d-flex align-items-center justify-content-center'
						style={{
							width: 36,
							height: 36,
							backgroundColor: isAuto ? '#E9ECEF' : '#f3f4f6',
							borderRadius: 14,
							border: hasError ? '1px solid #dc3545' : 'none',
						}}>
						{isAuto ? (
							<span className='text-muted fs-14'>-</span>
						) : (
							<Input
								id={`${fieldName}.grid_layout.${type}`}
								placeholder='2'
								onChange={handleChange}
								onBlur={() => handleBlur(type)}
								value={value}
								component='NumberFormat'
								maxLength={1}
								// @ts-ignore
								allowNegative={false}
								decimalScale={0}
								isAllowed={(inputValues: { floatValue?: number }) => {
									const { floatValue } = inputValues;
									return (
										floatValue === undefined ||
										(floatValue >= 1 && floatValue <= 3)
									);
								}}
								disabled={isReadOnly}
								className='text-center border-0 bg-transparent'
							/>
						)}
					</div>
				</div>
			</div>
		);
	};

	return (
		<>
			<SectionTitle>Placement Settings</SectionTitle>
			<div className='col-12'>
				<FieldWrapper
					title='Placement Size'
					description='Adjust the dimensions of the placement frame'>
					<FormGroup style={{ maxWidth: 200 }}>
						<InputGroup>
							<Input
								id={`${fieldName}.dimensions.width`}
								placeholder='0'
								onChange={handleChange}
								value={getIn(values, `${fieldName}.dimensions.width`)}
								component='NumberFormat'
								// @ts-ignore
								allowNegative={false}
								decimalScale={0}
								disabled={isReadOnly}
							/>
							<InputGroupText className='text-gray-500 px-3'>
								<Icon icon='Close' className='fs-4' />
							</InputGroupText>
							<Input
								id={`${fieldName}.dimensions.height`}
								placeholder='0'
								onChange={handleChange}
								value={getIn(values, `${fieldName}.dimensions.height`)}
								component='NumberFormat'
								// @ts-ignore
								allowNegative={false}
								decimalScale={0}
								disabled={isReadOnly}
							/>
						</InputGroup>
					</FormGroup>
				</FieldWrapper>
			</div>

			{placementCustomisation({ eType: values.type })?.configure_view?.grid_layout && (
				<div className='col-12'>
					<FieldWrapper
						title='Grid layout'
						description='Define the row and column for grid layout'
					/>
					<div className='d-flex flex-column gap-4'>
						{renderGridLayoutItem('row', 'Rows', rowValue, isRowAuto)}
						{renderGridLayoutItem('column', 'Columns', columnValue, isColumnAuto)}

						{/* Warning message */}
						<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small width-fit-content'>
							<div className='d-flex gap-2 fw-medium '>
								<div className='flex-shrink-0'>
									<Icon icon='Info' color='warning' size='lg' />
								</div>
								Only one of row or column can be set to Auto at a time.
							</div>
						</Alert>
					</div>
				</div>
			)}

			<div className='col-12'>
				<FieldWrapper
					title='Adaptive Video Display'
					description='Enable to let videos automatically adjust to screen size. Disable to keep fixed 9:16 aspect ratio.'>
					<ChecksGroup id={`${fieldName}.video_crop`}>
						<Checks
							id={`${fieldName}.video_crop`}
							name={`${fieldName}.video_crop`}
							checked={getIn(values, `${fieldName}.video_crop`)}
							onChange={handleChange}
							type='switch'
							className='w-40px h-24px'
							disabled={isReadOnly}
						/>
					</ChecksGroup>
				</FieldWrapper>
			</div>
		</>
	);
};
