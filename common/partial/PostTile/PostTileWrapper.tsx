'use client';

import { ReactNode } from 'react';
import { COLORS } from '@styles/colors';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { usePostTileStyles } from './styles';

interface IPostTileWrapper {
	variant: 'ManagePost' | 'CuratePost' | 'CompactCuratePost' | 'SponsoredPost';
	thumbnail: string;
	children: ReactNode;
	showOverlay?: boolean;
	remainingCount?: number;
}

const PostTileWrapper = ({
	variant,
	thumbnail,
	children,
	showOverlay,
	remainingCount,
}: IPostTileWrapper) => {
	const classes = usePostTileStyles();
	/**
	 * Sizes:   sm | md | lg
	 * Avatar:  20 | 24 | 32
	 * Font:    14 | 16 | 18
	 */

	const CONTAINER_SIZE = {
		ManagePost: {
			height: 366,
			width: 366 * (9 / 16),
		},
		CuratePost: {
			height: 334,
			width: 334 * (9 / 16),
		},
		CompactCuratePost: {
			height: 185,
			width: 185 * (9 / 16),
		},
		SponsoredPost: {
			height: 263,
			width: 148,
		},
	};

	return (
		<div
			className={`bg-gray-700 overflow-hidden p-0 border-radius-8 position-relative ${classes.tileContainer}`}
			style={{
				height: CONTAINER_SIZE[variant].height,
				width: CONTAINER_SIZE[variant].width,
				backgroundColor: COLORS.light100,
			}}>
			{/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
			<img
				loading='lazy'
				className='mw-100 h-100 bg-gray-200 object-fit-cover'
				src={thumbnail ?? defaultImg('postCard')}
				onError={(e) => onImageError(e, 'postCard')}
			/>

			{showOverlay && (
				<div className={classes.remainingOverlay}>
					{remainingCount !== undefined && remainingCount > 0 && (
						<div className={classes.remainingBadge}>+{remainingCount}</div>
					)}
				</div>
			)}

			{children}
		</div>
	);
};

export { PostTileWrapper };
