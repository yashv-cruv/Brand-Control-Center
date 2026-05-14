import React from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';

interface SelectButtonProps {
	label: 'Community' | 'Groups';
	selectedItems: { label: string }[];
	toggleDropdown?: () => void;
	isDropdownOpen?: boolean;
	isDisabled: boolean;
}

const SelectButton: React.FC<SelectButtonProps> = ({
	label,
	selectedItems,
	toggleDropdown,
	isDropdownOpen,
	isDisabled,
}) => {
	return (
		<div>
			<Button
				isDisable={isDisabled}
				className='align-items-center border border-gray-100 btn d-flex justify-content-between text-gray-900 text-start py-1 px-0 overflow-hidden bg-gray-100 w-100'
				style={{ minWidth: '528px' }}
				onClick={toggleDropdown}>
				<div className='d-flex align-items-center'>
					<div className='p-2 border-end text-gray-600 px-3 fw-medium me-3'>{label}</div>
					{selectedItems.length > 0 ? (
						<>
							{selectedItems.slice(0, 2).map((item, index) => (
								<span
									key={item.label}
									className='border fw-lighter p-1 px-2 rounded-5 text-black me-2 text-truncate text-nowrap'>
									{item.label}
									{index < selectedItems.slice(0, 2).length - 1 && ''}
								</span>
							))}
							<span className='text-nowrap'>
								{selectedItems.length > 2 && ` + ${selectedItems.length - 2} more`}
							</span>
						</>
					) : (
						<span className='text-gray-600'>Select {label}</span>
					)}
				</div>
				{label === 'Community' && (
					<div className='p-2 bg-gray-100'>
						<Icon
							icon={isDropdownOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
							size='2x'
							className='fs-3 text-gray-600'
						/>
					</div>
				)}
			</Button>

			{selectedItems.length > 0 && (
				<Dropdown>
					<DropdownToggle hasIcon={false} hoverEnabled>
						<span className='p-2 text-primary'>
							{selectedItems.length} {label.toLowerCase()} selected
						</span>
					</DropdownToggle>
					<DropdownMenu>
						<div
							className='overflow-hidden overflow-y-scroll px-2'
							style={{ maxHeight: '100px' }}>
							<div className='d-flex flex-wrap'>
								{selectedItems.map((item) => (
									<div
										key={item.label}
										className='p-1'
										style={{ flex: '0 1 auto' }}>
										<div
											className='d-flex align-items-center p-1 pe-2 bg-gray-100 border rounded-5 overflow-hidden white-space-nowrap'
											style={{
												maxWidth: '100%',
											}}>
											<span className='text-black ps-2 overflow-hidden text-overflow-ellipsis w-auto white-space-nowrap'>
												{item.label}
											</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</DropdownMenu>
				</Dropdown>
			)}
		</div>
	);
};

export default SelectButton;
