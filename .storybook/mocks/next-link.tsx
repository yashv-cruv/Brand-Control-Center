import React from 'react';

interface LinkProps {
	href: string;
	children?: React.ReactNode;
	className?: string;
	rel?: string;
	target?: string;
	[key: string]: unknown;
}

const Link = ({ href, children, ...props }: LinkProps) => (
	<a href={href} {...props}>
		{children}
	</a>
);

export default Link;
