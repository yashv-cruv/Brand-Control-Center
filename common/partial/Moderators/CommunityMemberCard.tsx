import React, { FC } from 'react';
import { createUseStyles } from 'react-jss';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import { defaultImg, onImageError } from '@common/function/onImageError';

const useStyles = createUseStyles({
	container: {
		padding: '8px 12px',
	},
});

interface ICommunityMemberCardProps {
	items: {
		id: string | number;
		nickname: string | null;
		name: string;
		bio: string | null;
		profile_image: string;
	};
	selectedList: any[];
	onAdd?(...arg: any): void;
	onRemove?(...arg: any): void;
}

const CommunityMemberCard: FC<ICommunityMemberCardProps> = ({
	items,
	selectedList,
	onAdd,
	onRemove,
}) => {
	const styles = useStyles();

	const profileImg = (url: string) => {
		try {
			// eslint-disable-next-line no-new
			new URL(url);
			return url;
		} catch (err) {
			return `${process.env.NEXT_PUBLIC_MEDIA_URL}/webapp_assets/assets/avatar/${url}.gif`;
		}
	};

	const handleAddOrRemove = (member: any) => {
		if (selectedList.some((i) => i?.member_id === member)) {
			if (onRemove) onRemove(member);
		}

		if (!selectedList.some((i) => i?.member_id === member)) {
			if (onAdd) onAdd(member);
		}
	};

	return (
		// eslint-disable-rnext-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
		<div
			className={`d-flex align-items-center justify-content-between bg-gray-100 border-radius-12 ${styles.container}`}
			role='button'
			onClick={() => handleAddOrRemove(items.id)}>
			<div className='d-flex align-items-center gap-3'>
				<Avatar
					src={profileImg(items.profile_image || defaultImg('user'))}
					color='dark'
					size={40}
					onError={(e) => onImageError(e, 'user')}
				/>

				<div className='d-flex flex-column'>
					<p className='fs-14px fw-medium m-0'>@{items.nickname}</p>
					<p className='text-muted text-overflow-clamp-1 text-break fs-12px fw-medium m-0'>
						{items.name}
					</p>
					<p className='text-body-tertiary text-wrap text-overflow-clamp-2 text-break fs-12px fw-normal m-0'>
						{items.bio}
					</p>
				</div>
			</div>
			{selectedList.some((i) => i.member_id === items.id) && (
				<Icon
					color='primary'
					size='lg'
					icon='CheckCircleFilled'
					forceFamily='material'
					className='flex-shrink-0 ms-2'
				/>
			)}
		</div>
	);
};

export default CommunityMemberCard;
