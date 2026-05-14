import React, { ComponentProps } from 'react';

const AuthFooter = ({ children, ...props }: ComponentProps<'div'>) => {
	return (
		<div className='col-12'>
			<div {...props}>{children}</div>
		</div>
	);
};

export { AuthFooter };
