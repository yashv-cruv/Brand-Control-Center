import React from 'react';

interface IconProps {
	size?: number;
	fill?: string;
	stroke?: string;
	strokeWidth?: number | string;
	className?: string;
}

/** ▶  Play triangle */
export const PlayIcon: React.FC<IconProps> = ({ size = 16, fill = 'white', className }) => (
	<svg width={size} height={size} viewBox='0 0 24 24' fill={fill} className={className}>
		<path d='M8 5v14l11-7z' />
	</svg>
);

/** ♥  Heart / Like */
export const HeartIcon: React.FC<IconProps> = ({
	size = 9,
	stroke = 'white',
	strokeWidth = '2.5',
	className,
}) => (
	<svg
		width={size}
		height={size}
		viewBox='0 0 24 24'
		fill='none'
		stroke={stroke}
		strokeWidth={strokeWidth}
		className={className}>
		<path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' />
	</svg>
);

/** 💬  Chat bubble */
export const ChatIcon: React.FC<IconProps> = ({
	size = 9,
	stroke = 'white',
	strokeWidth = '2.5',
	className,
}) => (
	<svg
		width={size}
		height={size}
		viewBox='0 0 24 24'
		fill='none'
		stroke={stroke}
		strokeWidth={strokeWidth}
		className={className}>
		<path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
	</svg>
);

/** ⛶  Corner scan frame (used on in-stream ad thumbnails) */
export const ScanFrameIcon: React.FC<IconProps> = ({
	size = 22,
	stroke = 'rgba(255,255,255,0.25)',
	strokeWidth = '1.5',
	className,
}) => (
	<svg
		width={size}
		height={size}
		viewBox='0 0 24 24'
		fill='none'
		stroke={stroke}
		strokeWidth={strokeWidth}
		className={className}>
		<path d='M3 7V5a2 2 0 0 1 2-2h2' />
		<path d='M17 3h2a2 2 0 0 1 2 2v2' />
		<path d='M21 17v2a2 2 0 0 1-2 2h-2' />
		<path d='M7 21H5a2 2 0 0 1-2-2v-2' />
	</svg>
);
