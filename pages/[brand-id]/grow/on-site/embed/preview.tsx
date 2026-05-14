import React from 'react';
import type { NextPage } from 'next';
import { useEmbedStore } from '@common/partial/Embed/store';
// import ConfirmationModal from '@common/partial/Embed/ConfirmationModal';
import useRouteChangeConfirmation from '@common/partial/Embed/useRouteChangeConfirmation';
import EmbedPreview from '@common/partial/Embed/EmbedPreview';
import { isReadOnlyField } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';

const Preview: NextPage = () => {
	const { embedData } = useEmbedStore();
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
			<EmbedPreview
				kind='preview'
				duplicateEmbedData={embedData}
				type={type}
				isViewOnly={isReadOnlyField('onsite')}
			/>
		</>
	);
};

export default Preview;
