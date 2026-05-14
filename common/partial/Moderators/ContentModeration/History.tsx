import React, { useEffect, useRef, useState } from 'react';
import { debounce } from 'lodash';
import {
	FILTER_TABS_HISTORY_MODERATION,
	HISTORY_COLUMNS_MODERATION,
} from '@common/partial/Moderators/data';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import { reportedContentsHistoryAPI } from '@lib/api/moderation';
import Spinner from '@components/bootstrap/Spinner';
import NoResultsState from '@common/partial/CommonNoResult';
import EmptyState from '@common/partial/CommonEmptyState';
import HistoryDataTable from './HistoryDataTable';
import { filterByType, formatDateRange } from '../functions';
import HeaderSection from '../HeaderSection';
import { PaginationConfigM, TDateRangeM } from '../type';

const History: React.FC = () => {
	const [searchInputVal, setSearchInputVal] = useState('');
	const [loadState, setLoadState] = useState<'initialLoading' | 'empty' | ''>('initialLoading');
	const [isLoading, setIsLoading] = useState(true);
	const [historyData, setHistoryData] = useState<{ result: []; count: 0 }>({
		result: [],
		count: 0,
	});
	const [selectedDateRange, setSelectedDateRange] = useState<TDateRangeM>({
		startDate: null,
		endDate: null,
		key: 'selection',
	});
	const [paginationConfig, setPaginationConfig] = useState<PaginationConfigM>({
		limit: 10,
		pageNo: 1,
	});

	const hasOnlyAllowedKeys = (keys: string[]) => {
		const allowedKeys = ['page_no', 'limit'];
		return keys.every((key) => allowedKeys.includes(key));
	};

	useEffect(() => {
		const contentTypeMapping: any = {
			post: 2,
			comment: 3,
			user: 4,
			group: 5,
			community: 6,
		};

		// @ts-ignore
		const filteredActionBy = filterByType(paginationConfig, 'action');
		// @ts-ignore
		const filteredType = filterByType(paginationConfig, 'type');

		const payload = {
			page_no: paginationConfig?.pageNo,
			limit: paginationConfig?.limit,
			...(paginationConfig.to_date && {
				...formatDateRange({
					startDate: paginationConfig.to_date,
					endDate: paginationConfig.from_date,
				}),
			}),
			...(paginationConfig?.queryString?.length && { term: paginationConfig?.queryString }),
			...(paginationConfig?.sort_dir && { sort_by_reports: paginationConfig?.sort_dir }),
			...(filteredActionBy?.length && {
				action: filteredActionBy,
			}),
			...(filteredType?.length && {
				content_type: filteredType.map(
					(type: any) => contentTypeMapping[type.toLowerCase()] || null,
				),
			}),
		};
		setIsLoading(true);
		reportedContentsHistoryAPI(payload)
			.then(({ code, data }) => {
				if (hasOnlyAllowedKeys(Object.keys(payload)) && data.count === 0) {
					setLoadState('empty');
				} else {
					setLoadState('');
				}

				if (code === 200) {
					setHistoryData(data);
				}
			})
			.catch(() => {
				setHistoryData({ count: 0, result: [] });
				setLoadState('empty');
			})
			.finally(() => setIsLoading(false));
	}, [paginationConfig]);

	useEffect(() => {
		setLoadState('initialLoading');
		setSearchInputVal('');

		return () => {
			setHistoryData({ result: [], count: 0 });
			setLoadState('initialLoading');
		};
	}, []);

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setPaginationConfig((prevConfig) => ({
				...prevConfig,
				queryString: value,
				pageNo: 1,
			}));
		}, 400),
	).current;

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		debouncedUpdatePagination(val);
		setIsLoading(true);
	};

	if (loadState !== '') {
		return (
			<CardBody>
				{loadState === 'initialLoading' && (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				)}
				{loadState === 'empty' && (
					<EmptyState
						iconName='Vibration'
						title='All good!'
						subTitle='Nothing is reported yet.'
					/>
				)}
			</CardBody>
		);
	}

	return (
		<>
			<CardHeader className='justify-content-end'>
				<HeaderSection
					searchInputVal={searchInputVal}
					onChangeSearch={handleSearch}
					selectedDateRange={selectedDateRange}
					setSelectedDateRange={setSelectedDateRange}
					paginationConfig={paginationConfig}
					setPaginationConfig={setPaginationConfig}
					filterTabs={FILTER_TABS_HISTORY_MODERATION}
					onClearDate={() => {
						setPaginationConfig((prevConfig) => ({
							...prevConfig,
							from_date: undefined,
							to_date: undefined,
						}));
					}}
				/>
			</CardHeader>
			<CardBody isScrollable className='table-responsive pt-0'>
				<NoResultsState
					isShown={historyData.count === 0 && searchInputVal !== '' && !isLoading}
				/>

				{!isLoading && historyData.count > 0 && (
					<HistoryDataTable
						data={historyData.result}
						noOfRecords={historyData.count}
						columns={HISTORY_COLUMNS_MODERATION}
					/>
				)}
			</CardBody>
			{historyData.count > 0 && (
				<PaginationButtons
					data={historyData?.count}
					label='items'
					setCurrentPage={(page: number) =>
						setPaginationConfig((prev) => ({ ...prev, pageNo: page }))
					}
					currentPage={paginationConfig.pageNo}
					perPage={paginationConfig.limit}
					setPerPage={(limit: number) =>
						setPaginationConfig((prev) => ({ ...prev, limit, pageNo: 1 }))
					}
				/>
			)}
		</>
	);
};

export default History;
