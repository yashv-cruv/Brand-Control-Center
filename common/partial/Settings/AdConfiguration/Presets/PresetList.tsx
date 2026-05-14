'use client';

import React, { useState } from 'react';
import { InfiniteScroll } from '@components/InfiniteScroll';
import GenericModal from '@components/GenericModal';
import showNotification from '@components/extras/showNotification';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteMonetizationPresetAPI, duplicateMonetizationPresetAPI } from '@lib/api/v2/presets';
import { PresetListItem } from './PresetListItem';
import { IPresetListItem } from './types';

interface PresetListProps {
	presets: IPresetListItem[];
	hasNextPage: boolean;
	isLoadingMore: boolean;
	onLoadMore: () => void;
	onRefresh: () => void;
}

const PresetList: React.FC<PresetListProps> = ({
	presets,
	hasNextPage,
	isLoadingMore,
	onLoadMore,
	onRefresh,
}) => {
	const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string; name: string }>({
		isOpen: false,
		id: '',
		name: '',
	});
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDeleteConfirm = (id?: string) => {
		if (!id) return;
		setIsDeleting(true);
		deleteMonetizationPresetAPI(id)
			.then(({ code }) => {
				if (code === 200) {
					setDeleteModal({ isOpen: false, id: '', name: '' });
					showNotification('Preset deleted', `"${deleteModal.name}" has been deleted.`);
					onRefresh();
				}
			})
			.catch(() => showNotification('Error', 'Oops, something went wrong!'))
			.finally(() => setIsDeleting(false));
	};

	const handleDuplicate = (id: string, name: string) => {
		duplicateMonetizationPresetAPI(id)
			.then(({ code }) => {
				if (code === 200) {
					showNotification(
						'Preset duplicated',
						`"${name}" has been duplicated successfully.`,
					);
					onRefresh();
				}
			})
			.catch(() => showNotification('Error', 'Failed to duplicate preset'));
	};

	return (
		<>
			<GenericModal
				isOpen={deleteModal.isOpen}
				config={modalConfigs.deletePreset}
				items={{ id: deleteModal.id }}
				isLoading={isDeleting}
				onClose={() => setDeleteModal({ isOpen: false, id: '', name: '' })}
				onProceed={handleDeleteConfirm}
			/>

			<div className='row'>
				<InfiniteScroll
					getNextPage={onLoadMore}
					hasNextPage={hasNextPage}
					isLoadingNextPage={isLoadingMore}>
					{presets.map((preset) => (
						<div className='col-12' key={preset.id}>
							<PresetListItem
								{...preset}
								onDelete={(id, name) => setDeleteModal({ isOpen: true, id, name })}
								onDuplicate={handleDuplicate}
							/>
						</div>
					))}
				</InfiniteScroll>
			</div>
		</>
	);
};

export { PresetList };
