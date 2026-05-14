import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { getCommunityLoopsAPI } from '@lib/api/community';
import { updateLoopOrderAPI } from '@lib/api/loop';
import PinnedGroups from './PinnedGroups';
import UnpinnedGroups from './UnpinnedGroups';

export type TReorderGroup = {
	id: string;
	name: string;
	no_of_posts: number;
	no_of_views: number;
	position: number | null;
};

interface IGroupReorderModal {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	communityId: string;
	updateList: (pinnedGrp: TReorderGroup[]) => Promise<void>;
}

function transformArrayData(list: any[] = []): TReorderGroup[] {
	return list.map(({ chat_id, group, position }) => ({
		id: chat_id,
		name: group?.group_name,
		no_of_posts: group?.no_of_videos,
		no_of_views: group?.no_of_views,
		position,
	}));
}

const GroupReorderModal = ({ isOpen, setIsOpen, communityId, updateList }: IGroupReorderModal) => {
	const [paginationConfig, setPaginationConfig] = useState({ pageNo: 1, query: '' });
	const [pinnedGrp, setPinnedGrp] = useState<TReorderGroup[] | []>([]);
	const [unpinnedGrp, setUnpinnedGrp] = useState<TReorderGroup[] | []>([]);
	const [stats, setStats] = useState({ pinned: 0, unpinned: 0 });
	const [hasMore, setHasMore] = useState(true);
	const [isFetching, setIsFetching] = useState(false);
	const [initialLoading, setInitialLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isUpdated, setIsUpdated] = useState(false);

	const onModalClose = () => {
		setPinnedGrp([]);
		setUnpinnedGrp([]);
		setStats({ pinned: 0, unpinned: 0 });
		setHasMore(true);
		setIsFetching(false);
		setInitialLoading(false);
		setIsOpen(false);
	};

	const pinGroup = (groupId: string) => {
		const updatedUnpinnedGroups = unpinnedGrp.filter(({ id }) => id !== groupId);
		const groupToPin = unpinnedGrp.find(({ id }) => id === groupId);
		if (!groupToPin) return; // Exit early if group not found

		// Add group with position
		setPinnedGrp((prev) => [...prev, { ...groupToPin, position: pinnedGrp.length + 1 }]);

		// Remove group from unpinned list
		setUnpinnedGrp(updatedUnpinnedGroups);

		// Increment pinned count & Decrement unpinned count
		setStats({ pinned: pinnedGrp.length + 1, unpinned: Math.max(0, unpinnedGrp.length - 1) });
	};

	const unpinGroup = (groupId: string) => {
		const updatedUnpinnedGroups = pinnedGrp.filter(({ id }) => id !== groupId);
		const reassignPosition = updatedUnpinnedGroups.map((i, index) => ({
			...i,
			position: index + 1,
		}));
		const groupToUnpin = pinnedGrp.find(({ id }) => id === groupId);
		if (!groupToUnpin) return; // Exit early if group not found

		// Remove group from pinned list
		setPinnedGrp(reassignPosition);

		// Add group with position null
		setUnpinnedGrp([...unpinnedGrp, { ...groupToUnpin, position: null }]);

		// Increment unpinned count & Decrement pinned count
		setStats({ unpinned: unpinnedGrp.length + 1, pinned: Math.max(0, pinnedGrp.length - 1) });
	};

	const loadMoreData = ({ pageNo, query }: { pageNo: number; query: string }) => {
		setIsFetching(true);
		const params = {
			community_id: communityId,
			page_no: pageNo,
			limit: 12,
			query_string: query,
			position: true,
		};
		getCommunityLoopsAPI(params)
			.then((data) => {
				if (data?.code === 200) {
					let conversations = data?.data?.conversations || [];
					if (conversations?.length < params.limit) {
						setHasMore(false);
					}
					conversations = transformArrayData(conversations);

					/* Set data initially for pinned list */
					if (pageNo === 1 && query === '') {
						setPinnedGrp(
							conversations.filter(
								({ position }: { position: number | null }) => position,
							),
						);

						let count = 0;
						count = conversations.filter(
							({ position }: TReorderGroup) => position,
						).length;
						setStats({ pinned: count, unpinned: 0 });
						count = data?.data?.no_of_data;
						setStats((prev) => ({
							...prev,
							unpinned:
								count > prev.pinned ? Math.max(0, count - prev.pinned) : count,
						}));
					}

					/* Set data when search for pinned list */
					if (pageNo === 1 && query !== '') {
						setPinnedGrp((prev) => prev);
						let count = 0;
						count = conversations.filter(
							({ position }: TReorderGroup) => position,
						).length;
						count = data?.data?.no_of_data;
						setStats((prev) => ({
							...prev,
							unpinned:
								count > prev.pinned ? Math.max(0, count - prev.pinned) : count,
						}));
					}

					const filtered = conversations.filter(
						({ position }: TReorderGroup) => !position,
					);

					setUnpinnedGrp((prev) => (pageNo === 1 ? filtered : [...prev, ...filtered]));
				}
			})
			.catch(() => {
				setPinnedGrp([]);
				setUnpinnedGrp([]);
			})
			.finally(() => {
				setIsFetching(false);
				setInitialLoading(false);
			});
	};

	const onSaveChanges = () => {
		const payload = {
			community_uuid: communityId,
			conversations: pinnedGrp?.map(({ id, position }) => ({
				conversation_id: id,
				position,
			})),
		};

		setIsSubmitting(true);
		updateLoopOrderAPI(payload)
			.then(async (data) => {
				if (data.code === 200) {
					await updateList(pinnedGrp);
					onModalClose();
				}
			})
			.catch(() => null)
			.finally(() => setIsSubmitting(false));
	};

	useEffect(() => {
		loadMoreData(paginationConfig);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	return (
		<Modal
			setIsOpen={onModalClose}
			isOpen={isOpen}
			titleId='group-reorder-modal'
			isCentered
			size='xl'
			isAnimation={false}>
			<ModalHeader setIsOpen={onModalClose} className='align-items-start px-4 pt-4'>
				<ModalTitle tag='h4' className='fw-semibold mt-2' id='group-reorder-modal'>
					Reorder Groups
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-6 border-end pe-3'>
						<PinnedGroups
							groups={pinnedGrp}
							totalGroups={stats.pinned}
							handleUnpin={(e) => {
								unpinGroup(e);
								setIsUpdated(true);
							}}
							onReordered={(e) => {
								setPinnedGrp(e);
								setIsUpdated(true);
							}}
							isFetching={initialLoading}
						/>
					</div>
					<div className='col ms-3'>
						<UnpinnedGroups
							groups={unpinnedGrp}
							handlePin={(e) => {
								pinGroup(e);
								setIsUpdated(true);
							}}
							isFetching={isFetching}
							setIsFetching={setIsFetching}
							setHasMore={setHasMore}
							hasMore={hasMore}
							totalGroups={stats.unpinned}
							updatePagination={setPaginationConfig}
							pageNo={paginationConfig.pageNo}
							pinLimitReached={stats.pinned === 2}
						/>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' isDisable={isSubmitting} onClick={onModalClose}>
					Cancel
				</Button>
				<Button
					color='primary'
					isDisable={isSubmitting || !isUpdated}
					onClick={onSaveChanges}>
					{isSubmitting && <Spinner color='light' isSmall inButton />}
					Save Changes
				</Button>
			</ModalFooter>
		</Modal>
	);
};

GroupReorderModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default GroupReorderModal;
