import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import React from 'react';

interface CreateNewBrandProps {
	onClick: () => void;
	message: string;
	className: string;
}

const CreateNewBrand: React.FC<CreateNewBrandProps> = ({ onClick, message, className }) => (
	<div className={className}>
		<p className='mb-0 small ps-3'>{message}</p>
		<Button onClick={onClick} isLight className='align-items-center border-0 d-flex gap-2'>
			<div className='align-items-center bg-info-subtle border-radius-10 d-flex p-1'>
				<Icon icon='Add' color='primary' size='lg' className='fs-3' />
			</div>
			New brand
		</Button>
	</div>
);

export default CreateNewBrand;
