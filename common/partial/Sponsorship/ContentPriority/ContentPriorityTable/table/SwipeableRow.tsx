'use client';

import { memo } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { SwipeableRowProps } from '../types';

/**
 * Generic SwipeableRow Component
 * Wraps content in a draggable row with drag-and-drop functionality
 * Can be reused for any table that needs drag-to-reorder functionality
 */
const SwipeableRow = memo(({ draggableId, index, children }: SwipeableRowProps) => {
	return (
		<Draggable draggableId={draggableId} index={index}>
			{(provided, snapshot) => (
				<tr
					ref={provided.innerRef}
					{...provided.draggableProps}
					style={{
						backgroundColor: snapshot.isDragging ? '#f5f5f5' : 'transparent',
						opacity: snapshot.isDragging ? 0.9 : 1,
						...provided.draggableProps.style,
					}}>
					{children}
				</tr>
			)}
		</Draggable>
	);
});

SwipeableRow.displayName = 'SwipeableRow';

export default SwipeableRow;
