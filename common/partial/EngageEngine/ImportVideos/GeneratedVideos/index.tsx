import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { generatePath } from '@hooks/useBrandRouter';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import CreateAvatar from '@assets/img/create_avatar.png';
import { getClipitsListAPI } from '@lib/api/clipit';
import Spinner from '@components/bootstrap/Spinner';
import { eeGetCommunitySearchAPI } from '@common/partial/OnboardSteps/BuildCommunities/api';
import { TClipIt } from '@type/common/generated-videos-type';
import Alert from '@components/bootstrap/Alert';
import { getQueryParam, removeAllQueryParams } from '@common/function/handleQueryParam';
import NoResultsState from '@common/partial/CommonNoResult';
import { logErrorToSentry } from '@common/function/logToSentry';
import ClipitCard from './ClipitCard';
import { useGeneratedVideoStore } from './store';
import { debounce } from '../../../../../helpers/helpers';
import { dashboardPagesMenu } from '../../../../../menu';

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 0, queryString: val });
}, 400);

const GeneratedVideos = () => {
	const {
		clipitList,
		setCliptList,
		clipitsCount,
		setClipitsCount,
		setCommunityListForSearch,
		clearStore,
	} = useGeneratedVideoStore((state) => ({
		clipitList: state.clipitList,
		setCliptList: state.setClipitList,
		clipitsCount: state.noOfClipits,
		setClipitsCount: state.setNoOfClipits,
		setCommunityListForSearch: state.setCommunityListForSearch,
		clearStore: state.reset,
	}));

	const [currentInprocessTask, setCurrentInprocessTask] = useState<{
		name: string;
		source: TClipIt['source'];
	} | null>(null);
	const [expandedItem, setExpandedItem] = useState<string | null>(null);
	const [paginationConfig, setPaginationConfig] = useState({
		pageNo: 0,
		queryString: '',
		limit: 10,
	});
	const [searchInputVal, setSearchInputVal] = useState(getQueryParam({ key: 'name' }) ?? '');
	const [hasMore, setHasMore] = useState(true);
	const [isLoading, setIsLoading] = useState(true);
	const observer = useRef<IntersectionObserver | null>(null);

	const lastClipItElementRef = useCallback(
		(node: HTMLLIElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					setPaginationConfig((prevState) => ({
						...prevState,
						pageNo: prevState.pageNo + 1,
					}));
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore],
	);

	const getGenerateVideoList = (pageNo: number, limit: number, keyword: string) => {
		setIsLoading(true);
		getClipitsListAPI(pageNo, limit, keyword, getQueryParam({ key: 'id' }))
			.then((data) => {
				if (data.code === 200) {
					setCurrentInprocessTask(data?.data?.in_process_task_details ?? null);
					setCliptList([...clipitList, ...data.data.logs]);
					setClipitsCount(data.data.total_logs);
					setHasMore(paginationConfig.limit <= data.data.logs.length);
				}
			})
			.catch(() => {
				setClipitsCount(0);
				setCliptList([]);
			})
			.finally(() => {
				setIsLoading(false);
				removeAllQueryParams();
			});
	};

	const getCommunityListForSearch = () => {
		eeGetCommunitySearchAPI()
			.then((res) => {
				if (res.code === 200) {
					setCommunityListForSearch(res.data);
				} else {
					logErrorToSentry(`Unexpected response code: ${res.code}`, res?.data);
				}
			})
			.catch(() => setCommunityListForSearch([]));
	};

	const getSourceTitle = (source: TClipIt['source']) => {
		switch (source) {
			case 'gdrive':
				return 'Drive';
			case 'dropbox':
				return 'Dropbox';
			case 's3':
				return 'S3';
			case 'url':
				return 'URL';
			default:
				return 'File';
		}
	};

	useEffect(() => {
		getGenerateVideoList(
			paginationConfig.pageNo,
			paginationConfig.limit,
			paginationConfig.queryString,
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	useEffect(() => {
		getCommunityListForSearch();

		return () => {
			clearStore();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<Card stretch className='rounded-4'>
			<CardHeader className='z-1 rounded-4'>
				<CardLabel>
					<CardTitle>
						Generated videos {clipitsCount > 0 && `(${clipitsCount})`}
					</CardTitle>
				</CardLabel>
				{(clipitsCount !== 0 || searchInputVal || isLoading) && (
					<CardActions>
						<InputGroup>
							<InputGroupText className='px-2'>
								<Icon icon='Search' className='text-gray-500' size='lg' />
							</InputGroupText>
							<Input
								id='searchInput'
								placeholder='Search by keyword'
								aria-label='Search'
								aria-describedby='addon1'
								value={searchInputVal}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									setSearchInputVal(e.target.value);
									setIsLoading(true);
									searchDebounce({
										val: e.target.value,
										paginationConfig,
										setPaginationConfig,
									});
									setCliptList([]);
								}}
							/>
						</InputGroup>
					</CardActions>
				)}
			</CardHeader>
			<CardBody className='mt-0' isScrollable>
				<div className='row'>
					{currentInprocessTask && (
						<div className='col-12'>
							<Alert color='warning' className='text-black' isLight borderWidth={0}>
								<div className='row w-100'>
									<div className='col-auto d-flex align-items-start'>
										<Icon icon='AutoFixHigh' size='3x' color='warning' />
									</div>
									<div className='col'>
										<p className='fw-semibold fs-6'>
											Clips being processing...
										</p>
										<p className='m-0 small'>
											{getSourceTitle(currentInprocessTask.source)} :{' '}
											{currentInprocessTask.name}, We will notify you when
											everything is ready.{' '}
											<Link
												href={generatePath(
													dashboardPagesMenu.curate.subMenu.dlClipIt.path,
												)}
												className='text-decoration-none text-primary'>
												View here
											</Link>
										</p>
									</div>
								</div>
							</Alert>
						</div>
					)}

					<ul className='col-12'>
						{clipitList.map((clip: TClipIt, index: number) => {
							return (
								<li
									key={clip.task_id}
									ref={
										clipitList.length === index + 1
											? lastClipItElementRef
											: undefined
									}
									className={classNames(
										'd-flex flex-column border border-radius-12 p-2 mb-2',
										{
											'border-info': clip.task_id === expandedItem,
											'bg-danger-subtle border-danger-subtle':
												clip.status === 'failed',
										},
									)}>
									<ClipitCard
										id={clip.task_id}
										thumbnail={clip.thumbnail}
										source={clip.source}
										status={clip.status}
										title={clip.name}
										sourceURL={clip.url}
										createdAt={dayjs(clip.created_at).format(
											'MMM DD, YYYY, hh:mm A',
										)}
										clipsCount={clip.total_count}
										isViewed={clip.is_viewed}
										expandedItem={expandedItem}
										onExpandToggle={setExpandedItem}
									/>
								</li>
							);
						})}
					</ul>

					{isLoading && (
						<div className='col-12 text-center'>
							<Spinner color='primary' />
						</div>
					)}

					<NoResultsState
						isShown={!isLoading && clipitList?.length === 0 && searchInputVal !== ''}
					/>

					{!isLoading && clipitList?.length === 0 && !searchInputVal && (
						<div className='col-12 text-center'>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={CreateAvatar}
								style={{
									height: '135px',
								}}
								alt='CreateAvatar'
								className='mb-4'
							/>
							<h5 className='text-gray-900 fw-semibold mb-2'>
								Create your first video
							</h5>
							<p className='fw-normal text-gray-900'>
								Use our services to create and import <br />
								your videos to your community.
							</p>
						</div>
					)}
				</div>
			</CardBody>
		</Card>
	);
};

export default GeneratedVideos;
