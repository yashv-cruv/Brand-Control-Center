import { FC, useEffect } from 'react';
import PropTypes from 'prop-types';
import Card, { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import CommunitityPlaceholder from '@assets/images/community-placeholder.png';
import Tooltips from '@components/bootstrap/Tooltips';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';

type TCommunity = {
	community_id: string;
	name: string;
	handle: string;
	no_of_loops: number;
	no_of_members: number;
	no_of_videos: number;
	dp: string;
	dp_s: string;
};

interface IReorderCard {
	community: TCommunity;
	isPinned?: boolean;
	isDragging?: boolean;
	dndProps?: any;
	onPinAdd?: (data: any) => void;
	onPinRemove?: (data: any) => void;
}

const ReorderCard: FC<IReorderCard> = ({
	community,
	isPinned,
	isDragging,
	dndProps,
	onPinAdd,
	onPinRemove,
}) => {
	const { track } = useRudderEvents();

	const handlePinOrUnpin = (item: any) => {
		if (!isPinned && onPinAdd) {
			onPinAdd(item);
			track('CommunityPinned', {
				community_id: item.community_id,
				community_name: item.name,
			});
		}
		if (isPinned && onPinRemove) {
			onPinRemove(item);
			track('CommunityUnpinned', {
				community_id: item.community_id,
				community_name: item.name,
			});
		}
	};

	const onImageError = (e: any) => {
		e.target.onerror = null;
		e.target.src = CommunitityPlaceholder;
	};

	useEffect(() => {
		if (isDragging) {
			track('CommunitiesReordered', {
				community_id: community?.community_id,
				community_name: community?.name,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isDragging]);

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
				className={classNames('rounded-1 p-3 m-0', {
					'bg-l10-info': isPinned,
					'border-info': isDragging,
				})}
				shadow='none'
				borderSize={1}>
				<div className='row'>
					<div className='col-auto d-flex align-items-center'>
						{isPinned && (
							<Icon icon='DragIndicator' size='2x' className='text-black-50' />
						)}
						<Avatar
							src={getWebpUrlForImage(community.dp_s) || CommunitityPlaceholder}
							color='light'
							size={44}
							onError={onImageError}
						/>
					</div>
					<div className='col text-truncate'>
						<div className='d-flex flex-column'>
							<CardLabel>
								<CardTitle className='h6 fw-medium'>{community.name}</CardTitle>
								<CardSubTitle className='small text-muted'>
									@{community.handle}
								</CardSubTitle>
							</CardLabel>
						</div>
						<div className='d-flex gap-3 mt-3'>
							<CardSubTitle className='small'>
								<b>{community.no_of_members}</b>{' '}
								<span className='text-muted'>Member</span>
							</CardSubTitle>

							<CardSubTitle className='small'>
								<b>{community.no_of_loops}</b>{' '}
								<span className='text-muted'>Groups</span>
							</CardSubTitle>

							<CardSubTitle className='small'>
								<b>{community.no_of_videos}</b>{' '}
								<span className='text-muted'>Posts</span>
							</CardSubTitle>
						</div>
					</div>
					<div className='col-auto d-flex align-items-center'>
						<Tooltips
							title={isPinned ? 'Unpin Community' : 'Pin Community'}
							placement='top'
							className='mb-3'>
							<Button
								className='pin-button'
								color={isPinned ? 'info' : 'light'}
								isLink
								icon={isPinned ? 'PushPin1Filled' : 'PushPin1'}
								onClick={() => handlePinOrUnpin(community)}
							/>
						</Tooltips>
					</div>
				</div>
			</Card>
		</li>
	);
};

ReorderCard.propTypes = {
	isPinned: PropTypes.bool,
	isDragging: PropTypes.bool,
};

ReorderCard.defaultProps = {
	isPinned: false,
	isDragging: false,
};

export default ReorderCard;
