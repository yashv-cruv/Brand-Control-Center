import { FC } from 'react';
import PropTypes from 'prop-types';
import Card, { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';

type TCommunity = {
	id: number;
	title: string;
	description: string;
};

interface IReorderGuidelineCard {
	guideline: TCommunity;
	isPinned?: boolean;
	isDragging?: boolean;
	dndProps?: any;
	onDelete?: (id: number) => void;
	index: number;
}

const ReorderGuidelineCard: FC<IReorderGuidelineCard> = ({
	guideline,
	isPinned,
	isDragging,
	dndProps,
	onDelete,
	index,
}) => {
	return (
		<li
			className='mt-2'
			ref={dndProps?.innerRef}
			{...dndProps?.draggableProps}
			{...dndProps?.dragHandleProps}
			style={{
				userSelect: 'none',
				...dndProps?.draggableProps.style,
			}}>
			<Card
				className={classNames('rounded-1 p-3 m-0 bg-gray-100 border-0', {
					'bg-l10-info': isPinned,
					'border-info': isDragging,
				})}
				shadow='none'
				borderSize={1}>
				<div className='row'>
					<div className='col-auto d-flex align-items-center pe-0'>
						<Icon icon='DragIndicator' size='2x' className='text-black-50' />
					</div>
					<div className='col'>
						<div className='d-flex flex-column'>
							<CardLabel>
								<CardTitle className='h6 fw-medium text-gray-900 wb-break-all'>
									{guideline.title}
								</CardTitle>
								<CardSubTitle className='small text-gray-600 fw-normal wb-break-all'>
									{guideline.description}
								</CardSubTitle>
							</CardLabel>
						</div>
					</div>
					<div className='col-auto d-flex align-items-center'>
						<Icon
							className='fs-3'
							icon='DoDisturbOn'
							color='danger'
							onClick={() => onDelete && onDelete(guideline.id)}
						/>
						<div className='text-muted d-none'>Position: {index}</div>
					</div>
				</div>
			</Card>
		</li>
	);
};

ReorderGuidelineCard.propTypes = {
	isPinned: PropTypes.bool,
	isDragging: PropTypes.bool,
};

ReorderGuidelineCard.defaultProps = {
	isPinned: false,
	isDragging: false,
};

export default ReorderGuidelineCard;
