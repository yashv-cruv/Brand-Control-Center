import { FC, useEffect, useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import CommunityMemberTable from '@common/partial/Manage/Members/CommunityMemberTable';
import Button from '@components/bootstrap/Button';
import PaginationButtons from '@components/PaginationButtons';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import AddMembersOffCanvas from '@common/partial/Manage/Members/AddMembersOffCanvas';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import { getCommunityMembersAPI } from '@lib/api/community';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import SearchInput from '@components/forms/SearchInput';
import Spinner from '@components/bootstrap/Spinner';
import NoResultsState from '@common/partial/CommonNoResult';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';

interface ICommunityMembers {
	id: string;
}

const CommunityMembers: FC<ICommunityMembers> = ({ id }) => {
	const { track } = useRudderEvents();
	const isInitialLoad = useRef(true);

	const { community, communityMembers, setCommunityMembers } = useManageCommunitiesStore();

	const [totalMembersCount, setTotalMembersCount] = useState(0);
	const [isFetching, setIsFetching] = useState(true);
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [paginationConfig, setPaginationConfig] = useState<TPaginationConfig>({
		pageNo: 1,
		limit: 10,
		sortBy: null,
		sortDir: null,
		queryString: '',
	});

	const handleSearch = (val: string) => {
		setIsFetching(true);
		setSearchInputVal(val);
		track('MemberSearched', { members_search: val });
	};

	const clearStates = () => {
		setCommunityMembers([]);
		setTotalMembersCount(0);
		setSearchInputVal('');
	};

	useDebounce(
		() => {
			if (isInitialLoad.current) return;
			setPaginationConfig({
				pageNo: 1,
				limit: 10,
				queryString: searchInputVal,
			} as TPaginationConfig);
		},
		500,
		[searchInputVal],
	);

	useEffect(() => {
		const payload = {
			community_id: id,
			page_no: paginationConfig.pageNo,
			limit: paginationConfig.limit,
			sort_by: paginationConfig.sortBy,
			sort_dir: paginationConfig.sortDir,
			...(paginationConfig.queryString && { query_string: paginationConfig.queryString }),
		};
		getCommunityMembersAPI(payload)
			.then(({ code, data }) => {
				if (code === 200) {
					setCommunityMembers(data.members);
					setTotalMembersCount(data.no_of_data);
				}
			})
			.catch((error) => {
				clearStates();
				console.log('Failed to fetch community members::', error);
			})
			.finally(() => {
				setIsFetching(false);
				isInitialLoad.current = false;
			});

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig, id]);

	useEffect(() => {
		return () => {
			clearStates();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id]);

	return (
		<>
			<AddMembersOffCanvas
				isCanvasOpen={isAddMemberOpen}
				setIsCanvasOpen={setIsAddMemberOpen}
				communityId={community?.community_id}
				resetPage={() => {
					setPaginationConfig({
						pageNo: 1,
						limit: 10,
						sortBy: null,
						sortDir: null,
						queryString: '',
					});
				}}
			/>

			<Card stretch className='rounded-4'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h5' className='fw-semibold'>
							Members {totalMembersCount !== 0 && `(${totalMembersCount})`}
						</CardTitle>
					</CardLabel>

					<CardActions>
						<div className='d-flex gap-3'>
							<FormGroup>
								<SearchInput
									id='search-input'
									onChange={handleSearch}
									value={searchInputVal}
								/>
							</FormGroup>

							<Button
								color='primary'
								icon='Add'
								isLight
								isDisable={!hasPermission('community_members', 'create')}
								onClick={() => setIsAddMemberOpen(true)}>
								Add Members
							</Button>
						</div>
					</CardActions>
				</CardHeader>

				<CardBody isScrollable className='table-responsive overflow-x-hidden pt-0'>
					{isFetching && (
						<div className='h-100 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					)}

					{!isFetching && searchInputVal === '' && communityMembers.length === 0 && (
						<EmptyState
							iconName='Group'
							title='There are no members!'
							subTitle='All available members will appear here.'
						/>
					)}

					{/* No results found */}
					<NoResultsState
						isShown={
							!isFetching && searchInputVal !== '' && communityMembers.length === 0
						}
					/>

					{!isFetching && communityMembers.length > 0 && (
						<CommunityMemberTable
							data={communityMembers}
							paginationConfig={paginationConfig}
							setPaginationConfig={setPaginationConfig}
							updateMembersCount={() => {
								setTotalMembersCount((prev) => Math.max(prev - 1, 0));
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
		</>
	);
};

export default CommunityMembers;
