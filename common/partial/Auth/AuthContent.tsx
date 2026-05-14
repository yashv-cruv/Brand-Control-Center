import React, { ComponentProps } from 'react';

const AuthContent = ({ children, ...props }: ComponentProps<'div'>) => {
	return (
		<div className='col-12'>
			<div {...props}>{children}</div>
		</div>
	);
};

export { AuthContent };
