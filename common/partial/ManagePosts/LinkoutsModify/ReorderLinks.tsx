import { useEffect, useState } from 'react';
import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import ConfidenceBadge from '@components/ConfidenceBadge';
import { defaultImg } from '@common/function/onImageError';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import type { TLink } from '@common/type/linkout.types';
import { useReorderLinkItemStyle } from './styles';
// import PostActionModal from '../PostActionModal';

const Item = ({
	id,
	title,
	link,
	image,
	position,
	dndProps,
	onLinkEdit,
	onLinkRemove,
	permissionStatus,
	metadata,
}: TLink & {
	dndProps: any;
	onLinkEdit: ({ ...arg }: TLink) => void;
	onLinkRemove: (position: number) => void;
	permissionStatus: boolean;
}) => {
	const styles = useReorderLinkItemStyle();

	return (
		<li
			className='mt-2'
			ref={dndProps?.innerRef}
			{...dndProps?.draggableProps}
			{...dndProps?.dragHandleProps}
			style={{
				userSelect: 'none',
				...dndProps?.draggableProps?.style,
			}}>
			<div className='d-flex align-items-start justify-content-between border border-radius-8 gap-3 py-2 pe-3 w-100 bg-body'>
				<div className='d-flex align-items-center gap-3 w-100 flex-grow-1'>
					<Icon
						icon='DragIndicatorAlt'
						size='2x'
						className='text-gray-400 flex-shrink-0'
					/>
					<div className={styles.linkThumbnail}>
						<img
							src={getWebpUrlForImage(image) || defaultImg('hyperlink')}
							alt='link-thumbnail'
						/>
					</div>
					<div className='d-flex flex-column gap-2 flex-grow-1 overflow-hidden'>
						<div className='d-flex align-items-center gap-2 w-100'>
							<span
								className='fw-medium text-overflow-clamp-1 wb-break-all'
								style={{ lineHeight: '1.6' }}>
								{title}
							</span>
							{metadata && (
								<ConfidenceBadge
									confidence={metadata.suggestion_percentage}
									className='flex-shrink-0'
								/>
							)}
						</div>
						<small className='text-primary text-truncate flex-grow-1'>{link}</small>
					</div>

					<div className='d-flex gap-2'>
						<Button
							icon='Edit'
							color='light'
							isLink
							className='p-0 text-gray-600'
							isDisable={permissionStatus}
							onClick={() =>
								onLinkEdit({
									id,
									title,
									image,
									link,
									position,
								})
							}
						/>
						<Button
							icon='Delete'
							color='light'
							isLink
							className='p-0 text-gray-600'
							isDisable={permissionStatus}
							onClick={() => onLinkRemove(position)}
						/>
					</div>
				</div>
			</div>
		</li>
	);
};

const ReorderLinks = ({
	linkouts,
	onLinkoutsReorder,
	onLinkEdit,
	onLinkRemove,
	permissionStatus,
}: {
	linkouts: TLink[];
	onLinkoutsReorder: (links: TLink[]) => void;
	onLinkEdit: (arg: TLink) => void;
	onLinkRemove: (position: number) => void;
	permissionStatus: boolean;
}) => {
	const [updatedLinks, setUpdatedLinks] = useState<TLink[]>([]);
	const [deleteLinkModalOpen, setDeleteLinkModalOpen] = useState<{
		item: number | null;
		isOpen: boolean;
	}>({ item: null, isOpen: false });

	//* DRAGGABLE SECTION FUNCTIONALITY
	const onDragEnd: OnDragEndResponder = ({ source, destination }) => {
		if (!destination) return;
		const copiedCards = [...updatedLinks];
		const [draggedCard] = copiedCards.splice(source.index, 1);
		copiedCards.splice(destination.index, 0, draggedCard);
		setUpdatedLinks(copiedCards.map((card, index) => ({ ...card, position: index + 1 })));
		onLinkoutsReorder(copiedCards.map((card, index) => ({ ...card, position: index + 1 })));
		// setIsReordered(true);
	};

	const droppableAreaHeightDynamic = `${updatedLinks.length * 82}px`;

	useEffect(() => {
		if (linkouts) {
			const linkoutLinks = linkouts.map((i, index) => ({
				...i,
				id: `${index + 1}`,
			}));

			setUpdatedLinks(linkoutLinks);
		}
	}, [linkouts]);

	return (
		<>
			{/* <PostActionModal
				action='delete_link'
				onSuccess={() => {
					if (deleteLinkModalOpen?.item) onLinkRemove(deleteLinkModalOpen?.item);
					setDeleteLinkModalOpen({ item: null, isOpen: false });
				}}
				isModalOpen={deleteLinkModalOpen.isOpen}
				setIsModalOpen={(arg) => setDeleteLinkModalOpen({ item: null, isOpen: arg })}
			/> */}
			<GenericModal
				isOpen={deleteLinkModalOpen.isOpen}
				config={modalConfigs.deletePostLink}
				onClose={() => setDeleteLinkModalOpen({ item: null, isOpen: false })}
				onProceed={() => {
					if (deleteLinkModalOpen?.item) onLinkRemove(deleteLinkModalOpen?.item);
					setDeleteLinkModalOpen({ item: null, isOpen: false });
				}}
			/>
			<DragDropContext onDragEnd={onDragEnd}>
				<Droppable droppableId='droppable' type='CARD'>
					{({ innerRef, droppableProps, placeholder }: any) => (
						<div
							className='mb-3'
							ref={innerRef}
							// eslint-disable-next-line react/jsx-props-no-spreading
							{...droppableProps}
							style={{
								height: droppableAreaHeightDynamic,
							}}>
							<ul className='list-unstyled p-0'>
								{updatedLinks.map((item: TLink, index: number) => (
									<Draggable key={item.id} draggableId={item.id} index={index}>
										{/* snapshot: any */}
										{(provided: any) => (
											<Item
												key={item.id}
												id={item.id}
												image={item.image}
												title={item.title}
												link={item.link}
												position={item.position}
												metadata={item.metadata}
												// isDragging={snapshot.isDragging}
												dndProps={provided}
												onLinkEdit={onLinkEdit}
												onLinkRemove={(prop) =>
													setDeleteLinkModalOpen({
														item: prop,
														isOpen: true,
													})
												}
												permissionStatus={permissionStatus}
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
		</>
	);
};

export default ReorderLinks;
