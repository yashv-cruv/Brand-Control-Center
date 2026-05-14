import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import FiltersSection from '@common/partial/Curate/ImportVideos/FiltersSection';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import ManageSectionFilter from '@common/partial/Manage/ManageSectionFilter';
import { getFilterButtonText } from '@common/function/filterText';
import type { IManageFilter } from '@common/partial/Manage/type';

const meta: Meta<typeof FiltersSection> = {
	title: 'Components/Feature/ManageFilter',
	component: FiltersSection,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof FiltersSection>;

const EMPTY_FILTERS: IManageFilter = {
	brands: [],
	communities: [],
	groups: [],
	owners: [],
	modules: [],
};

export const FilterDropdown: Story = {
	render: () => {
		const [isFilterOpen, setIsFilterOpen] = useState(false);
		const [filters, setFilters] = useState<IManageFilter>(EMPTY_FILTERS);

		return (
			<div
				style={{
					minHeight: 560,
					display: 'flex',
					justifyContent: 'flex-end',
					alignItems: 'flex-start',
				}}>
				<Dropdown setIsOpen={setIsFilterOpen} isOpen={isFilterOpen}>
					<DropdownToggle hasIcon={false}>
						<Button
							icon='FilterAlt'
							type='button'
							color='primary'
							isLight
							onClick={() => {}}>
							{getFilterButtonText(filters)}
						</Button>
					</DropdownToggle>
					<DropdownMenu
						size='filter'
						className='p-0'
						isAlignmentEnd
						isCloseAfterLeave={false}>
						<ManageSectionFilter
							openedFrom='curate'
							filters={filters}
							setFilters={setFilters}
							setIsFilterOpen={setIsFilterOpen}
							onChange={(value) => setFilters((prev) => ({ ...prev, ...value }))}
						/>
					</DropdownMenu>
				</Dropdown>
			</div>
		);
	},
};
