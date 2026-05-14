import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { formatNumberCompact } from '@common/function/numberFormatter';
import Spinner from '@components/bootstrap/Spinner';
import { useReorderCardStyles } from './styles';

type TReorderGroup = {
	id: string;
	name: string;
	no_of_posts: number;
	no_of_views: number;
	position: number;
};

type TPinedGroupCard = {
	id: string;
	name: string;
	noOfPosts: number;
	noOfViews: number;
	dndProps: any;
	isDragging: boolean;
	handleUnpin: (id: string) => void;
};

const PinnedGroupItem = ({
	id,
	name,
	noOfPosts,
	noOfViews,
	dndProps,
	isDragging,
	handleUnpin,
}: TPinedGroupCard) => {
	const classes = useReorderCardStyles();

	return (
		<div
			className={`d-flex align-items-center bg-l10-info border-radius-12 p-3 mb-2 ${
				isDragging ? 'border border-info' : ''
			}`}
			ref={dndProps?.innerRef}
			{...dndProps?.draggableProps}
			{...dndProps?.dragHandleProps}
			style={{
				userSelect: 'none',
				...dndProps?.draggableProps.style,
			}}>
			<div className='d-flex align-items-center flex-grow-1 gap-2'>
				<Icon icon='DragIndicatorAlt' size='2x' className='text-gray-700' />
				<div className='flex-grow-1'>
					<p className='fw-medium text-gray-900 mb-2 text-overflow-clamp-1'>{name}</p>
					<p className='mb-0'>
						<span className='fw-medium text-gray-600 me-3'>
							<span className='fw-semibold text-gray-900'>
								{formatNumberCompact(noOfPosts)}
							</span>{' '}
							Posts
						</span>
						<span className='fw-medium text-gray-600'>
							<span className='fw-semibold text-gray-900'>
								{formatNumberCompact(noOfViews)}
							</span>{' '}
							Views
						</span>
					</p>
				</div>
			</div>
			<Tooltips title='Unpin Group' placement='top' className='mb-3'>
				<Button
					className={classes.iconButton}
					color='primary'
					isLink
					icon='PushPin1Filled'
					onClick={() => handleUnpin(id)}
				/>
			</Tooltips>
		</div>
	);
};

const PinnedGroupList = ({
	list,
	totalGroups,
	handleUnpin,
	isFetching,
	onReordered,
}: {
	list: TReorderGroup[];
	totalGroups: number;
	handleUnpin: (id: string) => void;
	isFetching: boolean;
	onReordered: (arg: TReorderGroup[]) => void;
}) => {
	const onDragEnd: OnDragEndResponder = ({ source, destination }) => {
		if (!destination) return;
		const copiedCards = [...list];
		const [draggedCard] = copiedCards.splice(source.index, 1);
		copiedCards.splice(destination.index, 0, draggedCard);
		onReordered(copiedCards?.map((card, index) => ({ ...card, position: index + 1 })));
	};

	const droppableAreaHeightDynamic = list?.length > 5 ? `${list.length * 80}px` : '100%';

	if (isFetching) {
		return (
			<div className='text-center py-2'>
				<Spinner isSmall color='primary' />
			</div>
		);
	}

	if (totalGroups === 0) {
		return (
			<div className='w-100 h-100 bg-gray-100 d-flex flex-column align-items-center justify-content-center gap-4 bg-gray-100 border-radius-12'>
				<Icon icon='PushPin1' className='text-gray-400' size='3x' />
				<div className='text-center'>
					<p className='fw-medium mb-2'>There are no pinned groups!</p>
					<small className='text-gray-600'>
						Pinned groups will stay on top and can be reordered.
					</small>
				</div>
			</div>
		);
	}

	return (
		<DragDropContext onDragEnd={onDragEnd}>
			<Droppable droppableId='droppable' type='CARD'>
				{({ innerRef, droppableProps, placeholder }: any) => (
					<div
						ref={innerRef}
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...droppableProps}
						style={{ height: droppableAreaHeightDynamic }}>
						{list.map((item, index: number) => {
							return (
								<Draggable key={item.id} draggableId={item.id} index={index}>
									{(provided: any, snapshot: any) => (
										<PinnedGroupItem
											id={item.id}
											key={item.id}
											name={item.name}
											noOfPosts={item.no_of_posts}
											noOfViews={item.no_of_views}
											dndProps={provided}
											isDragging={snapshot.isDragging}
											handleUnpin={handleUnpin}
										/>
									)}
								</Draggable>
							);
						})}
						{placeholder}
					</div>
				)}
			</Droppable>
		</DragDropContext>
	);
};

const PinnedGroups = ({
	groups,
	totalGroups,
	handleUnpin,
	isFetching,
	onReordered,
}: {
	groups: any[];
	totalGroups: number;
	handleUnpin: (id: string) => void;
	isFetching: boolean;
	onReordered: (arg: TReorderGroup[]) => void;
}) => {
	return (
		<>
			{/* Title */}
			<p className='fw-medium'>Pinned Group {totalGroups !== 0 ? `(${totalGroups})` : ''}</p>

			{/* List */}
			<div className='w-100 overflow-y-auto' style={{ height: `calc(100vh - 237px)` }}>
				<PinnedGroupList
					list={groups}
					totalGroups={totalGroups}
					handleUnpin={handleUnpin}
					isFetching={isFetching}
					onReordered={onReordered}
				/>
			</div>
		</>
	);
};

export default PinnedGroups;
