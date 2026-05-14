import React, { FC, useState } from 'react';
import classNames from 'classnames';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import YouTubeIcon from '@assets/icons/social-icons/youtube-icon.svg';
import InstagramIcon from '@assets/icons/social-icons/instagram-icon.svg';
import TikTokIcon from '@assets/icons/social-icons/tiktok-icon.svg';
import {
	PaginationConfigDataLogType,
	SIBrandsFilter,
	SISocialsFilter,
} from '@common/partial/DataLogs/type';

const platformIcons: Record<string, string> = {
	youtube: YouTubeIcon,
	instagram: InstagramIcon,
	tiktok: TikTokIcon,
};

interface IFilterPost {
	paginationConfig?: PaginationConfigDataLogType;
	setPaginationConfig?: React.Dispatch<React.SetStateAction<PaginationConfigDataLogType>>;
	brandsAndHandlesData: {
		brands: SIBrandsFilter[];
		socials: SISocialsFilter[];
	};
}

const SocialImportFilter: FC<IFilterPost> = ({
	paginationConfig,
	setPaginationConfig,
	brandsAndHandlesData,
}) => {
	const TABS: {
		[key: string]: 'Brands' | 'Handles';
	} = {
		TAB1: 'Brands',
		TAB2: 'Handles',
	};
	const [activeTab, setActiveTab] = useState(TABS.TAB1);
	const [searchQuery, setSearchQuery] = useState('');

	const handleBrandChange = (brandId: string) => {
		setPaginationConfig?.((prev) => ({
			...prev,
			// eslint-disable-next-line no-nested-ternary
			filter_brand_ids: prev?.filter_brand_ids
				? prev.filter_brand_ids.includes(brandId)
					? prev.filter_brand_ids.filter((id) => id !== brandId)
					: [...prev.filter_brand_ids, brandId]
				: [brandId],
		}));
	};

	const handleHandleChange = (handleId: string) => {
		setPaginationConfig?.((prev) => ({
			...prev,
			// eslint-disable-next-line no-nested-ternary
			filter_social_ids: prev?.filter_social_ids
				? prev.filter_social_ids.includes(handleId)
					? prev.filter_social_ids.filter((id) => id !== handleId)
					: [...prev.filter_social_ids, handleId]
				: [handleId],
		}));
	};

	// Filtered lists based on search query
	const filteredBrands = brandsAndHandlesData?.brands?.filter((brand) =>
		brand.name.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const filteredHandles = brandsAndHandlesData?.socials?.filter((social) =>
		social.handle.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	return (
		<>
			<div className='filter-box-header border-bottom'>
				<span className='small fw-semibold text-gray-800 fs-12px'>Filters</span>
				<Button
					isLink
					className='text-gray-800 p-0 fw-medium fs-12px'
					onClick={() => {
						setActiveTab(TABS.TAB1);
						setPaginationConfig?.((prev) => ({
							...prev,
							filter_brand_ids: [],
							filter_social_ids: [],
						}));
					}}>
					Clear
				</Button>
			</div>
			<div className='filter-box-body w-100'>
				<div
					className='filter-box-left w-25 bg-light-100'
					style={{
						borderRadius: '0px 0px 0px 16px',
					}}>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB1,
						})}
						onClick={() => setActiveTab(TABS.TAB1)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB1}
							<span className='text-gray-600'>
								({paginationConfig?.filter_brand_ids?.length})
							</span>
						</span>
					</Button>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB2,
						})}
						onClick={() => setActiveTab(TABS.TAB2)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB2}
							<span className='text-gray-600'>
								({paginationConfig?.filter_social_ids?.length})
							</span>
						</span>
					</Button>
				</div>
				{activeTab === TABS.TAB1 && (
					<div
						className='filter-box-right w-75 overflow-y-auto'
						style={{ maxHeight: '350px' }}>
						<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
							<InputGroupText className='py-0'>
								<Icon
									className='text-black-50 fs-3'
									icon='Search'
									forceFamily='material'
								/>
							</InputGroupText>
							<Input
								id='searchInput'
								placeholder='Search'
								aria-label='Search'
								aria-describedby='addon1'
								value={searchQuery}
								onChange={(e: any) => setSearchQuery(e.target.value)}
							/>
						</InputGroup>
						{filteredBrands.map((item) => (
							<div className='new-checkbox community' key={item.brand_id}>
								<input
									type='checkbox'
									id={item.brand_id.toString()}
									checked={paginationConfig?.filter_brand_ids?.includes(
										item.brand_id.toString(),
									)}
									onChange={() => handleBrandChange(item.brand_id.toString())}
								/>
								<label
									htmlFor={item.brand_id.toString()}
									className='text-gray-800 fw-medium'>
									<Avatar
										className='me-1 ms-2'
										src={item.logo || defaultImg('community')}
										size={28}
										placeholder={defaultImg('community')}
										onError={(e) => onImageError(e, 'user')}
									/>
									{item.name}
								</label>
							</div>
						))}
					</div>
				)}
				{activeTab === TABS.TAB2 && (
					<div
						className='w-75 p-2 overflow-hidden overflow-y-scroll'
						style={{ maxHeight: '300px' }}>
						<div className='d-flex flex-wrap'>
							{filteredHandles.map((item) => (
								<div
									key={item.social_id}
									className='p-1'
									style={{
										flex: '0 1 auto', // Use the minimum width necessary
									}}>
									{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
									<div
										className={`d-flex gap-2 align-items-center p-1 px-2 bg-gray-100 border cursor-pointer rounded-5 overflow-hidden white-space-nowrap ${
											paginationConfig?.filter_social_ids?.includes(
												item.social_id,
											) && 'border-info bg-info-subtle'
										}`}
										style={{
											minWidth: '100px',
											maxWidth: '100%',
										}}
										onClick={() => handleHandleChange(item.social_id)}>
										<img
											src={platformIcons[item.platform]}
											alt={`${item.handle} Icon`}
											className='w-20px h-20px'
										/>
										<span className='text-gray-800 overflow-hidden text-overflow-ellipsis w-auto white-space-nowrap'>
											@{item.handle}
										</span>
									</div>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</>
	);
};

export default SocialImportFilter;
