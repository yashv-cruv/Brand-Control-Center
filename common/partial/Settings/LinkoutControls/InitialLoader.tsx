import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import React from 'react';

const LinkoutControlsInitialLoader = () => {
	return (
		<div className='row'>
			<div className='col-6'>
				<Card stretch className='rounded-1'>
					<div className='d-flex align-items-center justify-content-center h-100'>
						<Spinner color='primary' />
					</div>
				</Card>
			</div>
			<div className='col-6'>
				<Card stretch className='rounded-1'>
					<div className='d-flex align-items-center justify-content-center h-100'>
						<Spinner color='primary' />
					</div>
				</Card>
			</div>
		</div>
	);
};

export default LinkoutControlsInitialLoader;
