import React from 'react';
import Card from '@components/bootstrap/Card';
import AlarmSign from '@assets/images/alarm-sign.png';

const UnsupportedMobileView = () => {
	return (
		<Card className='main-card'>
			<div className='row g-4 p-5'>
				<div className='col-12 text-center'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img src={AlarmSign} alt='warning-sign' />
				</div>

				<div className='col-lg-12 text-center mt-5'>
					<h4 className='fw-semibold m-0'>Oops! Mobile view isn’t supported.</h4>
				</div>

				<div className='col-lg-12 text-center'>
					<p className='text-gray-700'>
						Our platform is best experienced on a desktop browser. Jump over to the web
						for the complete experience.
					</p>
				</div>
			</div>
		</Card>
	);
};

export default UnsupportedMobileView;
