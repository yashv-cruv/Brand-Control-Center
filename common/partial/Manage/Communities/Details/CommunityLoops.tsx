import React, { Suspense, useEffect, useState } from 'react';
import CommunityLoopsTable from '@common/partial/Manage/Communities/CommunityLoopsTable';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import Button from '@components/bootstrap/Button';
import { updateLoopOrderAPI } from '@lib/api/loop';
import { getCommunityLoopsAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';
import { useModal } from '../../../../../context/modalHandlerContext';

interface IProps {
	communityId: string;
	refetchDetails: () => void;
}

const GroupReorderModal = React.lazy(
	() => import('@common/partial/Manage/Loops/GroupReorderModal'),
);

const CommunityLoops = ({ communityId, refetchDetails }: IProps) => {
	const { community, communityLoops, deleteCommunityLoop, setCommunityLoops } =
		useManageCommunitiesStore();
	const { openModal, responseData } = useModal();
	const [searchInputVal, setSearchInputVal] = useState('');
	const [filteredLoops, setFilteredLoops] = useState(communityLoops || []);
	const [isOpenReorder, setIsOpenReorder] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const isPinLimitReached = communityLoops.filter((i) => i?.position !== null).length >= 2;
	const pinnedLoops = communityLoops
		.filter((loop) => loop.position)
		.map(({ chat_id, position }) => ({ conversation_id: chat_id, position }));

	const filterMembersList = (searchValue: string) => {
		return Object.values(communityLoops).filter(
			({ group }) =>
				group.group_name?.toLowerCase().includes(searchValue) ||
				group.group_description.toLowerCase().includes(searchValue),
		);
	};

	const handleSearch = (_e: any) => {
		const searchValue = _e.target.value.toLowerCase();
		setSearchInputVal(_e.target.value);

		if (searchValue === '') {
			setFilteredLoops(communityLoops);
		} else {
			const searchUsers = filterMembersList(searchValue);
			setFilteredLoops(searchUsers);
		}
	};

	const updateList = async () => {
		const params = {
			community_id: communityId,
			page_no: 1,
			limit: 500,
			position: true,
		};

		await getCommunityLoopsAPI(params)
			.then((data) => {
				if (data.code === 200) {
					setCommunityLoops(data.data.conversations);
				}
			})
			.catch(() => setCommunityLoops([]));
	};

	const pinOrUnpinLoop = async (loopId: string, action: 'pin' | 'unpin' | 'forcePin') => {
		setIsLoading(true);
		let updatedConversations = [...pinnedLoops];

		if (action === 'pin') {
			updatedConversations.push({
				conversation_id: loopId,
				position: updatedConversations.length + 1,
			});
		} else if (action === 'unpin') {
			updatedConversations = updatedConversations.filter(
				(loop) => loop.conversation_id !== loopId,
			);
		} else if (action === 'forcePin') {
			/* Remove first pinned group from list */
			updatedConversations.shift();
			updatedConversations.push({
				conversation_id: loopId,
				position: updatedConversations.length + 1,
			});
		}

		updatedConversations = updatedConversations.map((loop, index) => ({
			...loop,
			position: index + 1,
		}));

		const payload = {
			community_uuid: communityId,
			conversations: updatedConversations,
		};
		await updateLoopOrderAPI(payload)
			.then(async (data) => {
				if (data.code === 200) {
					await updateList();
				}
			})
			.catch((error) => console.log('Group pin/unpin error', error))
			.finally(() => setIsLoading(false));
	};

	// Open group creation modal with default current community selection from dropdown
	const handleOpenModal = () => {
		openModal(
			'group',
			JSON.stringify({
				id: community?.community_id,
				name: community?.name,
				type: community?.type,
			}),
		);
	};

	useEffect(() => {
		if (!responseData) return;
		refetchDetails();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [responseData]);

	useEffect(() => {
		if (!communityLoops) return;
		setFilteredLoops(communityLoops);
	}, [communityLoops]);

	return (
		<>
			{isOpenReorder && (
				<Suspense>
					<GroupReorderModal
						isOpen={isOpenReorder}
						setIsOpen={setIsOpenReorder}
						communityId={communityId}
						updateList={updateList}
					/>
				</Suspense>
			)}

			<Card stretch className='rounded-4'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							Groups {communityLoops.length > 0 && `(${communityLoops.length})`}
						</CardTitle>
					</CardLabel>

					<CardActions>
						<div className='d-flex gap-3'>
							<FormGroup>
								<InputGroup>
									<InputGroupText>
										<Icon
											className='text-black-50 fs-3'
											icon='Search'
											forceFamily='material'
										/>
									</InputGroupText>
									<Input
										id='searchInput'
										placeholder='Search'
										ariaDescribedby='addon1'
										onChange={handleSearch}
										value={searchInputVal}
										disabled={communityLoops.length === 0}
									/>
								</InputGroup>
							</FormGroup>
							<Button
								className='border-radius-12'
								isLight
								color='primary'
								isDisable={
									!hasPermission('groups', 'edit') || filteredLoops?.length === 0
								}
								onClick={() => setIsOpenReorder(true)}>
								Reorder
							</Button>

							{filteredLoops?.length !== 0 && (
								<Button
									className='border-radius-12'
									isLight
									icon='Add'
									color='primary'
									isDisable={!hasPermission('groups', 'create')}
									onClick={() => handleOpenModal()}>
									New Group
								</Button>
							)}
						</div>
					</CardActions>
				</CardHeader>
				<CardBody className='pt-0' isScrollable>
					<CommunityLoopsTable
						data={filteredLoops}
						searchInputVal={searchInputVal}
						deleteLoop={deleteCommunityLoop}
						pinOrUnpinLoop={pinOrUnpinLoop}
						isPinLimitReached={isPinLimitReached}
						isLoading={isLoading}
						onOpenModal={() => handleOpenModal()}
					/>
				</CardBody>
			</Card>
		</>
	);
};

export default CommunityLoops;
