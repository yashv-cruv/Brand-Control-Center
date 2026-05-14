'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { getListsAPI } from '@lib/api/manage-links';
import Card from '@components/bootstrap/Card';
import { hasPermission } from '@common/function/permissionUtils';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { ListSidebar } from './ListSidebar/ListSidebar';
import { TLists, TListsItem, TPagination } from './types';
import { InitialSkeletonScreen } from './InitialSkeletonScreen';
import { identifyVariant } from './helpers';
import AddLinksFormDrawer from './AddLinksFormDrawer';
import { ListContent } from './ListContent/ListContent';
import { DEFAULT_CONFIG } from './constants';

const LIST_TYPE_MAP: Record<string, string> = {
	'1': 'all_links',
	'2': 'block_list',
};

export const LinksComponent = ({ queryState }: { queryState: TPagination }) => {
	const { track } = useRudderEvents();
	const router = useRouter();
	const isInitialLoad = useRef(true);

	const [lists, setLists] = useState<TLists>([]);
	const [openAddLink, setOpenAddLink] = useState(false);

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...queryState, ...config } as TPagination;

		const nextQuery = {
			pageNo: updatedConfig.pageNo,
			limit: updatedConfig.limit,
			selectedItem: JSON.stringify(updatedConfig.selectedItem || DEFAULT_CONFIG.selectedItem), // Selected item from sidebar
			...(updatedConfig.sortBy && { sortBy: updatedConfig.sortBy }),
			...(updatedConfig.sortDir && { sortDir: updatedConfig.sortDir }),
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
			filters: JSON.stringify(updatedConfig.filters || DEFAULT_CONFIG.filters),
			...(updatedConfig.selectedBlockedTab && {
				selectedBlockedTab: updatedConfig.selectedBlockedTab,
			}),
		};

		router.replace(
			{
				pathname: router.pathname,
				query: { ...nextQuery, 'brand-id': router.query['brand-id'] },
			},
			undefined,
			{ shallow: true },
		);
	};

	const initialViewEventTracking = useCallback(() => {
		let queryId = '1';

		try {
			const selectedItem = router.query.selectedItem as string;
			if (selectedItem) {
				queryId = JSON.parse(selectedItem)?.id ?? '1';
			}
		} catch {
			queryId = '1';
		}

		const listType = LIST_TYPE_MAP[queryId] ?? 'custom';
		track('LinkManagementScreenViewed', { list_type: listType });
	}, [router.query.selectedItem, track]);

	const parseListsRes = (items: TListsItem[]) => {
		return items.map((item) => {
			// Custom Lists
			if (!item.is_default) {
				return item;
			}
			// All Links
			if (item.is_default && item.name === 'All Links') {
				return { ...item, id: '1' };
			}
			// Blocked Domains
			if (item.is_default && item.name === 'Blocked Domains') {
				return { ...item, id: '3' };
			}
			// Global Block List
			return { ...item, id: '2' };
		});
	};

	const fetchLists = useCallback(async () => {
		await getListsAPI()
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					setLists([]);
					return;
				}
				// Track initial view event only on the first successful fetch
				if (isInitialLoad.current) {
					initialViewEventTracking();
				}

				const parsedRes = parseListsRes(data?.lists || []);
				setLists(parsedRes);

				//
				const findQueryIdInList = parsedRes.find(
					(item) => item.id === queryState.selectedItem?.id,
				);
				if (!findQueryIdInList) {
					updatePagination({ selectedItem: parsedRes[0] });
				}
			})
			.catch((error) => {
				console.error('Failed to fetch lists', error);
				setLists([]);
			})
			.finally(() => {
				isInitialLoad.current = false;
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleSelectList = (listsItem: TListsItem) => {
		updatePagination({
			...DEFAULT_CONFIG,
			sidebarQueryString: queryState.sidebarQueryString,
			selectedItem: listsItem,
		});

		// Track event on change lists selection
		const listType = LIST_TYPE_MAP[listsItem.id] ?? 'custom';
		track('LinkManagementScreenViewed', { list_type: listType });
	};

	useEffect(() => {
		fetchLists();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (isInitialLoad.current) {
		return <InitialSkeletonScreen />;
	}

	if (!lists || lists.length === 0) {
		return (
			<Card stretch className='d-flex align-items-center justify-content-center rounded-1'>
				<h6 className='fw-medium text-gray-700'>No Links</h6>
				<small className='text-muted'>Links will be appear here.</small>
			</Card>
		);
	}

	return (
		<>
			{/* Add Links Form to specific List */}
			<AddLinksFormDrawer
				mode='create'
				variant={
					queryState?.selectedItem ? identifyVariant(queryState?.selectedItem) : 'custom'
				}
				open={openAddLink}
				setOpen={setOpenAddLink}
				onResponse={fetchLists}
				selectedBlockedTab={queryState.selectedBlockedTab as any}
				listId={queryState?.selectedItem?.id}
			/>
			<div className='row h-100 flex-nowrap'>
				<div className='col' style={{ minWidth: '308px', maxWidth: '308px' }}>
					<ListSidebar
						data={lists}
						queryState={queryState}
						activeItem={queryState?.selectedItem}
						handleSelectItem={handleSelectList}
						refetchLists={fetchLists}
						updatePagination={(config) => updatePagination({ ...config })}
						canCreateList={hasPermission('links', 'create')}
						canEditList={hasPermission('links', 'edit')}
					/>
				</div>
				<div className='col' style={{ maxWidth: 'calc(100% - 300px)' }}>
					<ListContent
						variant={
							queryState?.selectedItem
								? identifyVariant(queryState?.selectedItem)
								: 'custom'
						}
						title={queryState?.selectedItem?.name || ''}
						listId={queryState?.selectedItem?.id || ''}
						onOpenAddLink={() => setOpenAddLink(true)}
						queryState={queryState}
						updatePagination={updatePagination}
						canAddLinks={hasPermission('links', 'create')}
						canEditLinks={hasPermission('links', 'edit')}
						canDeleteLinks={hasPermission('links', 'delete')}
					/>
				</div>
			</div>
		</>
	);
};
