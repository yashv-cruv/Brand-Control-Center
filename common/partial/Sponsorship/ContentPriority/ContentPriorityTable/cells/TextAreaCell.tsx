'use client';

import { memo } from 'react';
import Textarea from '@components/bootstrap/forms/Textarea';
import { TableTextAreaCellProps } from '../types';

const TextAreaCell = memo(({ rowId, onChange, style, ...inputProps }: TableTextAreaCellProps) => {
	return (
		<td style={{ verticalAlign: 'top', height: '1px' }}>
			<Textarea
				onChange={onChange}
				style={{ height: '100%', resize: 'none', ...style }}
				{...inputProps}
			/>
		</td>
	);
});

TextAreaCell.displayName = 'TextAreaCell';

export default TextAreaCell;
