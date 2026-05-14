import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import React from 'react';

interface SelectedItemsPopoverProps {
	data: { label: string }[];
	variant: 'community' | 'group';
}

export const SelectedItemsPopover: React.FC<SelectedItemsPopoverProps> = ({ data, variant }) => {
	if (!data || data?.length === 0) return null;

	const count = data.length;

	const labels: Record<typeof variant, string> = {
		group: count > 1 ? 'groups' : 'group',
		community: count > 1 ? 'communities' : 'community',
	};

	return (
		<Dropdown>
			<DropdownToggle hasIcon={false} hoverEnabled>
				<span className='text-primary'>
					{count} {labels[variant]} selected
				</span>
			</DropdownToggle>
			<DropdownMenu>
				<div
					className='overflow-hidden overflow-y-scroll px-2'
					style={{ maxHeight: '100px' }}>
					<div className='d-flex flex-wrap'>
						{data.map((item) => (
							<div key={item.label} className='p-1' style={{ flex: '0 1 auto' }}>
								<div
									className='d-flex align-items-center p-1 pe-2 bg-gray-100 border rounded-5 overflow-hidden white-space-nowrap'
									style={{ maxWidth: '100%' }}>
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
	);
};
