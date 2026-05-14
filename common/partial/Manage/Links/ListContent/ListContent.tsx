'use client';

import { FC, useCallback, useEffect, useRef, useState } from 'react';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import { getListLinksAPI } from '@lib/api/manage-links';
import Spinner from '@components/bootstrap/Spinner';
import ContentHeader from './ContentHeader';
import { toggleSelectAll, toggleSetItem } from './utils';
import { TLink, TListVariant, TPagination } from '../types';
import { TButtonAction, TRow } from './LinksTable/types';
import RenderActionModal from '../RenderActionModal';
import { NoContentState } from './NoContentState';
import { LinksTable } from './LinksTable';

interface IListContentProps {
	variant: TListVariant;
	title?: string;
	listId?: string;
	onOpenAddLink: () => void;
	queryState: TPagination;
	updatePagination: (config: Partial<TPagination>) => void;
	canAddLinks?: boolean;
	canEditLinks?: boolean;
	canDeleteLinks?: boolean;
}

type TModalState = {
	id: string | null;
	action: TButtonAction | null;
	initialData?: Record<string, any>;
};

const buildPayload = (config: TPagination, listId: string) => {
	const payload: Record<string, any> = {
		limit: config.limit,
		page: config.pageNo,
		queryString: config.queryString,
		sortBy: config.sortBy,
		sortDir: config.sortDir,
		...(listId !== '1' && listId !== '2' ? { id: listId as string } : {}),
	};

	// Add special handling for 'All Blocked' list (listId === '2')
	if (listId === '2') {
		// Check selectedBlockedTab to determine which parameter to send
		if (config.selectedBlockedTab === 'blocked-domains') {
			payload.isBlockedDomains = true;
		} else {
			// Default to blocked-links
			payload.isAllBlocked = true;
		}
	} else if (config.filters && config.filters.length > 0) {
		const isUnblocked = config.filters.includes('unblocked');
		const isBlocked = config.filters.includes('blocked');

		if (isBlocked && !isUnblocked) {
			payload.isAllBlocked = true;
		}
		if (isUnblocked && !isBlocked) {
			payload.isAllBlocked = false;
		}
	}

	return payload as Parameters<typeof getListLinksAPI>[0];
};

export const ListContent: FC<IListContentProps> = ({
	variant,
	title,
	listId,
	onOpenAddLink,
	queryState,
	updatePagination,
	canAddLinks = false,
	canEditLinks = false,
	canDeleteLinks = false,
}) => {
	const isInitialLoad = useRef(false);
	const abortControllerRef = useRef<AbortController | null>(null);

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [isFetching, setIsFetching] = useState(false);
	const [rows, setRows] = useState<TLink[]>([]);
	const [noOfRows, setNoOfRows] = useState(0);
	const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
	const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [modalState, setModalState] = useState<TModalState>({ id: null, action: null });
	const [selectedItems, setSelectedItems] = useState<any[]>([]);
	const [hasBlockedItem, setHasBlockedItem] = useState(false);

	const handleToggleSelectAll = useCallback(() => {
		const rowIds = rows.map((row) => row.id);
		const newSelectedIds = toggleSelectAll(rowIds, selectedRowIds);

		setSelectedRowIds(newSelectedIds);

		// ✅ selected rows
		const selectedRows = rows.filter((row) => newSelectedIds.has(row.id));

		// ✅ update selected urls
		setSelectedUrls(selectedRows.map((row) => row.link));

		// ✅ IMPORTANT: update selectedItems
		setSelectedItems(selectedRows);
	}, [rows, selectedRowIds]);

	const handleToggleRow = (item: any) => {
		setSelectedItems((prev) => {
			// avoid duplicates (based on id)
			const exists = prev.some((i) => i.id === item.id);

			if (exists) {
				// remove item if already selected (toggle behavior)
				return prev.filter((i) => i.id !== item.id);
			}

			// add new item
			return [...prev, item];
		});

		setSelectedRowIds((prev) => {
			const newSet = toggleSetItem(prev, item.id);

			// Update selected URLs based on new selection
			const urls = rows.filter((row) => newSet.has(row.id)).map((row) => row.link);
			setSelectedUrls(urls);

			return newSet;
		});
	};

	const resetStates = () => {
		setNoOfRows(0);
		setSelectedRowIds(new Set());
		setSelectedUrls([]);
		setSelectedItems([]);
	};

	const isFilterActive = (config: TPagination): boolean => {
		// Check if any filter or search parameter (excluding pagination fields) has a value
		return Object.entries(config).some(([key, value]) => {
			if (['pageNo', 'limit', 'selectedItem', 'sortBy', 'sortDir'].includes(key))
				return false; // Skip pagination fields
			if (Array.isArray(value)) return value.length > 0;
			return value !== '' && value !== null && value !== undefined;
		});
	};

	const handleAction = (row: TRow, action: TButtonAction) => {
		// Handle cancel action to reset selected rows
		if (action === 'cancel') {
			setSelectedRowIds(new Set());
			setSelectedUrls([]);
			setSelectedItems([]);
			return;
		}

		setModalState({ id: row.id, action, initialData: row });
		setIsModalOpen(true);
	};

	const fetchTableData = (config: TPagination) => {
		// Abort previous request if it exists
		if (abortControllerRef?.current) {
			abortControllerRef?.current?.abort();
		}

		// Create a new abort controller for this request
		abortControllerRef.current = new AbortController();

		setIsFetching(true);
		const payload = buildPayload(config, listId || '1');

		// Add abort controller to cancel previous requests
		getListLinksAPI(payload, { signal: abortControllerRef.current.signal })
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					setRows([]);
					setNoOfRows(0);
					setIsFetching(false);
					return;
				}

				// Handle different response structures for domains vs links
				if (data?.domains) {
					// Transform domains data to match TLink format
					const transformedDomains = (data.domains || []).map((domain: any) => ({
						id: domain.id,
						link: domain.domain,
						created_at: domain.created_at,
						updated_at: domain.updated_at,
						clicks_count: 0,
						ctr: 0,
						in_view_count: 0,
						link_count: domain.link_count || 0,
						is_blocked: true,
					}));
					setRows(transformedDomains);
					setNoOfRows(data?.no_of_domains || 0);
				} else {
					// Regular links response
					setRows(data?.links || []);
					setNoOfRows(data?.no_of_links || 0);
				}

				setIsFetching(false);
			})
			.catch((error) => {
				// Handle abort/cancel errors gracefully - don't log them
				if (error.name === 'AbortError' || error.name === 'CanceledError') {
					return;
				}
				setRows([]);
				setNoOfRows(0);
				setIsFetching(false);
				console.error('Failed to fetch list details', error);
			});
	};

	const handleSuccess = () => {
		// Clear selections
		setSelectedRowIds(new Set());
		setSelectedUrls([]);
		setSelectedItems([]);
		// Refetch data to show updated state
		fetchTableData(queryState);
	};

	const handleUpdateConfig = (config: Partial<TPagination>) => {
		const finalConfig = { ...queryState, ...config };
		updatePagination(finalConfig);
		fetchTableData(finalConfig);
	};

	// Reset and fetch data when activeItemDetails changes
	useEffect(() => {
		resetStates();
		fetchTableData(queryState);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [listId]);

	useEffect(() => {
		const isBlockedFound = selectedItems.some((item) => item.is_blocked === true);

		setHasBlockedItem(isBlockedFound);
	}, [selectedItems]);

	if (!listId) {
		return (
			<Card stretch className='rounded-4'>
				<CardBody className='padding-top-24 padding-right-24 padding-bottom-24 padding-left-24'>
					<NoContentState
						variant='custom'
						isOpenModal={() => onOpenAddLink()}
						canAddLinks={canAddLinks}
					/>
				</CardBody>
			</Card>
		);
	}

	if (listId && listId !== '2' && !rows.length && !isFilterActive(queryState) && !isFetching) {
		return (
			<Card stretch className='rounded-4'>
				<CardBody className='padding-top-24 padding-right-24 padding-bottom-24 padding-left-24'>
					<NoContentState
						variant={variant}
						isOpenModal={() => onOpenAddLink()}
						canAddLinks={canAddLinks}
					/>
				</CardBody>
			</Card>
		);
	}

	return (
		<>
			<RenderActionModal
				isModalOpen={isModalOpen}
				modalState={modalState}
				setIsModalOpen={setIsModalOpen}
				selectedUrls={selectedUrls}
				selectedItems={selectedItems}
				onSuccess={handleSuccess}
				hasBlockedItem={hasBlockedItem}
			/>

			<Card stretch className='rounded-4'>
				<CardHeader
					style={{
						visibility: isFetching ? 'hidden' : 'visible',
						height: isFetching ? 0 : 'auto',
					}}>
					<ContentHeader
						key={listId}
						title={title || ''}
						totalRowsCount={noOfRows}
						selectedRows={selectedRowIds}
						isInitialLoad={isInitialLoad.current}
						variant={variant}
						paginationConfig={queryState}
						setPaginationConfig={(config) => handleUpdateConfig(config)}
						listId={listId}
						canAddLinks={canAddLinks}
						canEditLinks={canEditLinks}
						onAction={(id: string, action: TButtonAction) => {
							// For bulk actions on selected rows, we don't need a specific row
							// as we already have selectedUrls and selectedRowIds
							if (selectedRowIds.size > 0) {
								// Bulk action - create a synthetic row or use first selected row
								const firstSelectedRow = rows.find((r) => selectedRowIds.has(r.id));
								handleAction(firstSelectedRow || ({} as TRow), action);
							} else {
								// Single row action - find the specific row
								const row = rows.find((r) => r.id === id);
								if (row) handleAction(row, action);
							}
						}}
					/>
				</CardHeader>
				<CardBody isScrollable className='pt-0 padding-right-24 pb-2 padding-left-24'>
					{isInitialLoad.current && <Spinner color='primary' />}
					{/* Handle the visible search */}
					{!isInitialLoad.current && (
						<LinksTable
							rows={rows}
							isLoading={isFetching}
							selectedRowIds={selectedRowIds}
							variant={variant}
							paginationConfig={queryState}
							handleSelect={(item) => handleToggleRow(item)}
							handleSelectAll={() => handleToggleSelectAll()}
							handleAction={(row: TRow, action: TButtonAction) =>
								handleAction(row, action)
							}
							handleUpdateConfig={(config) => handleUpdateConfig(config)}
							canEditLinks={canEditLinks}
							canDeleteLinks={canDeleteLinks}
						/>
					)}
					{!isInitialLoad.current &&
						rows.length === 0 &&
						!isFetching &&
						(listId === '2' || variant === 'blocked') && (
							<NoContentState
								variant={variant}
								selectedBlockedTab={queryState.selectedBlockedTab}
								isOpenModal={() => onOpenAddLink()}
								canAddLinks={canAddLinks}
							/>
						)}
				</CardBody>

				{noOfRows !== 0 && (
					<PaginationButtons
						data={noOfRows}
						label='items'
						currentPage={queryState.pageNo}
						setCurrentPage={(pageNo: number) => {
							if (queryState.pageNo === pageNo) return;
							handleUpdateConfig({ pageNo });
						}}
						perPage={queryState.limit}
						setPerPage={(limit: number) => {
							handleUpdateConfig({ limit, pageNo: 1 });
						}}
					/>
				)}
			</Card>
		</>
	);
};
