import React, { useEffect, useRef, useState } from 'react';
import { debounce } from 'lodash';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';
import {
	FILTER_TABS_QUEUED_MODERATION,
	QUEUED_COLUMNS_MODERATION,
} from '@common/partial/Moderators/data';
import QueuedDataTable from '@common/partial/Moderators/ContentModeration/QueuedDataTable';
import NoResultsState from '@common/partial/CommonNoResult';
import Icon from '@components/icon/Icon';
import { reportedContentsActionAPI, reportedContentsAPI } from '@lib/api/moderation';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';
import { filterByType, formatDateRange } from '../functions';
import PostDeleteModal from '../PostDeleteModal';
import HeaderSection from '../HeaderSection';
import { PaginationConfigM, TDateRangeM } from '../type';

const Queued: React.FC = () => {
	const [searchInputVal, setSearchInputVal] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [selectedRow, setSelectedRow] = useState([]);
	const [selectedIds, selSelectedIds] = useState<string[]>([]);
	const [selectedType, setSelectedType] = useState<'post' | 'comment' | 'generic'>('generic');
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
	const [isApprove, setIsApprove] = useState(false);
	const [loadState, setLoadState] = useState<'initialLoading' | 'empty' | ''>('initialLoading');
	const [queuedData, setQueuedData] = useState<{ result: []; count: number }>({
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
		const filteredFlaggedBy = filterByType(paginationConfig, 'flagged_by');
		// @ts-ignore
		const filteredGuideline = filterByType(paginationConfig, 'guideline');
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
			...(filteredType?.length && {
				content_type: filteredType.map(
					(type: any) => contentTypeMapping[type.toLowerCase()] || null,
				),
			}),
			...(filteredFlaggedBy?.length && {
				flagged_by: filteredFlaggedBy,
			}),
			...(filteredGuideline?.length && {
				guideline: filteredGuideline,
			}),
		};

		reportedContentsAPI(payload)
			.then(({ code, data }) => {
				if (hasOnlyAllowedKeys(Object.keys(payload)) && data.count === 0) {
					setLoadState('empty');
				} else {
					setLoadState('');
				}
				if (code === 200) {
					setQueuedData(data);
				}
			})
			.catch(() => {
				setQueuedData({ count: 0, result: [] });
				setLoadState('empty');
			})
			.finally(() => setIsLoading(false));
	}, [paginationConfig]);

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

	const handleApprovePost = (approveIds: string[], type: 'post' | 'comment' | 'generic') => {
		const payload = {
			ids: approveIds,
			action: 'approve',
		};
		if (approveIds.length !== 1) setIsApprove(true);
		reportedContentsActionAPI(payload)
			.then(() => {
				const isMultiple = payload?.ids?.length > 1;

				const titles = {
					post: isMultiple ? 'Posts approved' : 'Post approved',
					comment: isMultiple ? 'Comments approved' : 'Comment approved',
					generic: 'Approved!',
				};

				const messages = {
					post: isMultiple
						? 'Selected posts have been approved and all reports of the posts have been resolved.'
						: 'Post has been approved and all reports of the post have been resolved.',
					comment: isMultiple
						? 'Selected comments have been approved and all reports of the posts have been resolved.'
						: 'Comment has been approved and all reports of the post have been resolved.',
					generic: isMultiple
						? 'Selected items have been approved.'
						: 'Selected item has been approved.',
				};

				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
						{titles[type] || titles.generic}
					</>,
					messages[type] || messages.generic,
				);
				setPaginationConfig({
					...paginationConfig,
					pageNo: paginationConfig.pageNo,
				});
				setSelectedRow([]);
				selSelectedIds([]);
			})
			.catch((error) => {
				console.log('ERROR IN APPROVE POST::', error);
			})
			.finally(() => {
				setIsApprove(false);
			});
	};

	useEffect(() => {
		setSearchInputVal('');
		setLoadState('initialLoading');

		return () => {
			setQueuedData({ count: 0, result: [] });
			setSelectedRow([]);
			selSelectedIds([]);
			setLoadState('initialLoading');
		};
	}, []);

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
			<PostDeleteModal
				isOpen={isDeleteModalOpen}
				setIsOpen={setIsDeleteModalOpen}
				onSuccess={() => {
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo,
					});
					setIsDeleteModalOpen(false);
					setSelectedRow([]);
					selSelectedIds([]);
				}}
				postId={selectedIds}
				type={selectedType}
			/>

			<CardHeader className='justify-content-between align-items-center'>
				{selectedRow.length === 0 ? (
					<HeaderSection
						isLoading={isLoading}
						leftHeader
						searchInputVal={searchInputVal}
						onChangeSearch={handleSearch}
						selectedDateRange={selectedDateRange}
						setSelectedDateRange={setSelectedDateRange}
						paginationConfig={paginationConfig}
						setPaginationConfig={setPaginationConfig}
						filterTabs={FILTER_TABS_QUEUED_MODERATION}
						onClearDate={() => {
							setPaginationConfig((prevConfig) => ({
								...prevConfig,
								from_date: undefined,
								to_date: undefined,
							}));
						}}
					/>
				) : (
					<>
						<div>&nbsp;</div>
						<div className='d-flex gap-3'>
							<Button
								isDisable={
									!hasPermission('content', ['create', 'edit'], true) || isApprove
								}
								onClick={() => {
									handleApprovePost(selectedRow.flat(), 'generic');
									setSelectedType('generic');
								}}
								color='primary'
								isLight
								className='padding-top-5 padding-bottom-5 padding-left-8 padding-right-8'>
								{isApprove && <Spinner isSmall className='me-2' />}
								Approve
							</Button>
							<Button
								isDisable={!hasPermission('content', 'delete')}
								onClick={() => {
									selSelectedIds(selectedRow.flat());
									setSelectedType('generic');
									setIsDeleteModalOpen(true);
								}}
								color='primary'
								className='padding-top-5 padding-bottom-5 padding-left-8 padding-right-8'>
								Delete
							</Button>
						</div>
					</>
				)}
			</CardHeader>

			<CardBody isScrollable className='table-responsive pt-0'>
				<NoResultsState isShown={queuedData.count === 0 && !isLoading} />

				{queuedData.count > 0 && (
					<QueuedDataTable
						data={queuedData}
						columns={QUEUED_COLUMNS_MODERATION}
						paginationConfig={paginationConfig}
						setPaginationConfig={setPaginationConfig}
						onSelectedRows={(selected: any) => setSelectedRow(selected)}
						onSetIsDeleteModalOpen={(status: boolean) => setIsDeleteModalOpen(status)}
						onSetItemIntoAction={(id: string[], type: number, kind: string) => {
							if (type === 2) {
								setSelectedType('post');
								if (kind === 'approve') handleApprovePost(id, 'post');
								if (kind === 'delete') selSelectedIds(id);
							} else if (type === 3) {
								setSelectedType('comment');
								if (kind === 'approve') handleApprovePost(id, 'comment');
								if (kind === 'delete') selSelectedIds(id);
							}
						}}
						onResponse={() =>
							setPaginationConfig({
								limit: 10,
								pageNo: 1,
							})
						}
					/>
				)}
			</CardBody>

			{queuedData.count > 0 && (
				<PaginationButtons
					data={queuedData?.count}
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

export default Queued;
