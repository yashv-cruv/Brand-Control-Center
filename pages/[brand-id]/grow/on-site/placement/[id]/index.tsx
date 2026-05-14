import React from 'react';
import type { NextPage } from 'next';
// import ConfirmationModal from '@common/partial/Embed/ConfirmationModal';
import useRouteChangeConfirmation from '@common/partial/Embed/useRouteChangeConfirmation';
import EmbedPreview from '@common/partial/Embed/EmbedPreview';
import { isReadOnlyField } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';

const Id: NextPage = () => {
	const { isOpen, handleProceed, handleCancel, type } = useRouteChangeConfirmation();

	return (
		<>
			{/* <ConfirmationModal isOpen={isOpen} onProceed={handleProceed} onCancel={handleCancel} /> */}
			<GenericModal
				isOpen={isOpen}
				onClose={handleCancel}
				onProceed={handleProceed}
				config={modalConfigs.confirmRedirect}
			/>
			<EmbedPreview type={type} isViewOnly={isReadOnlyField('placement')} />
		</>
	);
};

export default Id;
