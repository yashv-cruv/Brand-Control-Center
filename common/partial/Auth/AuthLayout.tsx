import React, { ComponentProps } from 'react';
import Card from '@components/bootstrap/Card';

interface AuthLayoutProps extends ComponentProps<'div'> {
	containerClassName?: string;
}

const AuthLayout = ({ containerClassName, ...props }: AuthLayoutProps) => {
	return (
		<Card className={`main-card ${containerClassName || ''}`}>
			<div {...props}>{props.children}</div>
		</Card>
	);
};

export { AuthLayout };
