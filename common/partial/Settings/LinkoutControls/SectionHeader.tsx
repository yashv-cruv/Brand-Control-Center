import React from 'react';

const SectionHeader = ({ title, subTitle }: { title: string; subTitle: string }) => {
	return (
		<div className='col-12'>
			<div className='d-flex flex-column'>
				<h5 className='fw-semibold'>{title}</h5>
				<small className='text-gray-600'>{subTitle}</small>
			</div>
		</div>
	);
};

export default SectionHeader;
