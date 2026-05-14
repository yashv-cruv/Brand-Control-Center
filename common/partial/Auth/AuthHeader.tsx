import React from 'react';

const AuthHeader = ({ title, subtitle }: { title: string; subtitle: string | React.ReactNode }) => {
	return (
		<div className='col-12'>
			<div className='row gap-3 justify-content-center'>
				<div className='col-12'>
					<h5 className='fs-16px text-gray-900 fw-semibold text-center m-0'>{title}</h5>
				</div>
				<div className='col-12'>
					<p className='fs-14px text-gray-700 text-center m-0'>{subtitle}</p>
				</div>
			</div>
		</div>
	);
};

export { AuthHeader };
