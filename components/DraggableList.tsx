import React from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd';

interface DraggableListProps<T> {
	items: T[];
	onChange: (newItems: T[]) => void;
	renderItem: (item: T, index: number, isDragging?: boolean) => React.ReactNode;
	getId?: (item: T) => string;
	droppableId?: string;
	className?: string;
}

export const DraggableList = <T,>({
	items,
	onChange,
	renderItem,
	getId,
	droppableId = 'droppable',
	className,
}: DraggableListProps<T>) => {
	const reorder = (list: T[], startIndex: number, endIndex: number): T[] => {
		const result = Array.from(list);
		const [removed] = result.splice(startIndex, 1);
		result.splice(endIndex, 0, removed);
		return result;
	};

	const onDragEnd = (result: DropResult) => {
		const { source, destination } = result;

		if (!destination || source.index === destination.index) return;

		const reorderedItems = reorder(items, source.index, destination.index);
		onChange(reorderedItems);
	};

	if (items.length === 0) {
		return null;
	}

	return (
		<DragDropContext onDragEnd={onDragEnd}>
			<Droppable droppableId={droppableId}>
				{(droppableProvided) => (
					<div
						ref={droppableProvided.innerRef}
						{...droppableProvided.droppableProps}
						className={className}>
						{items.map((item, index) => {
							const id = getId ? getId(item) : index.toString();
							return (
								<Draggable key={id} draggableId={id} index={index}>
									{(draggableProvided, draggableSnapshot) => (
										<div
											ref={draggableProvided.innerRef}
											{...draggableProvided.draggableProps}
											{...draggableProvided.dragHandleProps}
											style={{
												...draggableProvided.draggableProps.style,
											}}>
											{renderItem(item, index, draggableSnapshot.isDragging)}
										</div>
									)}
								</Draggable>
							);
						})}
						{droppableProvided.placeholder}
					</div>
				)}
			</Droppable>
		</DragDropContext>
	);
};
