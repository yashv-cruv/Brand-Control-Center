import Button from '@components/bootstrap/Button';
import React from 'react';

const ActionButtons = () => {
	return (
		<div className='d-flex gap-2 mt-3'>
			<Button type='button' color='info'>
				Approve
			</Button>
			<Button type='button' color='info' isLight>
				Move
			</Button>
			<Button type='button' color='danger' isLink>
				Reject
			</Button>
		</div>
	);
};

export default ActionButtons;
