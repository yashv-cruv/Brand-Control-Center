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
import Spinner from '@components/bootstrap/Spinner';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getLoopSubscribersAPI } from '@lib/api/manage';
import NoResultsState from '@common/partial/CommonNoResult';
import EmptyState from '@common/partial/CommonEmptyState';
import GroupSubscribersTable from '../GroupSubscribersTable';
import { debounce } from '../../../../../helpers/helpers';
import { DEFAULT_PAGINATION_CONFIG } from '../helpers';

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 1, queryString: val });
}, 400);

const GroupSubscribers: FC<{ groupId: string }> = ({ groupId }) => {
	const { track } = useRudderEvents();

	const [isFetching, setIsFetching] = useState(true);
	const [subscribers, setSubscribers] = useState([]);
	const [totalSubscribersCount, setTotalSubscribersCount] = useState(0);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [paginationConfig, setPaginationConfig] =
		useState<TPaginationConfig>(DEFAULT_PAGINATION_CONFIG);

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		searchDebounce({ val, paginationConfig, setPaginationConfig });
		track('SubscribersSearched', { subscribers_search: val });
	};

	const clearStates = () => {
		setSubscribers([]);
		setTotalSubscribersCount(0);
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
		getLoopSubscribersAPI(payload)
			.then(({ code, data }) => {
				if (code === 200) {
					setSubscribers(data.subscribers);
					setTotalSubscribersCount(data.no_of_data);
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
						Subscribers {totalSubscribersCount > 0 && `(${totalSubscribersCount})`}{' '}
					</CardTitle>
				</CardLabel>

				{searchInputVal === '' && totalSubscribersCount === 0 ? (
					''
				) : (
					<CardActions>
						<SearchInput
							id='searchInput'
							placeholder='Search by keyword'
							value={searchInputVal}
							onChange={handleSearch}
						/>
					</CardActions>
				)}
			</CardHeader>

			<CardBody className='table-responsive pt-0' isScrollable>
				{isFetching && (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				)}

				{/* No results found */}
				<NoResultsState isShown={subscribers?.length === 0 && searchInputVal !== ''} />

				{!isFetching && totalSubscribersCount === 0 && searchInputVal === '' && (
					<EmptyState
						iconName='PeopleOutline'
						title='No subscribers'
						subTitle='All available subscribers will appear here.'
					/>
				)}

				{!isFetching && subscribers?.length > 0 && (
					<GroupSubscribersTable
						data={subscribers}
						paginationConfig={paginationConfig}
						setPaginationConfig={setPaginationConfig}
					/>
				)}
			</CardBody>

			{totalSubscribersCount !== 0 && (
				<PaginationButtons
					data={totalSubscribersCount}
					label='subscribers'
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

export default GroupSubscribers;
