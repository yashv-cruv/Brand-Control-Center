import { useState } from 'react';

import { getFilterButtonText } from '@common/function/filterText';
import { IManageFilter } from '@common/partial/Manage/type';

import Button from '@components/bootstrap/Button';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';

import SponsoredPostFilter from './SponsoredPostFilter';

interface IPostFilters {
	onChange: (filter: IManageFilter) => void;
}

const PostFilters = ({ onChange }: IPostFilters) => {
	const [filterOpen, setFilterOpen] = useState(false);
	const [filters, setFilters] = useState({
		brands: [],
		communities: [],
		groups: [],
		durations: [],
		categories: [],
		topics: [],
	});

	return (
		<Dropdown isOpen={filterOpen} setIsOpen={setFilterOpen} className='flex-shrink-0'>
			<DropdownToggle hasIcon={false}>
				<Button icon='FilterAlt' type='button' color='primary' isLight>
					{getFilterButtonText(filters)}
				</Button>
			</DropdownToggle>
			<DropdownMenu size='filter' className='p-0' isAlignmentEnd isCloseAfterLeave={false}>
				<SponsoredPostFilter
					openedFrom='post'
					filters={filters}
					// @ts-ignore
					setFilters={setFilters}
					setIsFilterOpen={setFilterOpen}
					onChange={onChange}
				/>
			</DropdownMenu>
		</Dropdown>
	);
};

export default PostFilters;
