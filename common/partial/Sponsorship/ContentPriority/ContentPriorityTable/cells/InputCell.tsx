'use client';

import { memo, useCallback } from 'react';
import Input from '@components/bootstrap/forms/Input';
import { TableInputCellProps } from '../types';

const InputCell = memo(({ rowId, field, onChange, ...inputProps }: TableInputCellProps) => {
	return (
		<td style={{ verticalAlign: 'top' }}>
			<Input onChange={onChange} {...inputProps} />
		</td>
	);
});

InputCell.displayName = 'InputCell';

export default InputCell;
