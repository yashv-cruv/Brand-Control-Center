'use client';

import { FC, useMemo, useState, useEffect } from 'react';
import NoResultsState from '@common/partial/CommonNoResult';
import { getLinksStatsAPI } from '@lib/api/manage-links';
import { DEFAULT_COLUMNS, BLOCKED_COLUMNS, BLOCKED_DOMAINS_COLUMNS } from './constant';
import { LinksTableRow } from './LinksTableRow';
import { HeaderCell } from './HeaderCell';
import { TRow, TVariant, TButtonAction } from './types';
import { TPagination } from '../../types';

interface ILinksTableProps {
	isLoading?: boolean;
	rows: TRow[];
	selectedRowIds: Set<string>;
	variant: TVariant;
	paginationConfig: TPagination;
	handleSelect: (row: TRow) => void;
	handleSelectAll: () => void;
	handleAction: (row: TRow, action: TButtonAction) => void;
	handleUpdateConfig: (config: TPagination) => void;
	canEditLinks?: boolean;
	canDeleteLinks?: boolean;
}

export const LinksTable: FC<ILinksTableProps> = ({
	rows,
	isLoading,
	selectedRowIds,
	variant,
	paginationConfig,
	handleSelect,
	handleSelectAll,
	handleAction,
	handleUpdateConfig,
	canEditLinks = false,
	canDeleteLinks = false,
}) => {
	const [localRows, setLocalRows] = useState<TRow[]>(rows);
	const [isStatsFetched, setIsStatsFetched] = useState(false);

	const COLUMNS = useMemo(() => {
		if (variant === 'blocked') {
			// Check selectedBlockedTab to determine which columns to show
			return paginationConfig.selectedBlockedTab === 'blocked-domains'
				? BLOCKED_DOMAINS_COLUMNS
				: BLOCKED_COLUMNS;
		}
		return variant === 'blocked-domains' ? BLOCKED_DOMAINS_COLUMNS : DEFAULT_COLUMNS;
	}, [variant, paginationConfig.selectedBlockedTab]);

	const isAllSelected = useMemo(() => {
		if (rows.length === 0) {
			return false;
		}
		return rows.length === selectedRowIds.size;
	}, [rows, selectedRowIds]);

	const showEmptyState = !isLoading && rows.length === 0;
	const hasActiveSearchOrFilter =
		paginationConfig.queryString ||
		(paginationConfig.filters && paginationConfig.filters.length > 0);
	useEffect(() => {
		// Initially set localRows to match rows
		setLocalRows(rows);

		if (rows.length > 0 && variant !== 'blocked' && variant !== 'blocked-domains') {
			const fetchData = async () => {
				try {
					setIsStatsFetched(false);

					const linkUuids = rows.map((item) => item.id);

					const data = await getLinksStatsAPI(linkUuids);

					// Transform API response to match our needs
					const statsMap: Record<
						string,
						{
							no_of_link_clicks: number;
							no_of_link_views: number;
							no_of_ctr: number;
						}
					> = {};

					// API returns data as an object with link UUIDs as keys
					if (data?.data && typeof data.data === 'object') {
						Object.keys(data.data).forEach((linkUuid) => {
							const stats = data.data[linkUuid];
							if (stats) {
								statsMap[linkUuid] = {
									no_of_link_clicks: stats.no_of_link_clicks,
									no_of_link_views: stats.no_of_link_views,
									no_of_ctr: stats.no_of_ctr,
								};
							}
						});
					}

					const updatedRows = rows.map((link) => {
						const stats = statsMap[link.id];
						return {
							...link,
							clicks_count: stats?.no_of_link_clicks ?? link.clicks_count,
							in_view_count: stats?.no_of_link_views ?? link.in_view_count,
							ctr:
								stats?.no_of_link_clicks && stats?.no_of_link_views
									? Number(
											(
												(stats.no_of_link_clicks / stats.no_of_link_views) *
												100
											).toFixed(2),
										)
									: null,
						};
					});

					// Set enhanced data
					setLocalRows(updatedRows);
					setIsStatsFetched(true);
				} catch (error) {
					console.error('Error fetching link stats:', error);
					setIsStatsFetched(true);
				}
			};

			fetchData();
		} else {
			setIsStatsFetched(true);
		}
	}, [rows, variant]);

	// if (showEmptyState) {
	// 	return <NoResultsState title='No results found' subTitle='Please try different keywords' />;
	// }

	// Show loading state
	if (isLoading) {
		return (
			<div
				className='d-flex justify-content-center align-items-center'
				style={{ minHeight: '600px' }}>
				<div className='spinner-border text-primary' role='status' />
			</div>
		);
	}

	// Show empty state
	if (showEmptyState) {
		// For blocked variants with no active search/filter, return null and let NoContentState handle it
		if (variant === 'blocked' && !hasActiveSearchOrFilter) {
			return null;
		}

		return (
			<div className='border border-radius-12 h-100 d-flex justify-content-center align-items-center'>
				<NoResultsState
					title='No results found'
					subTitle='Please try different keywords'
					hasBackground={false}
				/>
			</div>
		);
	}

	// Show table
	return (
		<div className='border border-radius-12'>
			<table className='table table-custom mb-0'>
				<thead>
					<tr>
						{COLUMNS.map((column) => (
							<HeaderCell
								key={column.key}
								column={column}
								paginationConfig={paginationConfig}
								isAllSelected={isAllSelected}
								handleSelectAll={handleSelectAll}
								handleUpdateConfig={handleUpdateConfig}
							/>
						))}
					</tr>
				</thead>
				<tbody>
					{localRows.map((row: TRow) => (
						<LinksTableRow
							variant={variant}
							row={row}
							key={row.id}
							checked={selectedRowIds.has(row.id)}
							handleSelect={handleSelect}
							handleAction={handleAction}
							isStatsFetched={isStatsFetched}
							selectedBlockedTab={paginationConfig.selectedBlockedTab as any}
							canEditLinks={canEditLinks}
							canDeleteLinks={canDeleteLinks}
						/>
					))}
				</tbody>
			</table>
		</div>
	);
};
