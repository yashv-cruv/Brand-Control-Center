'use client';

import { IBottomAnimatedOverlayLayout } from '../types';

const ChannelBottomLayout = ({
	title,
	className,
	children,
	...props
}: IBottomAnimatedOverlayLayout) => {
	return (
		<div
			className={`d-flex flex-column overflow-hidden pt-2 px-3 bg-body ${className}`}
			{...props}>
			<p className='fs-10px fw-medium text-gray-600 mb-2'>{title}</p>
			{children}
		</div>
	);
};

export { ChannelBottomLayout };
