'use client';

import { FC, useState } from 'react';
import { useDebounce } from 'react-use';
import Button from '@components/bootstrap/Button';
import { CardLabel, CardTitle } from '@components/bootstrap/Card';
import SearchInput from '@components/forms/SearchInput';
import { FiltersComponent } from './FiltersComponent';
import { TListVariant, TPagination } from '../types';
import { TButtonAction } from './LinksTable/types';
import AddLinksFormDrawer from '../AddLinksFormDrawer';

interface ContentHeaderProps {
	title: string;
	totalRowsCount: number;
	selectedRows: Set<string>;
	isInitialLoad: boolean;
	variant: TListVariant;
	onAction: (id: string, action: TButtonAction) => void;
	paginationConfig: TPagination;
	setPaginationConfig: (config: Partial<TPagination>) => void;
	listId?: string;
	canAddLinks?: boolean;
	canEditLinks?: boolean;
	// refetchContent?: () => Promise<void>;
}

const ContentHeader: FC<ContentHeaderProps> = ({
	title,
	totalRowsCount,
	selectedRows,
	isInitialLoad,
	variant,
	onAction,
	paginationConfig,
	setPaginationConfig,
	listId,
	canAddLinks = false,
	canEditLinks = false,
}) => {
	const [openAddLink, setOpenAddLink] = useState(false);
	const [searchTerm, setSearchTerm] = useState(paginationConfig.queryString);
	const selectedTab = paginationConfig.selectedBlockedTab || 'blocked-links';
	const selectedRowsCount = selectedRows.size;

	// Debounce search
	useDebounce(
		() => {
			if (isInitialLoad) return;
			setPaginationConfig({ pageNo: 1, queryString: searchTerm });
		},
		500,
		[searchTerm],
	);

	// For non-blocked variants, show selection UI that replaces everything
	if (selectedRowsCount > 0 && variant !== 'blocked') {
		return (
			<div className='d-flex align-items-center justify-content-between flex-grow-1'>
				<p className='m-0'>{selectedRowsCount} links selected</p>
				<div className='d-flex align-items-center gap-3'>
					{variant === 'blocked-domains' && (
						<Button
							icon='RemoveCircle'
							color='primary'
							className='flex-shrink-0'
							isDisable={!canEditLinks}
							onClick={() => onAction('', 'bulk-unblock')}>
							Unblock
						</Button>
					)}
					{variant !== 'blocked-domains' && (
						<Button
							icon='Block'
							color='primary'
							className='flex-shrink-0'
							isDisable={!canEditLinks}
							onClick={() => onAction('', 'bulk-block')}>
							Block
						</Button>
					)}
					{/* <Button
						icon='Delete'
						color='primary'
						isLight
						className='flex-shrink-0'
						onClick={() => onAction('', 'bulk-delete')}>
						Delete
					</Button> */}
					<Button
						color='primary'
						isLink
						className='flex-shrink-0'
						onClick={() => onAction('', 'cancel')}>
						Cancel
					</Button>
				</div>
			</div>
		);
	}

	return (
		<>
			<CardLabel>
				{variant === 'blocked' ? (
					<div className='d-flex align-items-center gap-3'>
						<div className='d-flex align-items-center gap-3 button-tabs'>
							<Button
								type='button'
								color='primary'
								isLight={selectedTab !== 'blocked-links'}
								isActive={selectedTab === 'blocked-links'}
								className='flex-shrink-0'
								onClick={() => {
									onAction('', 'cancel');
									setPaginationConfig({
										pageNo: 1,
										selectedBlockedTab: 'blocked-links',
									});
								}}>
								Blocked Links
							</Button>
							<Button
								type='button'
								color='primary'
								isLight={selectedTab !== 'blocked-domains'}
								isActive={selectedTab === 'blocked-domains'}
								className='flex-shrink-0'
								onClick={() => {
									onAction('', 'cancel');
									setPaginationConfig({
										pageNo: 1,
										selectedBlockedTab: 'blocked-domains',
									});
								}}>
								Blocked Domains
							</Button>
						</div>
						{selectedRowsCount > 0 && (
							<div className='d-flex align-items-center gap-3'>
								<p className='m-0 text-neutral-700'>{selectedRowsCount} selected</p>
							</div>
						)}
					</div>
				) : (
					<CardTitle tag='h4' className='fs-18px text-neutral-800 fw-semibold'>
						{title} {totalRowsCount && totalRowsCount > 0 ? `(${totalRowsCount})` : ''}
					</CardTitle>
				)}
			</CardLabel>
			<div className='d-flex align-items-center gap-3'>
				{/* Show action buttons for blocked variant when rows are selected */}
				{variant === 'blocked' && selectedRowsCount > 0 && (
					<>
						<Button
							icon='RemoveCircle'
							color='primary'
							className='flex-shrink-0'
							isDisable={!canEditLinks}
							onClick={() =>
								onAction(
									'',
									selectedTab === 'blocked-domains'
										? 'bulk-unblock-domain'
										: 'bulk-unblock',
								)
							}>
							Unblock
						</Button>
						<Button
							color='primary'
							isLink
							className='flex-shrink-0'
							onClick={() => onAction('', 'cancel')}>
							Cancel
						</Button>
					</>
				)}

				{/* Show search and other buttons only when totalRowsCount > 0, no rows are selected, and not blocked variant */}
				{variant !== 'blocked' &&
					selectedRowsCount === 0 &&
					(totalRowsCount > 0 ||
						searchTerm ||
						(paginationConfig?.filters && paginationConfig.filters.length > 0)) && (
						<>
							<SearchInput
								id='link-search'
								value={searchTerm}
								onChange={setSearchTerm}
								placeholder='search'
							/>

							{/* Filters button will be shown here only if variant is not 'blocked' or 'blocked-domains' */}
							{variant !== 'blocked-domains' && (
								<Button className='border-0 p-0 flex-shrink-0'>
									<FiltersComponent
										filters={paginationConfig?.filters || []}
										setFilters={(filters) =>
											setPaginationConfig({ pageNo: 1, filters })
										}
									/>
								</Button>
							)}

							{/* Add Links Form to specific List */}
							<AddLinksFormDrawer
								mode='create'
								variant={variant}
								open={openAddLink}
								setOpen={setOpenAddLink}
								listId={listId}
								selectedBlockedTab={paginationConfig.selectedBlockedTab as any}
								onResponse={() => {
									// track('LinkAddCompleted', {
									// 	source_type: importSource === 'url' ? 'manual' : 'csv',
									// });
								}}
								onFailure={() => {
									// track('LinkAddFailed', {
									// 	source_type: importSource === 'url' ? 'manual' : 'csv',
									// 	list_type: getListType(listId),
									// });
								}}
							/>

							<Button
								icon='Add'
								isLight
								color='primary'
								className='flex-shrink-0'
								isDisable={!canAddLinks}
								onClick={() => setOpenAddLink(true)}>
								{selectedTab === 'blocked-domains' ? 'Add Domain' : 'Add Link'}
							</Button>
						</>
					)}

				{/* For blocked variant, show search/add only if totalRowsCount > 0 and no selection */}
				{variant === 'blocked' &&
					(totalRowsCount > 0 || searchTerm) &&
					selectedRowsCount === 0 && (
						<>
							<SearchInput
								id='link-search'
								value={searchTerm}
								onChange={setSearchTerm}
								placeholder='search'
							/>

							<AddLinksFormDrawer
								mode='create'
								variant={variant}
								open={openAddLink}
								setOpen={setOpenAddLink}
								onResponse={(res) => console.log('res', res)}
								listId={listId}
								selectedBlockedTab={paginationConfig.selectedBlockedTab as any}
							/>

							<Button
								icon='Add'
								isLight
								color='primary'
								className='flex-shrink-0'
								isDisable={!canAddLinks}
								onClick={() => setOpenAddLink(true)}>
								{selectedTab === 'blocked-domains' ? 'Add Domain' : 'Add Link'}
							</Button>
						</>
					)}
			</div>
		</>
	);
};

export default ContentHeader;
