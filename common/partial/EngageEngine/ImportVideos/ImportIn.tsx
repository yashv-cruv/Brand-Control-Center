import React from 'react';
import ProcessingVideoCount from '@common/partial/EngageEngine/ImportVideos/ProcessingVideoCount';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import { Dropdown } from '@common/partial/Curate/CommunityGroupDropdown';
import { isReadOnlyField } from '@common/function/permissionUtils';

interface ImportInProps {
	defaultCommunityId?: string;
	defaultGroupId?: string;
	defaultMultiCommunityId?: string[];
	defaultMultiGroupId?: string[];
}

const ImportIn = (props: ImportInProps) => {
	const { setSelectedCommunityIds, setSelectedLoopIds, selectedCommunityIds } =
		useEeUploadStore();

	return (
		<div className='w-100 d-flex align-items-baseline justify-content-between gap-2'>
			<div className='d-flex flex-column flex-grow-1'>
				<Dropdown
					hasPermission={!isReadOnlyField('import')}
					defaultCommunityId={props?.defaultCommunityId}
					defaultGroupId={props?.defaultGroupId}
					handleSelectCommunity={(items) => {
						const communityIds = Array.isArray(items)
							? items.map((item) => item.value)
							: [];
						setSelectedCommunityIds(communityIds);
					}}
					handleSelectGroup={(items) => {
						const groupIds = Array.isArray(items)
							? items.map((item) => item.value)
							: [];
						setSelectedLoopIds(groupIds);
					}}
				/>
				{selectedCommunityIds.length === 0 && (
					<p className='text-gray-600 mt-3 mb-0 small'>
						Videos will automatically be imported into the recommended community and
						group. To import videos to a specific destination, select the desired
						community and/or group.
					</p>
				)}
			</div>
			<div className='position-relative button-tabs'>
				<ProcessingVideoCount />
			</div>
		</div>
	);
};

export default ImportIn;
