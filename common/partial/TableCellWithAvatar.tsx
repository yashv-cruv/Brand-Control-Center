import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import classNames from 'classnames';
import React from 'react';
import TableCellTitleWithLink from './TableCellTitleWithLink';

interface TableCellWithAvatarProps {
	avatarImage?: {
		url: string;
		fallback: 'user' | 'community' | 'group';
	};
	showToolTipIcon?: boolean;
	toolTipText?: string;
	title: string;
	titlePrefix?: string;
	subTitle?: string | null;
	subTitlePrefix?: string;
	redirectTo?: string;
	linkTarget?: '_self' | '_blank' | '_parent' | '_top';
	hasTextTruncate?: boolean;
}

const TableCellWithAvatar = (props: TableCellWithAvatarProps) => {
	const {
		avatarImage,
		title,
		titlePrefix,
		subTitle,
		subTitlePrefix,
		redirectTo,
		linkTarget = '_blank',
		toolTipText,
		showToolTipIcon = true,
		hasTextTruncate = false,
	} = props;

	return (
		<div className='d-flex align-items-center gap-2'>
			{avatarImage && (
				<div className='flex-shrink-0'>
					<Avatar
						src={getWebpUrlForImage(avatarImage.url)}
						color='light'
						size={36}
						onError={(e) => onImageError(e, avatarImage.fallback || 'community')}
					/>
				</div>
			)}

			<div className='flex-grow-1 d-flex flex-column align-items-start'>
				<TableCellTitleWithLink
					title={title}
					titlePrefix={titlePrefix}
					toolTipText={toolTipText}
					redirectTo={redirectTo}
					hasTextTruncate={hasTextTruncate}
					showToolTipIcon={showToolTipIcon}
					linkTarget={linkTarget}
				/>

				{subTitle && (
					<small
						className={classNames('text-gray-600 fw-normal', {
							'wb-break-all text-overflow-clamp-1': hasTextTruncate,
						})}>
						{subTitlePrefix}
						{subTitle}
					</small>
				)}
			</div>
		</div>
	);
};

export default TableCellWithAvatar;
