import React from 'react';
import NovuIntegration from '@components/NovuIntegration';
import CommonWalletDrawer from './CommonWalletDrawer';

const TopNavRightSideComponent: React.FC = () => {
	return (
		<div className='d-flex align-items-center justify-content-center gap-2'>
			<CommonWalletDrawer />
			<NovuIntegration />
		</div>
	);
};

export default TopNavRightSideComponent;
