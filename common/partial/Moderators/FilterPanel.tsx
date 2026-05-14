import { FC, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import { TFilterConfig } from './type';

interface IFilterPanel {
	filters: TFilterConfig;
	appliedFilters: { [key: string]: string[] };
	setAppliedFilters: (arg: { [key: string]: string[] }) => void;
}

const FilterPanel: FC<IFilterPanel> = ({ filters, appliedFilters, setAppliedFilters }) => {
	const [activeTab, setActiveTab] = useState(Object.keys(filters)[0]);

	// Function to handle checkbox selection
	const selectCheckbox = (filter: { [key: string]: string }, allowMultipleSelection: boolean) => {
		const updatedState = { ...appliedFilters };
		Object.keys(filter).forEach((key) => {
			const value = filter[key];

			if (allowMultipleSelection) {
				// Multiple selection allowed
				if (updatedState[key] && updatedState[key].includes(value)) {
					updatedState[key] = updatedState[key].filter((v: any) => v !== value);
					if (updatedState[key].length === 0) {
						delete updatedState[key];
					}
				} else {
					if (!updatedState[key]) {
						updatedState[key] = [];
					}
					updatedState[key].push(value);
				}
			} else {
				// Single selection allowed
				updatedState[key] = [value];
			}
		});

		setAppliedFilters(updatedState);
	};

	// Function to clear all filters
	const handleClearFilters = () => {
		setAppliedFilters({});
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
					{Object.keys(filters).map((filter) => (
						<Button
							key={filter}
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === filter,
							})}
							onClick={() => setActiveTab(filter)}>
							{filters[filter].label}
						</Button>
					))}
				</div>
				<div className='filter-box-right p-3'>
					{filters[activeTab] && (
						<div>
							{filters[activeTab].categories.map((category) => {
								const allowMultipleSelection =
									filters[activeTab]?.allowMultipleSelection ?? false; // Get the flag from filter configuration
								const isChecked =
									appliedFilters[activeTab]?.includes(category.id) ?? false;

								return (
									<div className='new-checkbox' key={category.id}>
										<input
											type='checkbox'
											id={category.id}
											checked={isChecked}
											onChange={() =>
												selectCheckbox(
													{ [activeTab]: category.id },
													allowMultipleSelection,
												)
											}
											disabled={
												!allowMultipleSelection &&
												isChecked &&
												appliedFilters[activeTab]?.length === 1
											} // Disable checkboxes when only single selection is allowed
										/>
										<label
											htmlFor={category.id}
											className='text-gray-800 fw-medium'>
											{category.label}
										</label>
									</div>
								);
							})}
						</div>
					)}
				</div>
			</div>
		</>
	);
};

export default FilterPanel;
