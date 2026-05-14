'use client';

import { useMemo, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardHeader, CardLabel, CardTitle } from '@components/bootstrap/Card';
import SearchInput from '@components/forms/SearchInput';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import NoResultsState from '@common/partial/CommonNoResult';
import { ListItemCard } from './ListItemCard';
import ListFormDrawer from '../ListFormDrawer';
import { TLists, TListsItem, TPagination } from '../types';
import { identifyVariant } from '../helpers';

interface IListSidebarProps {
	data: TLists;
	activeItem: TListsItem | null;
	queryState: TPagination;
	handleSelectItem: (item: any) => void;
	updatePagination: (config: Partial<TPagination>) => void;
	refetchLists: () => Promise<void>;
	canCreateList?: boolean;
	canEditList?: boolean;
}

type TOpenFormDrawer = {
	isOpen: boolean;
	mode: 'create' | 'edit' | null;
	initialData?: Record<string, any>;
};

export const ListSidebar = ({
	data,
	activeItem,
	queryState,
	handleSelectItem,
	updatePagination,
	refetchLists,
	canCreateList = false,
	canEditList = false,
}: IListSidebarProps) => {
	const [openFormDrawer, setOpenFormDrawer] = useState<TOpenFormDrawer>({
		isOpen: false,
		mode: null,
	});
	const [openDeleteModal, setOpenDeleteModal] = useState(false);
	const [searchTerm, setSearchTerm] = useState(queryState.sidebarQueryString);

	const filteredLists = useMemo(
		() => data?.filter((i) => i?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())),
		[data, searchTerm],
	);

	const handleSearch = (value: string) => {
		updatePagination({ sidebarQueryString: value });
		setSearchTerm(value);
	};

	return (
		<Card stretch className='rounded-4'>
			<CardHeader className='d-flex flex-column gap-3 padding-top-16 padding-right-16 padding-bottom-16 padding-left-16'>
				<div className='w-100 d-flex justify-content-between'>
					<CardLabel>
						<CardTitle tag='h4' className='fs-16px text-neutral-800 fw-semibold'>
							Lists{' '}
							<span className='fs-12px fw-normal text-gray-600'>
								{filteredLists.length > 0 ? `(${filteredLists.length})` : ''}
							</span>
						</CardTitle>
					</CardLabel>

					<ListFormDrawer
						mode={openFormDrawer.mode || 'create'}
						open={openFormDrawer.isOpen}
						setOpen={(open) => {
							if (!open) setOpenFormDrawer({ isOpen: false, mode: null });
						}}
						initialData={openFormDrawer.initialData}
						callback={async (status) => {
							if (status !== 'success') return;
							await refetchLists();
						}}
					/>

					<Button
						icon='Add'
						isLight
						color='primary'
						isDisable={!canCreateList}
						onClick={() => setOpenFormDrawer({ isOpen: true, mode: 'create' })}>
						New List
					</Button>
				</div>
				<SearchInput
					id='search-list'
					value={searchTerm}
					onChange={(value) => handleSearch(value)}
					placeholder='Search by keyword'
				/>
			</CardHeader>
			<CardBody
				className='pt-0 padding-right-16 padding-bottom-16 padding-left-16'
				isScrollable>
				{/* List Delete Confirmation Modal */}
				<GenericModal
					isOpen={openDeleteModal}
					config={modalConfigs.deleteLinksList}
					// isLoading={isLoading}
					onClose={() => setOpenDeleteModal(false)}
					onProceed={() => setOpenDeleteModal(false)}
				/>

				{filteredLists.map((item) => {
					return (
						<ListItemCard
							isActive={activeItem?.id === item.id}
							item={{ id: item.id, title: item.name }}
							variant={identifyVariant(item)}
							className='margin-bottom-8 cursor-pointer'
							onClick={() => {
								handleSelectItem(item);
							}}
							menuAction={(action) => {
								if (action === 'edit') {
									setOpenFormDrawer({
										isOpen: true,
										mode: 'edit',
										initialData: item,
									});
								}
								if (action === 'delete') {
									setOpenDeleteModal(true);
								}
							}}
							canEdit={canEditList}
						/>
					);
				})}

				{filteredLists.length === 0 && searchTerm !== '' && (
					<div className='w-100 h-100 text-center align-content-center fw-medium text-gray-500'>
						<NoResultsState
							title='No results found'
							subTitle='please try different keywords'
							hasBackground={false}
						/>
					</div>
				)}
			</CardBody>
		</Card>
	);
};
