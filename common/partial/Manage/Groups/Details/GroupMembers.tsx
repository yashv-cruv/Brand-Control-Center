import { FC, useEffect, useState } from 'react';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import SearchInput from '@components/forms/SearchInput';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { getLoopCollaboratorsAPI } from '@lib/api/manage';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import NoResultsState from '@common/partial/CommonNoResult';
import EmptyState from '@common/partial/CommonEmptyState';
import GroupMembersTable from '../GroupMembersTable';
import AddGroupMemberDrawer from '../AddGroupMemberDrawer';
import { debounce } from '../../../../../helpers/helpers';
import { DEFAULT_PAGINATION_CONFIG } from '../helpers';
import { IGroupDetails, IGroupMember } from '../type';

interface IGroupMembersProps {
	groupId: string;
	groupDetails: IGroupDetails;
	handleMemberRemoved: () => void;
}

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 1, queryString: val });
}, 400);

const GroupMembers: FC<IGroupMembersProps> = ({ groupId, groupDetails, handleMemberRemoved }) => {
	const { track } = useRudderEvents();

	const [members, setMembers] = useState<IGroupMember[]>([]);
	const [isFetching, setIsFetching] = useState(true);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [totalMembersCount, setTotalMembersCount] = useState(0);
	const [addMemberDrawerOpen, setAddMemberDrawerOpen] = useState(false);
	const [paginationConfig, setPaginationConfig] =
		useState<TPaginationConfig>(DEFAULT_PAGINATION_CONFIG);

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		setIsFetching(true);
		searchDebounce({ val, paginationConfig, setPaginationConfig });
		track('CollaboratorsSearched', { collaborators_search: val });
	};

	const clearStates = () => {
		setMembers([]);
		setTotalMembersCount(0);
		setSearchInputVal('');
	};

	useEffect(() => {
		const payload = {
			chat_id: groupId,
			page_no: paginationConfig.pageNo,
			limit: paginationConfig.limit,
			sort_by: paginationConfig.sortBy,
			sort_dir: paginationConfig.sortDir,
			...(paginationConfig.queryString && { query_string: paginationConfig.queryString }),
		};

		getLoopCollaboratorsAPI(payload)
			.then(({ code, data }) => {
				if (code === 200) {
					setMembers(data.collaborators);
					setTotalMembersCount(data.no_of_data);
				}
			})
			.catch(() => clearStates())
			.finally(() => setIsFetching(false));

		return () => {
			clearStates();
		};

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	return (
		<Card stretch className='rounded-4'>
			<CardHeader className='align-items-start'>
				<CardLabel>
					<CardTitle tag='h5' className='fw-semibold'>
						Members {totalMembersCount !== 0 && `(${totalMembersCount})`}
					</CardTitle>
				</CardLabel>
				{searchInputVal === '' && totalMembersCount === 0 ? (
					''
				) : (
					<CardActions>
						<div className='d-flex gap-3 text-nowrap'>
							<SearchInput
								id='searchInput'
								placeholder='Search by keyword'
								value={searchInputVal}
								onChange={handleSearch}
							/>
							<Button
								icon='Add'
								color='primary'
								isLight
								isDisable={!hasPermission('group_members', 'create')}
								onClick={() => {
									setAddMemberDrawerOpen(true);
									// track('AddCollaboratorsClicked', {});
								}}>
								Add Members
							</Button>
						</div>
					</CardActions>
				)}
			</CardHeader>

			<CardBody className='table-responsive pt-0' isScrollable>
				<AddGroupMemberDrawer
					groupId={groupId}
					isCanvasOpen={addMemberDrawerOpen}
					setIsCanvasOpen={setAddMemberDrawerOpen}
					resetPage={() => {
						setPaginationConfig(DEFAULT_PAGINATION_CONFIG);
					}}
					metadata={{
						groupName: groupDetails.group.group_name,
						groupCommunityName: groupDetails.community.name,
					}}
				/>

				{isFetching && (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				)}

				<NoResultsState
					isShown={!isFetching && searchInputVal !== '' && members?.length === 0}
				/>

				{!isFetching && totalMembersCount === 0 && searchInputVal === '' && (
					<EmptyState
						iconName='SupervisedUserCircle'
						title='No members found'
						subTitle='All available members will appear here.'
						action={{
							label: 'Add Members',
							props: {
								icon: 'Add',
								isLight: true,
								onClick: () => setAddMemberDrawerOpen(true),
								isDisable: !hasPermission('group_members', 'create'),
							},
						}}
					/>
				)}

				{!isFetching && members?.length > 0 && (
					<GroupMembersTable
						data={members}
						totalMembersCount={totalMembersCount}
						groupId={groupId}
						paginationConfig={paginationConfig}
						setPaginationConfig={setPaginationConfig}
						memberRemoved={(memberId: string) => {
							setMembers(members.filter((member) => member.member_id !== memberId));
							setTotalMembersCount((prev) => Math.max(prev - 1, 0));
							handleMemberRemoved();
						}}
					/>
				)}
			</CardBody>

			{totalMembersCount !== 0 && (
				<PaginationButtons
					data={totalMembersCount}
					label='items'
					setCurrentPage={(e: number) =>
						setPaginationConfig((prev) => ({ ...prev, pageNo: e }))
					}
					currentPage={paginationConfig.pageNo}
					perPage={paginationConfig.limit}
					setPerPage={(e: number) =>
						setPaginationConfig((prev) => ({ ...prev, limit: e, pageNo: 1 }))
					}
				/>
			)}
		</Card>
	);
};

export default GroupMembers;
