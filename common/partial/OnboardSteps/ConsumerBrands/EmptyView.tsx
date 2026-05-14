import React from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { hasPermission } from '@common/function/permissionUtils';

interface IEmptyView {
	onSetAddData: (status: boolean) => void;
}

const EmptyView: React.FC<IEmptyView> = ({ onSetAddData }) => {
	return (
		<div className='border-radius-12 align-items-center d-flex flex-column justify-content-center text-center bg-gray-100 h-100'>
			<Icon
				icon='Ballot'
				color='primary'
				size='4x'
				className='mb-3 text-gray-500 opacity-50'
			/>
			<p className='mb-0 text-gray-900 fw-semibold mb-1'>No consumer brand found.</p>
			<p className='small text-gray-600'>All brands will be displayed here.</p>
			<Button
				icon='add'
				type='button'
				color='primary'
				isLight
				isDisable={!hasPermission('brand_partners', 'create')}
				onClick={() => onSetAddData(true)}>
				Add Brand
			</Button>
		</div>
	);
};

export default EmptyView;
