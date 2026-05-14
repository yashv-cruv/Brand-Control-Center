import React, { FC, useState, useEffect, useMemo } from 'react';
import classNames from 'classnames';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Checkbox from './Checkbox';
import { IBrand, IBrandCategory } from './type';

interface IBrandDestinationList {
	brands: IBrand[];
	selectedBrands: IBrand[];
	setSelectedBrands?: React.Dispatch<React.SetStateAction<IBrand[]>>;
	source?: 'sponsorship';
}

const createBrandCategories = (brands: IBrand[]): IBrandCategory[] => {
	// Define the type mapping
	const typeMapping: Record<number, string> = {
		1: 'Retail Brands',
		2: 'Consumer Brand',
		3: 'Media',
	};
	const brandCategories: IBrandCategory[] = [];

	// Handle "My Brands" category (brands where isOwner is true)
	const myBrands = brands
		.filter((brand) => brand.is_login_brand)
		.map((brand) => {
			return {
				id: brand.brand_id,
				name: brand.name,
				logo: brand.logo,
				selected: false,
			};
		});

	if (myBrands.length > 0) {
		brandCategories.push({
			category: 'My Brands',
			brands: myBrands,
		});
	}
	// Handle other categories based on type
	const types = Array.from(
		new Set(brands.filter((brand) => !brand.is_login_brand).map((brand) => brand.type)),
	);

	types.forEach((type) => {
		const categoryBrands = brands
			.filter((brand) => brand.type === type && !brand.is_login_brand)
			.map((brand) => {
				return {
					id: brand.brand_id,
					name: brand.name,
					logo: brand.logo,
					selected: false,
				};
			});

		if (categoryBrands.length > 0) {
			brandCategories.push({
				category: typeMapping[type as keyof typeof typeMapping] || `Type ${type}`,
				brands: categoryBrands,
			});
		}
	});

	return brandCategories;
};

const BrandDestinationList: FC<IBrandDestinationList> = ({
	brands,
	selectedBrands,
	setSelectedBrands,
	source,
}) => {
	// Initialize brand categories with selection status from selectedBrands
	const initialBrandCategories = useMemo(() => {
		const categorizedBrands = createBrandCategories(brands);
		// Update the selected state based on selectedBrands prop
		return categorizedBrands.map((category) => ({
			...category,
			brands: category.brands.map((brand) => ({
				...brand,
				selected: selectedBrands.some(
					(selectedBrand) => selectedBrand.brand_id === brand.id,
				),
			})),
		}));
	}, [brands, selectedBrands]);

	const [categories, setCategories] = useState<IBrandCategory[]>(initialBrandCategories);
	const [searchQuery, setSearchQuery] = useState('');

	// Derived states
	const totalBrands = useMemo(
		() => categories.reduce((count, category) => count + category.brands.length, 0),
		[categories],
	);

	const selectedCount = useMemo(
		() =>
			categories.reduce(
				(count, category) =>
					count + category.brands.filter((brand) => brand.selected).length,
				0,
			),
		[categories],
	);

	// Filter brands based on search query
	const filteredCategories = useMemo(() => {
		if (!searchQuery.trim()) return categories;

		return categories
			.map((category) => ({
				...category,
				brands: category.brands.filter((brand) =>
					brand.name.toLowerCase().includes(searchQuery.toLowerCase()),
				),
			}))
			.filter((category) => category.brands.length > 0);
	}, [categories, searchQuery]);

	// Update selected brands when categories change
	useEffect(() => {
		if (setSelectedBrands) {
			const allSelectedBrands = categories
				.flatMap((category) => category.brands)
				.filter((brand) => brand.selected);

			// Convert from category brand format to IBrand format
			const selectedBrandsList = brands.filter((brand) =>
				allSelectedBrands.some((selectedBrand) => selectedBrand.id === brand.brand_id),
			);

			setSelectedBrands(selectedBrandsList);
		}
	}, [categories, brands, setSelectedBrands]);

	// Toggle a brand's selected state
	const toggleBrandById = (brandId: number) => {
		setCategories((prevCategories) => {
			return prevCategories.map((category) => {
				const brandIndex = category.brands.findIndex((brand) => brand.id === brandId);

				if (brandIndex === -1) {
					// Brand not found in this category
					return category;
				}

				// Create a new array of brands with the target brand's selected state toggled
				const updatedBrands = [...category.brands];
				updatedBrands[brandIndex] = {
					...updatedBrands[brandIndex],
					selected: !updatedBrands[brandIndex].selected,
				};

				return {
					...category,
					brands: updatedBrands,
				};
			});
		});
	};

	return (
		<div className='brand-destination-container'>
			<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
				<InputGroupText className='py-0'>
					<Icon className='text-black-50 fs-3' icon='Search' forceFamily='material' />
				</InputGroupText>
				<Input
					id='searchInput'
					placeholder='Search brands'
					aria-label='Search'
					aria-describedby='addon1'
					value={searchQuery}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						setSearchQuery(e.target.value)
					}
				/>
			</InputGroup>

			<div
				className={classNames('brand-list-container', {
					'h-100 overflow-y-auto': source === 'sponsorship',
				})}>
				<div className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom cursor-pointer'>
					<div className='text-gray-700 fw-normal'>
						{selectedCount} of {totalBrands}
					</div>
				</div>

				{filteredCategories.length === 0 && (
					<div className='text-center py-4 text-gray-500'>
						No brands found matching "{searchQuery}"
					</div>
				)}

				{filteredCategories.map((category) => (
					<div key={category.category} className='mb-3'>
						<div className='fw-normal text-gray-700 mt-2 mb-1 px-2'>
							{category.category}
						</div>
						<div className='px-2'>
							{category.brands.map((brand) => (
								<div
									key={brand.id}
									className='d-flex align-items-center py-2 px-1 rounded hover-bg-light cursor-pointer'
									role='button'
									tabIndex={0}
									onKeyDown={() => null}
									onClick={() => toggleBrandById(brand.id)}>
									<Checkbox
										checked={brand.selected}
										onChange={() => toggleBrandById(brand.id)}
										id={`brand-${brand.id}`}
									/>

									<Avatar
										src={brand.logo ?? defaultImg('user')}
										size={24}
										placeholder={defaultImg('user')}
										onError={(e) => onImageError(e, 'user')}
										className='mx-2'
									/>
									<span className='fw-medium text-gray-800'>{brand.name}</span>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default BrandDestinationList;
