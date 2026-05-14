'use client';

import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { getAssociateBrandsAPI } from '@lib/api/consumerBrand';
import Card from '@components/bootstrap/Card';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import { BrandDropdown } from './BrandDropdown';
import { CommunityGroupDropdown } from './CommunityGroupDropdown';
import { PlacementData } from '../types';

type TOnChange = {
	community_ids?: string[];
	community_loop_ids?: {
		loop_id: string;
		community_id: string;
	}[];
	placement_brand_ids?: number[];
};

interface IfilterBarProps {
	feedType: string; // 'brand_feed' | 'community_feed' | 'group_feed'
	initialFeedType: string;
	onChange: (arg: TOnChange) => void;
	error?: string | null;
	setError?: (error: string | null) => void;
	placementData: PlacementData | null;
	isRetailBrand: boolean;
}

interface RespData {
	name: string;
	dp: string;
	consumer_brand_id: number;
}

interface Option {
	label: string;
	value: string | number;
	avatar: string;
}

const FilterBarLayout = ({ children }: { children: ReactNode }) => {
	return (
		<Card className='p-3 rounded-1'>
			<div className='row flex-fill'>{children}</div>
		</Card>
	);
};

const parseDropdownData = (list: RespData[]) => {
	if (!list || list.length === 0) return [];
	return list.map((item) => ({
		label: item.name,
		value: item.consumer_brand_id,
		avatar: item.dp,
	}));
};

const formatBrandOptions = (brands: PlacementData['placement_brands'] = []) => {
	if (!brands?.length) return [];
	return brands.map((brand) => ({
		label: brand.name,
		value: brand.brand_seq_id,
		avatar: brand.dp,
	}));
};

export const FilterBar: React.FC<IfilterBarProps> = ({
	feedType,
	initialFeedType,
	onChange,
	error,
	setError,
	placementData,
	isRetailBrand,
}) => {
	const brand = useOptionsStore((state) => state.brand);
	const [brandsData, setBrandsData] = useState<{ brands: Option[]; count: number }>({
		brands: [],
		count: 0,
	});
	const [selectedBrands, setSelectedBrands] = useState<Option[]>(
		formatBrandOptions(placementData?.placement_brands),
	);
	const fetchingBrands = useRef(true);

	const getAssociateBrands = () => {
		if (feedType !== 'brand') return;
		getAssociateBrandsAPI({ limit: 500, page_no: 1 })
			.then(({ code, data }) => {
				if (code === 200) {
					const parsedData: Option[] = parseDropdownData(data?.brands || []);
					setBrandsData({ brands: parsedData, count: data.total_data });

					// Handle brand selection when feed type just switched to 'brand'
					if (initialFeedType !== 'brand') {
						const myBrand: Option | null = brand
							? {
									label: brand.name ?? '',
									value: brand.brand_id ?? 0,
									avatar: brand.logo ?? '',
								}
							: null;
						const allBrands = myBrand ? [myBrand, ...parsedData] : parsedData;
						setSelectedBrands(allBrands);
						onChange({
							placement_brand_ids: allBrands.map((item) => item.value as number),
						});
						return;
					}

					// Handle brand selection when placement data has no selected brands
					if (placementData?.placement_brand_ids?.length === 0 && brand) {
						// Create a brand option object for the current brand
						const myBrand: Option = {
							label: brand?.name,
							value: brand?.brand_id,
							avatar: brand?.logo,
						};
						const allBrands = [myBrand, ...parsedData];
						setSelectedBrands(allBrands);
						onChange({
							placement_brand_ids: allBrands.map((item) => item.value as number),
						});
					}
				}
			})
			.catch(() => {
				setBrandsData({ brands: [], count: 0 });
				// console.log('Failed to fetch associated brands list::', err);
			})
			.finally(() => {
				fetchingBrands.current = false;
			});
	};

	useEffect(() => {
		getAssociateBrands();

		return () => {
			setBrandsData({ brands: [], count: 0 });
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [feedType]);

	useEffect(() => {
		setError?.(selectedBrands.length > 0 ? null : 'Required Field');
	}, [selectedBrands, setError]);

	// Brand dropdown will appear for RMN brand only
	if (feedType === 'brand' && !isRetailBrand) {
		return null;
	}

	if (feedType === 'brand') {
		return (
			<FilterBarLayout>
				<div className='col-12 col-md-6 col-xxl-4'>
					<BrandDropdown
						items={brandsData.brands}
						totalCount={brandsData.count + 1}
						selected={selectedBrands}
						onChange={(selected) => {
							setSelectedBrands(selected);
							const updatedList = selected.map((item) => item.value);
							onChange({ placement_brand_ids: updatedList as number[] });
						}}
						isLoading={fetchingBrands.current}
						invalidFeedback={error}
						disabled={isReadOnlyField('onsite')}
					/>
				</div>
			</FilterBarLayout>
		);
	}

	return (
		<FilterBarLayout>
			<CommunityGroupDropdown
				placementData={placementData}
				feedType={feedType}
				onChange={onChange}
				setError={(message) => setError?.(message)}
				disabled={isReadOnlyField('onsite')}
			/>
		</FilterBarLayout>
	);
};
