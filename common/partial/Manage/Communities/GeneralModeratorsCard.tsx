import React, { FC } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission } from '@common/function/permissionUtils';

const useStyles = createUseStyles((theme: { isRemovable: boolean }) => ({
	cardContainer: {
		width: '256px',
		height: theme?.isRemovable ? '120px' : '90px',
	},
}));

type TItem = {
	profileImage: string;
	nickname: string;
	name: string;
	bio: string;
	id: string;
	isOwner: boolean;
};

interface IGeneralModeratorsCard {
	isRemovable?: boolean;
	item: TItem;
	onRemove?: (args: string) => void;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const GeneralModeratorsCard: FC<IGeneralModeratorsCard> = ({
	isRemovable = false,
	item,
	onRemove,
}) => {
	const { track } = useRudderEvents();
	const styles = useStyles({ theme: { isRemovable } });
	const profileImg = (url: string) => {
		try {
			// eslint-disable-next-line no-new
			new URL(url);
			return getWebpUrlForImage(url);
		} catch (err) {
			return `${process.env.NEXT_PUBLIC_MEDIA_URL}/webapp_assets/assets/avatar/${url}.gif`;
		}
	};

	return (
		<div className={classNames('d-flex border rounded-1 p-2', styles.cardContainer)}>
			<Avatar
				src={profileImg(item?.profileImage) || defaultImg('user')}
				color='dark'
				size={36}
				onError={(e) => onImageError(e, 'user')}
			/>

			<div
				className='d-flex flex-column gap-2 justify-content-between'
				style={{ maxWidth: '226px' }}>
				<div className='d-flex flex-column gap-1 ms-3'>
					<div className='d-flex justify-content-between align-items-center pe-3'>
						<p className='text-overflow-clamp-1 m-0 fs-14px fw-medium'>
							@{item?.nickname}
						</p>
						{item.isOwner && (
							<span
								className='badge ms-2'
								style={{ color: '#0645FF', background: '#CDDAFF' }}>
								Owner
							</span>
						)}
					</div>
					<p className='text-muted text-overflow-clamp-1 text-break m-0 fs-12px fw-medium'>
						{item?.name}
					</p>
					<p className='text-body-tertiary text-overflow-clamp-1 text-break m-0 fs-12px fw-normal'>
						{item?.bio}
					</p>
				</div>
				{isRemovable && onRemove && (
					<Button
						isLink
						color='danger'
						isDisable={!hasPermission('community_members', 'delete')}
						onClick={() => {
							onRemove(item.id);
							track('ModeratorRemoved', {
								moderator_name: item?.name,
							});
						}}>
						Remove as Admin
					</Button>
				)}
			</div>
		</div>
	);
};

export default GeneralModeratorsCard;
