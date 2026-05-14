import React from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';

interface ICategoriesEmptyView {
	onSetAddCategory: (status: boolean) => void;
	permissionStatus: boolean;
}

const CategoriesEmptyView: React.FC<ICategoriesEmptyView> = ({
	onSetAddCategory,
	permissionStatus,
}) => {
	return (
		<div className='align-items-center d-flex flex-column justify-content-center text-center bg-gray-100 h-100'>
			<Icon
				icon='Ballot'
				color='primary'
				size='4x'
				className='mb-3 text-gray-500 opacity-50'
			/>
			<p className='mb-0 text-gray-900 fw-semibold mb-1'>No categories found.</p>
			<p className='small text-gray-600'>All categories will be displayed here.</p>
			<Button
				icon='add'
				type='button'
				color='primary'
				isDisable={permissionStatus}
				isLight
				onClick={() => onSetAddCategory(true)}>
				Add Category
			</Button>
		</div>
	);
};

export default CategoriesEmptyView;
