import React, { FC, useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';
import { brandGuidelinesAPI } from '@lib/api/onbordingstep';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import ReorderGuidelineCard from '../../Manage/Communities/ReorderGuidelineCard';

interface EditGuidelinesProps {
	isOpenEditGuideline: boolean;
	setIsOpenEditGuideline(val: boolean): void;
	guidelines: IBrandGuidelines[] | undefined;
	onGuidelines(items: IBrandGuidelines[]): void;
	onSubmit: (args?: any) => void;
	kind?: 'community' | undefined;
}

const EditGuidelines: FC<EditGuidelinesProps> = ({
	guidelines,
	isOpenEditGuideline,
	setIsOpenEditGuideline,
	onGuidelines,
	onSubmit,
	kind,
}) => {
	const { track } = useRudderEvents();
	//* DRAGGABLE SECTION FUNCTIONALITY
	const [pinCommunities, setPinCommunities] = useState<IBrandGuidelines[]>([]);
	const [deletedItems, setDeletedItems] = useState<IBrandGuidelines[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	// add position
	useEffect(() => {
		if (guidelines && isOpenEditGuideline) {
			setPinCommunities(guidelines?.map((item, index) => ({ ...item, position: index + 1 })));
			setDeletedItems([]);
		}
	}, [guidelines, isOpenEditGuideline]);

	// If you change position set card
	const [isReordered, setIsReordered] = useState(false);
	const onDragEnd: OnDragEndResponder = ({ source, destination }) => {
		if (!destination) return;
		const copiedCards = [...pinCommunities];
		const [draggedCard] = copiedCards.splice(source.index, 1);
		copiedCards.splice(destination.index, 0, draggedCard);
		setPinCommunities(copiedCards.map((card, index) => ({ ...card, position: index + 1 })));
		setIsReordered(true);
	};

	// handle delete guideline
	const handleDelete = (id: number) => {
		const itemToDelete = pinCommunities.find((item) => item.id === id);
		if (itemToDelete) {
			setDeletedItems([...deletedItems, itemToDelete]);
			setPinCommunities((prevPinCommunities) =>
				prevPinCommunities
					.filter((item) => item.id !== id)
					.map((item, index) => ({ ...item, position: index + 1 })),
			);
		}
		setIsReordered(true);
	};

	// handle save guideline
	const handleSave = () => {
		onGuidelines(pinCommunities);

		const payload = {
			guidelines: {
				updated: pinCommunities,
			},
		};

		if (deletedItems.length > 0) {
			// @ts-ignore
			payload.guidelines.deleted = deletedItems.map(({ id }) => id);
		}

		const transformedData = deletedItems.map(({ title, description }) => ({
			title,
			description,
		}));

		if (kind === 'community') {
			onSubmit(payload);
			setIsOpenEditGuideline(false);
		} else {
			setIsLoading(true);
			brandGuidelinesAPI(payload)
				.then((res: any) => {
					if (res.code === 200) {
						showNotification(
							'Success!',
							'Brand Guidelines has been updated successfully',
						);
						onSubmit();
						track('GuidelinesRemoved', transformedData);
					}
				})
				.catch((error) => {
					console.error('BRAND GUIDELINE ERROR::', error);
				})
				.finally(() => {
					setIsLoading(false);
					setIsOpenEditGuideline(false);
				});
		}
	};

	return (
		<OffCanvas
			setOpen={setIsOpenEditGuideline}
			isOpen={isOpenEditGuideline}
			titleId='editGuidelines'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpenEditGuideline}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold text-gray-900'>
					Edit Guidelines
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='pt-0'>
				<h5 className='mb-3 mt-4 fw-medium text-gray-900'>Your Guidelines</h5>
				{pinCommunities.length > 0 && (
					<DragDropContext onDragEnd={onDragEnd}>
						<Droppable droppableId='droppable' type='CARD'>
							{({ innerRef, droppableProps, placeholder }) => (
								<div ref={innerRef} {...droppableProps}>
									<ul className='list-unstyled p-0'>
										{pinCommunities.map((item, index) => (
											<Draggable
												key={item.id}
												draggableId={item.id.toString()}
												index={index}>
												{(provided, snapshot) => (
													<ReorderGuidelineCard
														isDragging={snapshot.isDragging}
														key={item.id.toString()}
														index={index}
														guideline={item}
														dndProps={provided}
														onDelete={handleDelete}
													/>
												)}
											</Draggable>
										))}
									</ul>
									{placeholder}
								</div>
							)}
						</Droppable>
					</DragDropContext>
				)}
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-auto p-3'>
					<Button
						type='button'
						color='primary'
						className='px-3 me-3'
						isDisable={isLoading || !isReordered}
						onClick={handleSave}>
						{isLoading && <Spinner className='me-2' isSmall />} Done
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default EditGuidelines;
