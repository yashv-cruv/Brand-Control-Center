'use client';

import React, { ComponentProps, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import classNames from 'classnames';
import Image from 'next/image';
import Button, { IButtonProps } from '@components/bootstrap/Button';
import SearchInput from '@components/forms/SearchInput';
import TikTokIcon from '@assets/icons/social-icons/tiktok-icon.svg';
import YouTubeIcon from '@assets/icons/social-icons/youtube-icon.svg';
import InstagramIcon from '@assets/icons/social-icons/instagram-icon.svg';
import Checks, { IChecksProps } from '@components/bootstrap/forms/Checks';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';

/* Required Format */
/**
 * [
 * 	{
 * 		brand: {
 * 			brandId: number,
 * 			name: string,
 * 			brandType: string,
 * 		},
 * 		socials: [
 * 			{
 * 				socialId: string,
 * 				handle: string,
 * 				platform: string,
 *				disabled: boolean
 * 			}
 * 		]
 * 	}
 * ]
 */

type TPlatform = 'youtube' | 'instagram' | 'tiktok';

type TSocial = {
	socialId: string;
	handle: string;
	platform: TPlatform;
	disabled: boolean;
};

type TSocialData = {
	brand: { brandId: number; logo?: string; name: string; brandType: string };
	socials: TSocial[];
};

interface HandleListProps extends ComponentProps<'div'> {
	query: string;
	socials: TSocialData['socials'];
	totalSocials: number;
	selectedHandles: string[];
	toggleHandle: (socialId: string) => void;
}

interface HandleListItemProps extends IChecksProps {
	id: string;
	icon: string;
	itemTitle: string;
}

interface TabItemProps extends IButtonProps {
	logo?: string;
	text: string;
	active: boolean;
	showLogo?: boolean;
}

interface SocialHandlesSelectorProps {
	headerText?: string;
	data: TSocialData[];
	isLoading?: boolean;
	handlesByBrand: Record<number, string[]>;
	setHandlesByBrand: Dispatch<SetStateAction<Record<number, string[]>>>;
	onCloseFilter: () => void;
}

const PLATFORM_ICONS: Record<TPlatform, string> = {
	youtube: YouTubeIcon,
	instagram: InstagramIcon,
	tiktok: TikTokIcon,
} as const;

const CONTAINER_HEIGHT = '228px' as const;

// Tab Item Component
const TabItem = ({ logo, text, active, showLogo = false, onClick }: TabItemProps) => {
	return (
		<Button
			isLink
			className={classNames(
				'w-100 d-flex align-items-center gap-1 text-start small fw-medium',
				{
					active: Boolean(active),
				},
			)}
			onClick={onClick}>
			{showLogo && (
				<Avatar
					src={logo ?? defaultImg('user')}
					size={26}
					onError={(e) => onImageError(e, 'user')}
				/>
			)}
			<span className='w-100 fw-medium text-gray-800 fs-12px text-overflow-clamp-1 wb-break-all'>
				{text}
			</span>
		</Button>
	);
};

// Handle List Item Component
const HandleListItem = ({
	id,
	icon,
	itemTitle,
	className,
	checked,
	onChange,
}: HandleListItemProps) => {
	return (
		<label
			htmlFor={id}
			className='user-select-none cursor-pointer d-flex align-items-center gap-2 px-2 py-1'>
			<Checks
				id={id}
				className={classNames('w-14px h-14px', className)}
				checked={checked}
				onChange={onChange}
			/>
			<Image src={icon} alt='Social Icon' width={20} height={20} />
			<span className='fs-12px'>{itemTitle}</span>
		</label>
	);
};

// Handle List Component
const HandleList = ({
	query,
	socials,
	totalSocials,
	selectedHandles,
	toggleHandle,
	className,
	style,
}: HandleListProps) => {
	const INNER_CONTAINER_HEIGHT = 'calc(100% - 47px)';

	if (totalSocials === 0) {
		return (
			<div
				className={classNames(
					'w-100 d-flex align-items-center justify-content-center text-gray-600 fw-medium',
					className,
				)}
				style={{ ...style, height: INNER_CONTAINER_HEIGHT }}>
				{query ? 'No results' : 'No Social Handles'}
			</div>
		);
	}

	return (
		<div
			className={classNames('d-flex flex-column align-items-start gap-2', className)}
			style={{
				...style,
				height: INNER_CONTAINER_HEIGHT,
			}}>
			{socials.map((social) => {
				return (
					<HandleListItem
						id={social.socialId}
						itemTitle={social.handle}
						icon={PLATFORM_ICONS[social.platform]}
						checked={selectedHandles.includes(social.socialId)}
						onChange={() => toggleHandle(social.socialId)}
					/>
				);
			})}
		</div>
	);
};

// Manage Social Handles Component
const SocialHandlesSelector = ({
	headerText = '',
	data,
	isLoading = false,
	handlesByBrand,
	setHandlesByBrand,
	onCloseFilter,
}: SocialHandlesSelectorProps) => {
	const [query, setQuery] = useState('');
	const [activeTab, setActiveTab] = useState<number | null>(data[0]?.brand?.brandId ?? null);
	const [draftHandlesByBrand, setDraftHandlesByBrand] = useState<Record<number, string[]>>(
		handlesByBrand ?? {},
	);

	// Tabs based on brands
	const TABS = data.map((item) => item.brand);

	// Find social data for active brand tab
	const findBrandSocial = useMemo(() => {
		if (!data) return null;
		return data.find((item) => item.brand.brandId === activeTab) as TSocialData;
	}, [data, activeTab]);

	// Filter socials based on search query
	const filteredSocials = useMemo(() => {
		if (!findBrandSocial) return [];
		return findBrandSocial.socials.filter((social) =>
			social.handle.toLowerCase().includes(query.toLowerCase()),
		);
	}, [query, findBrandSocial]);

	const currentBrandSelections = draftHandlesByBrand[activeTab!] || [];

	// Toggle handle selection
	const toggleHandle = (socialId: string) => {
		if (!activeTab) return;

		const updatedSelections = { ...draftHandlesByBrand };
		const brandSelections = updatedSelections[activeTab] || [];

		if (brandSelections.includes(socialId)) {
			updatedSelections[activeTab] = brandSelections.filter((id) => id !== socialId);
		} else {
			updatedSelections[activeTab] = [...brandSelections, socialId];
		}

		// Remove brand key if no selections
		if (updatedSelections[activeTab].length === 0) {
			delete updatedSelections[activeTab];
		}
		setDraftHandlesByBrand(updatedSelections);
	};

	const handleApply = (updatedData: Record<number, string[]>) => {
		setHandlesByBrand(updatedData);
		onCloseFilter();
	};

	const handleClear = () => {
		// setDraftHandlesByBrand({});
		// setHandlesByBrand({});
		onCloseFilter();
	};

	const handleTabChange = (tabId: number) => {
		setQuery('');
		setActiveTab(tabId);
	};

	// Collect all selected socialIds across all brands into a single flat array
	const allSelectedSocialIds = Object.values(draftHandlesByBrand).flat();

	return (
		<>
			{headerText && (
				<div className='filter-box-header border-bottom'>
					<span className='small fw-semibold text-gray-800 fs-12px'>{headerText}</span>
					<div className='d-flex align-items-center gap-2'>
						<Button
							className='p-0 fw-medium fs-12px text-primary'
							onClick={() => handleApply(draftHandlesByBrand)}
							isDisable={allSelectedSocialIds.length === 0}
							isLink>
							Apply
						</Button>
						<Button
							className='p-0 fw-medium fs-12px text-gray-800'
							onClick={() => handleClear()}
							isLink>
							Cancel
						</Button>
					</div>
				</div>
			)}
			<div className='filter-box-body w-100'>
				<div
					className='filter-box-left bg-light-100 overflow-y-auto'
					style={{
						width: '30%',
						height: CONTAINER_HEIGHT,
						borderRadius: '0px 0px 0px 12px',
					}}>
					{TABS.map((item) => {
						return (
							<TabItem
								active={activeTab === item.brandId}
								text={item.name}
								logo={item?.logo}
								showLogo
								onClick={() => handleTabChange(item.brandId)}
							/>
						);
					})}
				</div>

				{isLoading ? (
					<div className='filter-box-right w-75 d-flex justify-content-center align-items-center'>
						<span>Loading...</span>
					</div>
				) : (
					<div
						className='filter-box-right w-75 padding-top-12 padding-bottom-12'
						style={{ maxHeight: CONTAINER_HEIGHT, width: '400px' }}>
						<SearchInput
							id='social-handles-search'
							value={query}
							onChange={setQuery}
							placeholder='Search'
						/>
						<HandleList
							className='margin-top-12 overflow-y-auto'
							query={query}
							socials={filteredSocials}
							totalSocials={filteredSocials.length}
							selectedHandles={currentBrandSelections}
							toggleHandle={toggleHandle}
						/>
					</div>
				)}
			</div>
		</>
	);
};

export default SocialHandlesSelector;
