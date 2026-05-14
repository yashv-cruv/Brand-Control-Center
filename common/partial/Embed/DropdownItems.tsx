import { FC } from 'react';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';

interface Item {
	value: string;
	label: string;
	icon?: string | null;
	id: string;
}

const DropdownItems: FC<{ itemList: Item[]; type: 'community' | 'group'; title: string }> = ({
	itemList,
	type,
	title,
}) => {
	return (
		<>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
			<div
				onClick={(e) => {
					e.stopPropagation();
				}}>
				<Dropdown>
					<DropdownToggle hasIcon={false} hoverEnabled>
						<span className='p-2 text-primary cursor-default'>{title}</span>
					</DropdownToggle>
					<DropdownMenu size='lg'>
						<div
							className='overflow-hidden overflow-y-scroll px-2'
							style={{
								maxHeight: '100px',
							}}>
							<div className='d-flex flex-wrap'>
								{itemList.map((item) => (
									<div
										key={item.id}
										className='p-1'
										style={{
											flex: '0 1 auto',
										}}>
										<div
											className='d-flex align-items-center p-1 pe-2 bg-gray-100 border rounded-5 overflow-hidden white-space-nowrap'
											style={{
												// minWidth: '80px',
												maxWidth: '100%',
											}}>
											{type === 'community' && (
												<Avatar
													src={item.icon ?? PlaceholderImg}
													size={20}
													placeholder={PlaceholderImg}
													onError={(e) => onImageError(e, 'user')}
													className='p-0'
												/>
											)}
											<span
												className='text-black ps-2 text-truncate w-100'
												style={{
													maxWidth: '200px',
												}}>
												{item.value}
											</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</DropdownMenu>
				</Dropdown>
			</div>
		</>
	);
};

export default DropdownItems;
