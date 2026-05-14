import { FC } from 'react';
import { TaskLogs } from '@common/partial/DataLogs/type';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';

const DropdownBrandComponent: FC<{ taskLogData: TaskLogs; brandId: number | undefined }> = ({
	taskLogData,
	brandId,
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
						<span className='p-2'>{taskLogData.metrics.total_brands}</span>
					</DropdownToggle>
					<DropdownMenu size='lg'>
						<div className='px-4'>
							<div
								className='d-flex flex-wrap gap-1 overflow-hidden overflow-y-scroll'
								style={{
									maxHeight: '200px',
								}}>
								{/* My Brand */}
								{taskLogData.brands.filter((brand) => brand.brand_id === brandId)
									.length >= 1 && (
									<span className='text-gray-800 fw-medium w-100'>My Brand</span>
								)}
								<div className='d-flex flex-wrap'>
									{taskLogData.brands
										.filter((brand) => brand.brand_id === brandId)
										.map((brand) => (
											<div
												key={brand.brand_id}
												className='p-1'
												style={{
													flex: '0 1 auto', // Allows the item to take only as much space as needed
												}}>
												<div className='d-flex gap-2 align-items-center p-1 px-2 bg-gray-100 border rounded-5'>
													<Avatar
														src={brand.logo ?? defaultImg('user')}
														size={18}
														placeholder={defaultImg('user')}
														onError={(e) => onImageError(e, 'user')}
													/>
													<span className='text-gray-800 overflow-hidden text-overflow-ellipsis w-auto white-space-nowrap'>
														{brand.name}
													</span>
												</div>
											</div>
										))}
								</div>

								{/* Consumer Brands */}
								{taskLogData.brands.filter((brand) => brand.brand_id !== brandId)
									.length >= 1 && (
									<span className='text-gray-800 fw-medium w-100'>
										Consumer Brands
									</span>
								)}
								<div className='d-flex flex-wrap'>
									{taskLogData.brands
										.filter((brand) => brand.brand_id !== brandId)
										.map((brand) => (
											<div
												key={brand.brand_id}
												className='p-1'
												style={{
													flex: '0 1 auto', // Allows the item to take only as much space as needed
												}}>
												<div className='d-flex gap-2 align-items-center p-1 px-2 bg-gray-100 border rounded-5'>
													<Avatar
														src={brand.logo ?? defaultImg('user')}
														size={18}
														placeholder={defaultImg('user')}
														onError={(e) => onImageError(e, 'user')}
													/>
													<span className='text-gray-800 overflow-hidden text-overflow-ellipsis w-auto white-space-nowrap'>
														{brand.name}
													</span>
												</div>
											</div>
										))}
								</div>
							</div>
						</div>
					</DropdownMenu>
				</Dropdown>
			</div>
		</>
	);
};

export default DropdownBrandComponent;
