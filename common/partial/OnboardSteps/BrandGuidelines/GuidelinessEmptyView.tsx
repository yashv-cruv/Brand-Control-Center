import React from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';

interface IGuidelinesEmptyView {
	onSetAddGuideline: (status: boolean) => void;
}

const GuidelinesEmptyView: React.FC<IGuidelinesEmptyView> = ({ onSetAddGuideline }) => {
	return (
		<div className='align-items-center bg-gray-100 d-flex flex-column h-100 justify-content-center text-center'>
			<Icon icon='Ballot' size='4x' className='mb-3 text-gray-500' />
			<p className='mb-0 text-body fw-semibold mb-1'>There are no guidelines!</p>
			<p className='small text-black-50'>All guidelines will appear here.</p>
			<Button
				icon='add'
				type='button'
				color='primary'
				isLight
				onClick={() => onSetAddGuideline(true)}>
				Add Guideline
			</Button>
		</div>
	);
};

export default GuidelinesEmptyView;
