'use client';

import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';

const InitialSkeletonScreen = () => {
	return (
		<div className='row h-100'>
			<div className='col-auto' style={{ minWidth: '308px', maxWidth: '308px' }}>
				<Card stretch className='rounded-4 align-items-center justify-content-center'>
					<Spinner color='primary' />
				</Card>
			</div>
			<div className='col'>
				<Card stretch className='rounded-4 align-items-center justify-content-center'>
					<Spinner color='primary' />
				</Card>
			</div>
		</div>
	);
};

export { InitialSkeletonScreen };
