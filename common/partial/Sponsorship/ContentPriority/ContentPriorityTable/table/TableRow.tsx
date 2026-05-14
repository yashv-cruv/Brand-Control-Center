'use client';

import { memo } from 'react';
import { useFormikContext } from 'formik';
import { Draggable } from '@hello-pangea/dnd';
import Icon from '@components/icon/Icon';
import { ThumbnailCell, TextAreaCell, LinkoutCell } from '../cells';
import { TableRowProps } from '../types';

const TableRow = memo(({ rowIndex, row, isReadOnly = false }: TableRowProps) => {
	const formikCtx = useFormikContext();

	if (!row) return null;

	const getFieldError = (field: string) => {
		return (formikCtx.errors as any)?.rows?.[rowIndex]?.[field];
	};

	const getFieldTouched = (field: string) => {
		return (formikCtx.touched as any)?.rows?.[rowIndex]?.[field];
	};

	return (
		<Draggable draggableId={row.id} index={rowIndex}>
			{(provided, snapshot) => (
				<tr
					ref={provided.innerRef}
					{...provided.draggableProps}
					style={{
						backgroundColor: snapshot.isDragging ? '#f5f5f5' : 'transparent',
						opacity: snapshot.isDragging ? 0.9 : 1,
						...provided.draggableProps.style,
					}}>
					<td
						style={{
							padding: '12px',
							textAlign: 'center',
							cursor: isReadOnly ? 'not-allowed' : 'grab',
							width: '40px',
						}}
						{...(isReadOnly ? {} : provided.dragHandleProps)}>
						<div className='d-flex align-items-center gap-3'>
							<span className='text-gray-600 fs-20px user-select-none'>⋮⋮</span>
						</div>
					</td>
					<td style={{ verticalAlign: 'top' }}>
						<ThumbnailCell rowId={row.uuid} thumbnail={row.thumb_url} />
					</td>
					<td style={{ verticalAlign: 'baseline' }}>
						<span className='d-block fs-12px fw-medium text-gray-600'>Posted by</span>
						<span className='d-block fs-12px fw-medium'>
							@{row.nickname}
							<Icon icon='Verified' color='primary' className='ms-1' />
						</span>
					</td>

					<TextAreaCell
						rowId={row.uuid}
						value={row.description}
						id={`rows.${rowIndex}.description`}
						onChange={formikCtx.handleChange}
						onBlur={formikCtx.handleBlur}
						isValid={formikCtx.isValid}
						invalidFeedback={getFieldError('description')}
						isTouched={getFieldTouched('description')}
						placeholder='Enter post description'
						disabled={isReadOnly}
					/>
					<LinkoutCell
						rowId={row.uuid}
						field={`rows.${rowIndex}`}
						linkouts={row.linkouts || []}
						onChange={(value) =>
							formikCtx.setFieldValue(`rows.${rowIndex}.linkouts`, value)
						}
						isReadOnly={isReadOnly}
					/>

					<TextAreaCell
						rowId={row.uuid}
						value={row.pixel_url}
						id={`rows.${rowIndex}.pixel_url`}
						onChange={formikCtx.handleChange}
						onBlur={formikCtx.handleBlur}
						isValid={formikCtx.isValid}
						invalidFeedback={getFieldError('pixel_url')}
						isTouched={getFieldTouched('pixel_url')}
						placeholder='Enter Pixel URL'
						disabled={isReadOnly}
					/>

					<TextAreaCell
						rowId={row.uuid}
						value={row.gtm_track_id}
						id={`rows.${rowIndex}.gtm_track_id`}
						onChange={formikCtx.handleChange}
						onBlur={formikCtx.handleBlur}
						isValid={formikCtx.isValid}
						invalidFeedback={getFieldError('gtm_track_id')}
						isTouched={getFieldTouched('gtm_track_id')}
						placeholder='Enter Google Tag Manager ID'
						disabled={isReadOnly}
					/>
				</tr>
			)}
		</Draggable>
	);
});

TableRow.displayName = 'TableRow';

export default TableRow;
