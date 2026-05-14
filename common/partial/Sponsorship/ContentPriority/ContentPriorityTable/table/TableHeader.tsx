'use client';

import { memo } from 'react';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { COLUMNS } from '../constants';

const TableHeader = memo(() => {
	return (
		<thead>
			<tr>
				<th style={{ width: '40px', textAlign: 'center', padding: '12px' }}>
					<span className='visually-hidden'>Selection</span>
				</th>
				{COLUMNS.map((column) => (
					<th key={column.key} className='cursor-default' style={{ padding: '12px' }}>
						{column.label}
						{column.tooltip && (
							<Tooltips title={column.tooltip} className='mb-2 ms-1'>
								<Icon icon='InfoOutline' className='fs-18px mb-1 ms-1' />
							</Tooltips>
						)}
					</th>
				))}
			</tr>
		</thead>
	);
});

TableHeader.displayName = 'TableHeader';

export default TableHeader;
