import { FC, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';

interface IFilter {
	id: string;
	label: string;
	type?: string;
}

interface IFilterTab {
	id: string;
	label: string;
	filters: IFilter[];
}

interface IFilterPost {
	tabs: IFilterTab[];
	selectedFilters: any[];
	onSetClear?: () => void;
	onSelectedFiltersChange?: (selectedFilters: any[]) => void;
}

const FilterPost: FC<IFilterPost> = ({
	tabs,
	selectedFilters,
	onSetClear,
	onSelectedFiltersChange,
}) => {
	const [activeTab, setActiveTab] = useState<string>(tabs[0]?.id || '');

	const handleCheckboxChange = (filter: IFilter, isChecked: boolean) => {
		const updatedFilters = isChecked
			? [...selectedFilters, { label: filter.label, type: filter.type }]
			: selectedFilters.filter((f) => f.label !== filter.label || f.type !== filter.type);
		if (onSelectedFiltersChange) {
			onSelectedFiltersChange(updatedFilters);
		}
	};

	const handleClearFilters = () => {
		if (onSelectedFiltersChange) {
			onSelectedFiltersChange([]);
		}
		if (onSetClear) onSetClear();
		setActiveTab(tabs[0]?.id || '');
	};

	return (
		<>
			<div className='filter-box-header border-bottom'>
				<span className='small text-gray-800 fs-12px'>Filters</span>
				<Button isLink className='text-gray-800 p-0 fs-12px' onClick={handleClearFilters}>
					Clear
				</Button>
			</div>
			<div className='filter-box-body'>
				<div className='filter-box-left bg-light-100' style={{ width: '200px' }}>
					{tabs.map((tab) => (
						<Button
							key={tab.id}
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === tab.id,
							})}
							onClick={() => setActiveTab(tab.id)}>
							{tab.label}
						</Button>
					))}
				</div>
				<div className='filter-box-right p-3'>
					{tabs.map(
						(tab) =>
							activeTab === tab.id && (
								<div key={tab.id}>
									{tab.filters.map((filter) => (
										<div className='new-checkbox' key={filter.id}>
											<input
												type='checkbox'
												id={filter.id}
												checked={selectedFilters.some(
													(f) =>
														f.label === filter.label &&
														f.type === filter.type,
												)}
												onChange={(e) =>
													handleCheckboxChange(filter, e.target.checked)
												}
											/>
											<label
												htmlFor={filter.id}
												className='text-gray-800 fw-medium'>
												{filter.label}
											</label>
										</div>
									))}
								</div>
							),
					)}
				</div>
			</div>
		</>
	);
};

export default FilterPost;
