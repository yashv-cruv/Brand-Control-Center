import React from 'react';
import classNames from 'classnames';

export const ModuleTitle = ({ children, ...restProps }: React.HTMLAttributes<HTMLSpanElement>) => {
	return (
		<span
			className={classNames('col-12 fw-medium text-gray-600', restProps.className)}
			{...restProps}>
			{children}
		</span>
	);
};

export const Divider = () => {
	return (
		<div className='col-12 my-1'>
			<hr />
		</div>
	);
};
