import React, { useEffect, useState } from 'react';
import { USER_REQ_QUEUED_COLUMNS } from '@common/partial/Moderators/data';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import UserRequestsQueuedTable from '@common/partial/Moderators/UserRequests/QueueDataTable';
import {
	communityMemberReqActionAPI,
	getCommunityMemberRequestsAPI,
	getGroupMemberRequestsAPI,
	groupMemberReqActionAPI,
	ksCbPendingRequestsAPI,
	ksCbRequestActionAPI,
} from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';
import NoResultsState from '@common/partial/CommonNoResult';
import HeaderSection from './HeaderSection';
import { TUserPaginationConfig, TUserReqQueued } from '../type';
import { formatDateRange } from '../functions';

type TState = 'initial-loading' | 'loading' | 'success' | 'empty' | 'no-results';

const Queued = () => {
	const [state, setState] = useState<TState>('initial-loading');
	const [paginationConfig, setPaginationConfig] = useState<TUserPaginationConfig>({
		queryString: null,
		limit: 10,
		pageNo: 1,
		requestType: 1,
		sort_by: null,
		sort_dir: null,
	});
	const [listOfQueued, setListOfQueued] = useState<TUserReqQueued[]>([]);
	const [selectedQueued, setSelectedQueued] = useState([]);
	const [noOfQueued, setNoOfQueued] = useState(0);
	const [isBulkProcessing, setIsBulkProcessing] = useState<'approve' | 'reject' | null>(null);

	const isFilterApplied = (config: Record<string, unknown>) => {
		const allowedKeys = ['page_no', 'limit'];
		const objectKeys = Object.keys(config);
		const otherKeys = objectKeys.filter((key) => !allowedKeys.includes(key));
		return otherKeys.length > 0;
	};

	const getUserReqQueuedList = (config: TUserPaginationConfig) => {
		const payload = {
			page_no: config.pageNo,
			limit: config.limit,
			...(config.filters && { ...config.filters }),
			...(config.queryString && { query_string: config.queryString }),
			...(config.sort_by && { sort_by: config.sort_by }),
			...(config.sort_dir && { sort_dir: config.sort_dir }),
			...(config.startDate && {
				...formatDateRange({ startDate: config.startDate, endDate: config.endDate }),
			}),
		};

		const apiMap = {
			1: ksCbPendingRequestsAPI,
			2: getCommunityMemberRequestsAPI,
			3: getGroupMemberRequestsAPI,
		};

		const resetToEmpty = () => {
			setState('empty');
			setListOfQueued([]);
			setNoOfQueued(0);
		};

		const handleResponse = (res: any) => {
			if (res.code === 200) {
				const { result = [], count = 0 } = res.data;
				setListOfQueued([]);
				setListOfQueued([...result]);
				setNoOfQueued(count);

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

		if (selectedApi) {
			selectedApi(payload).then(handleResponse).catch(resetToEmpty);
		}
	};

	const notifyRequestStatus = (isBulk: boolean, status: 'approved' | 'rejected') => {
		const notificationTitle = status === 'approved' ? 'Approved!' : 'Deleted!';
		const actionStatus = status === 'approved' ? 'approved' : 'deleted';
		const notificationMessage = isBulk
			? `Selected requests have been ${actionStatus}.`
			: `Request has been ${actionStatus}.`;

		showNotification(notificationTitle, notificationMessage);
	};

	const processUserRequestAction = async (selectedList: any[], isApproved: boolean = false) => {
		const payload: Record<string, unknown> = {};
		const actionType = isApproved ? 'approve' : 'reject';
		const reqType = paginationConfig.requestType;

		switch (reqType) {
			case 1:
				payload.user_ids = selectedList.map((item) => item?.user_details?.uuid);
				payload.is_approved = isApproved;
				break;

			case 2:
				payload.requests = selectedList.map((item) => ({
					nickname: item?.user_details?.nickname,
					community_uuid: item?.community?.uuid,
				}));
				payload.action_type = actionType;
				break;

			case 3:
				payload.requests = selectedList.map((item) => ({
					nickname: item?.user_details?.nickname,
					loop_uuid: item?.group?.uuid,
				}));
				payload.action_type = actionType;
				break;

			default:
				break;
		}

		// Bulk process condition
		const isBulkProcess =
			(Array.isArray(payload?.user_ids) && payload.user_ids.length > 1) ||
			(Array.isArray(payload?.requests) && payload.requests.length > 1);

		if (isBulkProcess) {
			setIsBulkProcessing(actionType);
		}

		try {
			const apiMap: any = {
				1: ksCbRequestActionAPI,
				2: communityMemberReqActionAPI,
				3: groupMemberReqActionAPI,
			};

			// Check if reqType is valid and call the corresponding API
			const apiCall = apiMap[reqType];
			if (!apiCall) {
				throw new Error('Invalid request type');
			}

			const rejectRes: any = await apiCall(payload);
			if (rejectRes.data.code === 200) {
				setPaginationConfig((prev) => ({ ...prev }));
				setSelectedQueued([]); // Reset selection after successful API call
				notifyRequestStatus(isBulkProcess, isApproved ? 'approved' : 'rejected');
				return 'success';
			}
			return 'failed';
		} catch (error: any) {
			showNotification('Error', 'Oops, something went wrong!');
			return 'failed';
		} finally {
			setIsBulkProcessing(null);
		}
	};

	const bulkApproveReject = (
		<div className='d-flex align-items-center justify-content-end gap-3 w-100'>
			<Button
				isLink
				color='primary'
				rounded={1}
				isDisable={!hasPermission('user_requests', 'delete') || isBulkProcessing !== null}
				onClick={() => processUserRequestAction(selectedQueued, false)}>
				{isBulkProcessing === 'reject' && <Spinner inButton isSmall />}
				Reject
			</Button>
			<Button
				color='primary'
				rounded={1}
				isDisable={
					!hasPermission('user_requests', ['create', 'edit'], true) ||
					isBulkProcessing !== null
				}
				onClick={() => processUserRequestAction(selectedQueued, true)}>
				{isBulkProcessing === 'approve' && <Spinner inButton isSmall />}
				Approve
			</Button>
		</div>
	);

	useEffect(() => {
		getUserReqQueuedList(paginationConfig);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	useEffect(() => {
		setState('initial-loading');

		return () => {
			setListOfQueued([]);
			setSelectedQueued([]);
			setNoOfQueued(0);
			setIsBulkProcessing(null);
		};
	}, []);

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
					approveRejectComponent={
						selectedQueued?.length > 0 ? bulkApproveReject : undefined
					}
					setPaginationConfig={setPaginationConfig}
					isDisabled={state === 'empty'}
					onFilterChange={() => {
						setNoOfQueued(0);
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
								title='There are no user requests!'
								subTitle='All available user requests appear here.'
							/>
						);
					}
					if (state === 'no-results') {
						return <NoResultsState />;
					}
					return (
						<UserRequestsQueuedTable
							data={listOfQueued}
							columns={
								paginationConfig.requestType === 1
									? USER_REQ_QUEUED_COLUMNS.creator
									: USER_REQ_QUEUED_COLUMNS.other
							}
							processUserRequestAction={processUserRequestAction}
							noOfData={noOfQueued}
							selectedRows={selectedQueued}
							onRowSelect={setSelectedQueued}
							setPaginationConfig={setPaginationConfig}
							requestType={paginationConfig.requestType}
						/>
					);
				})()}
			</CardBody>

			{noOfQueued !== 0 && (
				<PaginationButtons
					data={noOfQueued}
					label='items'
					setCurrentPage={(page: number) => {
						if (page !== paginationConfig.pageNo) {
							setPaginationConfig((prev) => ({ ...prev, pageNo: page }));
						}
					}}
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

export default Queued;
