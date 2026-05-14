import React from 'react';

interface ImageProps {
	src: string;
	alt: string;
	width?: number | string;
	height?: number | string;
	fill?: boolean;
	className?: string;
	style?: React.CSSProperties;
	[key: string]: unknown;
}

const Image = ({ src, alt, width, height, fill, style, ...props }: ImageProps) => (
	// eslint-disable-next-line @next/next/no-img-element
	<img
		src={src}
		alt={alt}
		width={fill ? '100%' : width}
		height={fill ? '100%' : height}
		style={fill ? { objectFit: 'cover', ...style } : style}
		{...props}
	/>
);

export default Image;
