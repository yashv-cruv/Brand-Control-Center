import React from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';

interface CreateActionButtonProps {
	label: string;
	onClick?: () => void;
}

const CreateActionButton: React.FC<CreateActionButtonProps> = ({ label, onClick }) => {
	return (
		<Button
			onClick={onClick}
			color='primary'
			isOutline
			className='px-2 py-3 border-0 border-top text-gray-800 w-100 text-start bg-transparent rounded-0 d-flex align-items-center'>
			<span className='w-24px h-24px bg-primary-subtle d-flex align-items-center justify-content-center border-radius-8 me-3'>
				<Icon icon='Add' size='lg' color='primary' />
			</span>
			<span className='small'>{label}</span>
		</Button>
	);
};

export default CreateActionButton;
