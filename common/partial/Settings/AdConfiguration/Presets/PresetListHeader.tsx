import React from 'react';
import Button from '@components/bootstrap/Button';
import { CardActions, CardHeader, CardTitle } from '@components/bootstrap/Card';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import SearchInput from '@components/forms/SearchInput';
import { hasPermission } from '@common/function/permissionUtils';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { subMenus } from '../../../../../menu';
import PresetFilter from './PresetFilter';
import { IPresetFilterValues } from './types';

const hasActiveFilters = (values: IPresetFilterValues): boolean => {
	return (
		values.platforms.length > 0 ||
		values.adTypes.length > 0 ||
		values.placements.length > 0 ||
		values.embeds.length > 0
	);
};

interface PresetListHeaderProps {
	searchInputVal: string;
	onSearch: (val: string) => void;
	isFilterOpen: boolean;
	setIsFilterOpen: (open: boolean) => void;
	filterValues: IPresetFilterValues;
	onFilterApply: (values: IPresetFilterValues) => void;
	onFilterClear: () => void;
}

const PresetListHeader: React.FC<PresetListHeaderProps> = ({
	searchInputVal,
	onSearch,
	isFilterOpen,
	setIsFilterOpen,
	filterValues,
	onFilterApply,
	onFilterClear,
}) => {
	const router = useBrandRouter();
	const isFiltered = hasActiveFilters(filterValues);

	return (
		<CardHeader>
			<CardTitle tag='h4' className='h5'>
				Monetization Presets
			</CardTitle>

			<CardActions className='d-flex gap-2 align-items-center'>
				<FormGroup style={{ minWidth: '332px' }}>
					<SearchInput
						className='align-items-center'
						id='search-input'
						onChange={onSearch}
						value={searchInputVal}
						placeholder='Search by keyword'
					/>
				</FormGroup>
				<Dropdown setIsOpen={setIsFilterOpen} isOpen={isFilterOpen}>
					<DropdownToggle hasIcon={false}>
						<Button
							icon='FilterAlt'
							type='button'
							color='primary'
							isLight={!isFiltered}
							onClick={() => {}}>
							Filter
						</Button>
					</DropdownToggle>
					<DropdownMenu
						size='filter'
						className='p-0'
						isAlignmentEnd
						isCloseAfterLeave={false}>
						<PresetFilter
							selectedValues={filterValues}
							onApply={onFilterApply}
							onClear={onFilterClear}
							onClose={() => setIsFilterOpen(false)}
						/>
					</DropdownMenu>
				</Dropdown>

				<Button
					icon='Add'
					color='primary'
					isLight
					isDisable={!hasPermission('posts', 'create')}
					onClick={() => router.push(`/${subMenus.presets}/new`)}>
					New Preset
				</Button>
			</CardActions>
		</CardHeader>
	);
};

export default PresetListHeader;
