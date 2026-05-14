'use client';

import { memo } from 'react';
import { TableThumbnailCellProps } from '../types';

const ThumbnailCell = memo(({ rowId, thumbnail }: TableThumbnailCellProps) => {
	return (
		<img
			key={rowId}
			src={thumbnail}
			className='border-radius-4'
			style={{ height: '100px', aspectRatio: 9 / 16 }}
			alt='thumbnail'
		/>
	);
});

ThumbnailCell.displayName = 'ThumbnailCell';

export default ThumbnailCell;
