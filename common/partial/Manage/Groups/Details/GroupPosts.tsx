import { FC, useEffect, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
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
import { getLoopPostsAPI } from '@lib/api/manage';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Button from '@components/bootstrap/Button';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { hasPermission } from '@common/function/permissionUtils';
import NoResultsState from '@common/partial/CommonNoResult';
import EmptyState from '@common/partial/CommonEmptyState';
import { debounce } from '../../../../../helpers/helpers';
import { dashboardPagesMenu } from '../../../../../menu';
import { IGroupDetails, IGroupPost } from '../type';
import { DEFAULT_PAGINATION_CONFIG } from '../helpers';
import GroupPostsTable from '../GroupPostsTable';

interface IGroupPostsProps {
	groupDetails: IGroupDetails;
	decreasePostsCount: () => void;
}

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 1, queryString: val });
}, 400);

const GroupPosts: FC<IGroupPostsProps> = ({ groupDetails, decreasePostsCount }) => {
	const { track } = useRudderEvents();
	const router = useBrandRouter();

	const [isFetching, setIsFetching] = useState(true);
	const [posts, setPosts] = useState<IGroupPost[]>([]);
	const [totalPostsCount, setTotalPostsCount] = useState(0);
	const [pinnedPosts, setPinnedPosts] = useState<IGroupPost[]>([]);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [paginationConfig, setPaginationConfig] =
		useState<TPaginationConfig>(DEFAULT_PAGINATION_CONFIG);

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		searchDebounce({ val, paginationConfig, setPaginationConfig });
		track('PostSearched', { post_search: val });
	};

	const clearStates = () => {
		setSearchInputVal('');
		setPosts([]);
		setPinnedPosts([]);
		setTotalPostsCount(0);
	};

	useEffect(() => {
		const payload = {
			chat_id: groupDetails?.chat_id,
			page_no: paginationConfig.pageNo,
			limit: paginationConfig.limit,
			sort_by: paginationConfig.sortBy,
			sort_dir: paginationConfig.sortDir,
			...(paginationConfig.queryString && { query_string: paginationConfig.queryString }),
		};
		getLoopPostsAPI(payload)
			.then(({ code, data }) => {
				if (code === 200) {
					setPosts(data.posts);
					setTotalPostsCount(data.no_of_data);
					// Filter pinned posts from page 1
					if (payload.page_no === 1 && !payload.query_string) {
						setPinnedPosts(
							data?.posts?.filter((post: IGroupPost) => post.is_pinned) || [],
						);
					}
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
						Posts {totalPostsCount !== 0 && `(${totalPostsCount})`}
					</CardTitle>
				</CardLabel>
				{searchInputVal === '' && totalPostsCount === 0 ? (
					''
				) : (
					<CardActions className='d-flex'>
						<SearchInput
							id='post-search-input'
							placeholder='Search by keyword'
							value={searchInputVal}
							onChange={handleSearch}
						/>
						<Button
							className='w-50'
							icon='Add'
							color='primary'
							isLight
							isDisable={!hasPermission('posts', 'create')}
							onClick={() => {
								// window.open(
								// 	`/${subMenus.uploads}?community=${groupDetails?.community?.handle}`,
								// 	'_blank',
								// );

								router.push(dashboardPagesMenu.curate.subMenu.importVideo.path);
							}}>
							New Post
						</Button>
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
				<NoResultsState isShown={posts?.length === 0 && searchInputVal !== ''} />

				{!isFetching && totalPostsCount === 0 && searchInputVal === '' && (
					<EmptyState
						iconName='Vibration'
						title='No posts'
						subTitle='All available posts will appear here.'
					/>
				)}

				{!isFetching && posts?.length > 0 && (
					<GroupPostsTable
						data={posts}
						setPosts={setPosts}
						groupId={groupDetails.chat_id}
						pinnedPosts={pinnedPosts}
						setPinnedPosts={setPinnedPosts}
						paginationConfig={paginationConfig}
						setPaginationConfig={setPaginationConfig}
						decreasePostsCount={decreasePostsCount}
					/>
				)}
			</CardBody>

			{totalPostsCount !== 0 && (
				<PaginationButtons
					data={totalPostsCount}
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

export default GroupPosts;
