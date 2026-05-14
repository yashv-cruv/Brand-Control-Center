import React, { useMemo, useState } from 'react';
import {
	USER_REQ_HISTORY_COLUMNS,
	USER_REQ_HISTORY_FILTER_CONFIG,
} from '@common/partial/Moderators/data';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import UserRequestsHistoryTable from '@common/partial/Moderators/UserRequests/HistoryDataTable';
import Spinner from '@components/bootstrap/Spinner';
import {
	getCommunityMemberRequestsAPI,
	getGroupMemberRequestsAPI,
	ksCbRequestHistoryAPI,
} from '@lib/api/moderation';
import EmptyState from '@common/partial/CommonEmptyState';
import NoResultsState from '@common/partial/CommonNoResult';
import HeaderSection from './HeaderSection';
import { TUserPaginationConfig } from '../type';
import { formatDateRange } from '../functions';

type TState = 'initial-loading' | 'loading' | 'success' | 'empty' | 'no-results';

const History = () => {
	const [state, setState] = useState<TState>('initial-loading');
	const [paginationConfig, setPaginationConfig] = useState<TUserPaginationConfig>({
		queryString: null,
		limit: 10,
		pageNo: 1,
		requestType: 1,
	});
	const [listOfHistories, setListOfHistories] = useState<any[]>([]);
	const [noOfHistories, setNoOfHistories] = useState(0);

	const isFilterApplied = (config: Record<string, unknown>) => {
		const allowedKeys = ['page_no', 'limit', 'is_history'];
		const objectKeys = Object.keys(config);
		const otherKeys = objectKeys.filter((key) => !allowedKeys.includes(key));
		return otherKeys?.length > 0;
	};

	const getUserReqQueuedList = (config: TUserPaginationConfig) => {
		const { filters } = config;
		const transformedFilters: Record<string, any> = {};

		if (filters) {
			if (filters.action) {
				const actionMap: Record<string, number> = { approved: 2, rejected: 3 };
				transformedFilters.status = filters.action.map((item) => actionMap[item] || item);
			}
			if (filters.type) {
				transformedFilters.type = filters.type.map(Number);
			}
		}

		const payload: Record<string, any> = {
			page_no: config.pageNo,
			limit: config.limit,
			...(config.filters && { ...transformedFilters }),
			...(config.queryString && { query_string: config.queryString }),
			...(config.startDate && {
				...formatDateRange({ startDate: config.startDate, endDate: config.endDate }),
			}),
		};

		const apiMap = {
			1: ksCbRequestHistoryAPI,
			2: getCommunityMemberRequestsAPI,
			3: getGroupMemberRequestsAPI,
		};

		const resetToEmpty = () => {
			setState('empty');
			setListOfHistories([]);
			setNoOfHistories(0);
		};

		const handleResponse = (res: any) => {
			if (res.code === 200) {
				const { result = [], count = 0 } = res.data;
				setListOfHistories([]);
				setListOfHistories([...result]);
				setNoOfHistories(count);

				let updateState: TState;
				if (count === 0 && isFilterApplied(payload)) {
					updateState = 'no-results';
				} else if (count === 0 && !isFilterApplied(payload)) {
					updateState = 'empty';
				} else {
					updateState = 'success';
				}
				setState(updateState);
			} else {
				resetToEmpty();
			}
		};

		const selectedApi = apiMap[config.requestType as keyof typeof apiMap];

		if (config.requestType !== 1) {
			payload.is_history = true;
		}

		if (selectedApi) {
			selectedApi(payload).then(handleResponse).catch(resetToEmpty);
		}
	};

	useMemo(() => {
		getUserReqQueuedList(paginationConfig);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	if (state === 'initial-loading') {
		return (
			<CardBody>
				<div className='d-flex align-items-center justify-content-center h-100'>
					<Spinner color='primary' />
				</div>
			</CardBody>
		);
	}

	return (
		<>
			<CardHeader className='justify-content-between'>
				<HeaderSection
					paginationConfig={paginationConfig}
					setPaginationConfig={setPaginationConfig}
					filterConfig={USER_REQ_HISTORY_FILTER_CONFIG}
					isDisabled={state === 'empty'}
					onFilterChange={() => {
						setNoOfHistories(0);
						setState('loading');
					}}
				/>
			</CardHeader>
			<CardBody isScrollable className='py-0'>
				{(() => {
					if (state === 'loading') {
						return (
							<div className='d-flex align-items-center justify-content-center h-100'>
								<Spinner color='primary' />
							</div>
						);
					}
					if (state === 'empty') {
						return (
							<EmptyState
								iconName='Group'
								title='There are no user requests history!'
								subTitle='All available user requests history appear here.'
							/>
						);
					}
					if (state === 'no-results') {
						return <NoResultsState />;
					}
					return (
						<UserRequestsHistoryTable
							columns={USER_REQ_HISTORY_COLUMNS}
							data={listOfHistories}
						/>
					);
				})()}
			</CardBody>

			{noOfHistories !== 0 && (
				<PaginationButtons
					data={noOfHistories}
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
