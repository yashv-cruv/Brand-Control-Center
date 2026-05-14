import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';
import React, { FC, useEffect, useState } from 'react';
import Tooltips from '@components/bootstrap/Tooltips';
import { BrandType } from '@common/partial/Manage/Brands/type';
import AddConsumer from '@common/partial/OnboardSteps/ConsumerBrands/AddConsumerModal';
import { associateBrandPrefillDetail } from '@lib/api/consumerBrand';
import Spinner from '@components/bootstrap/Spinner';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { getBrandStatsAPI } from '@lib/api/brandsConsumer';
import SocialDropdownComponent from './SocialDropdownComponent';

interface IBrandsTableProps {
	brandsData: BrandType[];
	onResponse: (res: any) => void;
	permissionStatuses: { editBrand: boolean };
}

const BrandsTable: FC<IBrandsTableProps> = ({ brandsData, onResponse, permissionStatuses }) => {
	const [isOpenEditConsumer, setIsOpenEditConsumer] = useState<boolean>(false);
	const [editData, setEditData] = useState<any>([]);
	const [localBrandData, setLocalBrandData] = useState(brandsData);

	const [isStatsFetched, setIsStatsFetched] = useState(false);
	const columns = [
		{ tooltipText: '', key: 'Brand', label: 'Brand', isSort: true, style: { width: '18%' } },
		{ tooltipText: '', key: 'Status', label: 'Status', isSort: true, style: { width: '10%' } },
		{
			tooltipText: 'Sum of your total community access earnings',
			key: 'Earnings',
			label: 'Earnings',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'Minimum amount you earn per 1,000 impressions',
			key: 'CPM',
			label: 'CPM',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'Total number of times video has been watched',
			key: 'Total Views',
			label: 'Total Views',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'Unique number of people that watched your content',
			key: 'Unique Viewers',
			label: 'Unique Viewers',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'The average number of times a viewer watched any video on your brand',
			key: 'Avg Views per User',
			label: 'Avg Views per User',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: '',
			key: 'Integrated Socials',
			label: 'Integrated Socials',
			isSort: true,
			style: { width: '18%' },
		},
		{ tooltipText: '', key: 'action', label: '', action: true, style: { width: '4%' } },
	];

	useEffect(() => {
		const fetchData = async () => {
			try {
				setLocalBrandData(brandsData);
				// Extract brand IDs
				const brandIds = brandsData.map((item) => item.consumer_brand_id);

				// Fetch data from API
				const data = await getBrandStatsAPI(brandIds);

				// Update brandsData immutably
				const updatedBrandData = brandsData.map((item) => {
					const matchedBrand = data.data[item.consumer_brand_id];
					return {
						...item,
						earnings: matchedBrand?.earnings,
						total_views: matchedBrand?.total_views,
						unique_viewers: matchedBrand?.unique_viewers,
						avg_views_per_user: matchedBrand?.avg_views_per_user,
					};
				});
				setLocalBrandData(updatedBrandData);
				// Set stats fetched flag
				setIsStatsFetched(true);
			} catch (error) {
				console.error('Error fetching brand stats:', error);
			}
		};

		if (brandsData.length > 0) {
			fetchData();
		}
	}, [brandsData]); // Ensure brandsData is stable (e.g., from useState or memoized)

	const [isLoading, setIsLoading] = useState(false);
	const getPrefillData = (id: any) => {
		setIsLoading(true);
		associateBrandPrefillDetail(id)
			.then((res) => {
				if (res.code === 200) {
					const item = res.data;
					setEditData({
						brand_id: id,
						brand_handle: item.handle,
						brand_name: item.name,
						cpm: item.cpm,
						socials: item.socials,
						add_user_as_admin: item.emails,
						website: item.website,
						start_date: item.start_date,
						end_date: item.end_date,
					});
				}
			})
			.catch((err) => {
				console.log('err', err);
			})
			.finally(() => setIsLoading(false));
	};

	return (
		<>
			<AddConsumer
				isOpenAddConsumer={isOpenEditConsumer && !isLoading}
				setIsOpenAddConsumer={setIsOpenEditConsumer}
				onResponse={(res) => onResponse(res)}
				editData={editData}
				kind='edit'
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns.map((column) => (
								<th
									key={column.key}
									style={{
										...column.style,
										minWidth: '8px',
										backgroundColor: '#DAF2EE',
									}}
									aria-label={column.action ? 'action-col' : `${column.key}-col`}
									className={classNames('p-3 text-gray-800', {
										'cursor-pointer': column.isSort,
									})}
									scope='col'>
									<div className='d-flex gap-1 align-items-center fw-semibold'>
										{column.tooltipText ? (
											<Tooltips
												title={column.tooltipText}
												placement='top'
												className='mb-3'>
												{column.label}
											</Tooltips>
										) : (
											column.label
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{localBrandData &&
							localBrandData.map((item, index) => (
								<tr
									// eslint-disable-next-line react/no-array-index-key
									key={index}
									className='cursor-pointer'
									onClick={() => {
										window.open(item.link);
									}}>
									<td>
										<div className='align-items-center text- d-flex gap-2'>
											<Avatar
												src={
													getWebpUrlForImage(item.dp) ??
													defaultImg('user')
												}
												size={32}
												placeholder={defaultImg('user')}
												onError={(e) => onImageError(e, 'user')}
											/>
											<div className='d-flex flex-column'>
												<div className='d-flex align-items-center'>
													<span className='text-gray-900 fw-medium me-1 text-overflow-clamp-1'>
														{item.name}
													</span>
													<Icon
														icon='CustomCheckCircle'
														className='flex-shrink-0'
														color='primary'
														size='md'
													/>
												</div>
												<small className='text-gray-600 text-overflow-clamp-1'>
													@{item.handle}
												</small>
											</div>
										</div>
									</td>
									<td>
										{item.status === 'active' ? (
											<span
												className='text-gray-700 fw-medium border-radius-8'
												style={{
													border: '1px solid #C8EBE6',
													backgroundColor: '#DAF2EE',
													padding: '2px 8px',
												}}>
												Active
											</span>
										) : (
											<>-</>
										)}
									</td>
									<td>
										<span className='text-gray-900'>
											{(() => {
												if (!isStatsFetched) {
													return <Skeleton type='text' />;
												}
												if (item?.earnings != null) {
													return `$${item.earnings.toFixed(2)}`;
												}
												return '-';
											})()}
										</span>
									</td>
									<td>
										<span className='text-gray-900'>
											${item?.cpm?.toFixed(2)}
										</span>
									</td>
									<td>
										<span className='text-gray-900'>
											{isStatsFetched ? (
												item.total_views || '-'
											) : (
												<Skeleton type='text' />
											)}
										</span>
									</td>
									<td>
										<span className='text-gray-900'>
											{isStatsFetched ? (
												item.unique_viewers || '-'
											) : (
												<Skeleton type='text' />
											)}
										</span>
									</td>
									<td>
										<span className='text-gray-900'>
											{(() => {
												if (!isStatsFetched)
													return <Skeleton type='text' />;
												return item.avg_views_per_user
													? item.avg_views_per_user.toFixed(2)
													: '-';
											})()}
										</span>
									</td>
									{/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
									<td>
										<SocialDropdownComponent socialData={item.links} />
									</td>
									<td
										aria-label='action-col'
										onClick={(e) => e.stopPropagation()}>
										<Dropdown>
											<DropdownToggle hasIcon={false}>
												<Button
													icon='MoreHoriz'
													color='dark'
													isLight
													rounded={1}
												/>
											</DropdownToggle>
											<DropdownMenu isAlignmentEnd size='sm'>
												<DropdownItem>
													<Button
														isLight
														icon='Edit'
														isDisable={permissionStatuses.editBrand}
														onClick={() => {
															setIsOpenEditConsumer(true);
															// @ts-ignore
															getPrefillData(item.consumer_brand_id);
														}}>
														Edit Brand
														{isLoading && (
															<Spinner isSmall className='ms-2' />
														)}
													</Button>
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</td>{' '}
								</tr>
							))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default BrandsTable;
