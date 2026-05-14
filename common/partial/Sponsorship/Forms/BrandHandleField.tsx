'use client';

import React, { memo, ReactNode, useCallback, useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import { FormikProps } from 'formik';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Avatar from '@components/Avatar';
import { searchBrandsAPI } from '@lib/api/brandsConsumer';
import Spinner from '@components/bootstrap/Spinner';
import PlaceholderImage from '@components/extras/PlaceholderImage';
import { onImageError } from '@common/function/onImageError';
import useEventOutside from '@hooks/useEventOutside';
import { COLORS } from '@styles/colors';
import { getAssociateBrandsAPI } from '@lib/api/consumerBrand';
import Tooltips from '@components/bootstrap/Tooltips';

type TBrand = {
	brand_id: number;
	nickname: string;
	name: string;
	logo: string;
};

interface IProps {
	formik: FormikProps<{ [key: string]: any }>;
	fieldName: string;
	mode: 'Add' | 'Edit';
	selectedBrand: TBrand | null;
	onSelectBrand: (brand: TBrand | null) => void;
	brandScope?: 'All' | 'Consumer Brands';
	disabled?: boolean;
}

const useStyle = createUseStyles({
	listItem: {
		transition: 'background-color 0.2s ease-in-out',

		'&[aria-selected="true"]': {
			backgroundColor: COLORS.blue600,
		},

		'&:hover': {
			backgroundColor: COLORS.blue300,
		},
	},
});

// const CtaButton = memo(() => (
// 	<div className='w-100 p-1 border-top px-3 py-2'>
// 		<p className='mb-0 fs-10px'>Couldn't find what you were looking for?</p>
// 		<Button
// 			isLight
// 			rounded={1}
// 			className='w-100 d-flex align-items-center border-0 gap-2 p-0 py-1'>
// 			<div className='align-items-center bg-primary-subtle border-radius-10 d-flex p-1'>
// 				<Icon icon='Add' color='primary' size='lg' className='fs-3' />
// 			</div>
// 			New brand
// 		</Button>
// 	</div>
// ));

const ListItem = memo(
	({
		logo,
		name,
		nickname,
		isSelected,
		onSelect,
	}: Pick<TBrand, 'logo' | 'name' | 'nickname'> & {
		isSelected: boolean;
		onSelect: () => void;
	}) => {
		const classes = useStyle();
		return (
			// eslint-disable-next-line jsx-a11y/no-static-element-interactions
			<div
				className={classNames(
					'd-flex align-items-center gap-2 px-2 py-1 cursor-pointer border-radius-8',
					classes.listItem,
				)}
				aria-selected={isSelected}
				onKeyDown={() => null}
				onClick={() => onSelect()}>
				<Avatar
					src={logo ?? PlaceholderImage}
					size={32}
					onError={(e) => onImageError(e, 'user')}
				/>
				<div className='align-items-start d-flex flex-column'>
					<p className='mb-0 fs-12px fw-semibold text-gray-900'>
						{name} <Icon icon='Verified' size='sm' color='primary' />
					</p>
					<span className='fs-12px text-gray-600'>{nickname}</span>
				</div>
			</div>
		);
	},
);

const ListComponent = ({
	isFetching,
	brands,
	selectedBrand,
	onSelect,
}: {
	isFetching: boolean;
	brands: TBrand[];
	selectedBrand: TBrand | null;
	onSelect: (brand: TBrand) => void;
}) => {
	if (isFetching) {
		return (
			<div className='h-100 d-flex flex-fill align-items-center justify-content-center gap-2'>
				<Spinner isSmall color='primary' />
				<span className='text-gray-600 fw-medium'>Fetching brands...</span>
			</div>
		);
	}

	if (!isFetching && brands.length === 0) {
		return (
			<div className='h-100 d-flex flex-fill flex-column align-items-center justify-content-center gap-2'>
				<div className='d-flex flex-fill align-items-center'>
					<span className='text-gray-600 fw-medium'>No Brands Found</span>
				</div>
				{/* <CtaButton /> */}
			</div>
		);
	}

	return (
		<div className='h-100 d-flex flex-column gap-2 overflow-y-auto p-1'>
			{brands.map((brand) => (
				<ListItem
					key={brand.brand_id}
					logo={brand.logo}
					name={brand.name}
					nickname={brand.nickname}
					isSelected={brand.brand_id === (selectedBrand && selectedBrand?.brand_id)}
					onSelect={() => onSelect(brand)}
				/>
			))}
		</div>
	);
};

const DrodownLayout = memo(({ children }: { children: ReactNode }) => {
	return (
		<div
			className='position-absolute w-100 border mt-1 rounded-1 bg-body shadow-sm z-1 p-2'
			style={{ height: '300px' }}>
			{children}
		</div>
	);
});

const BrandHandleField: React.FC<IProps> = ({
	fieldName,
	formik,
	selectedBrand,
	mode,
	onSelectBrand,
	brandScope = 'All',
	disabled,
}) => {
	const [searchTerm, setSearchTerm] = useState('');
	const [isFetching, setIsFetching] = useState(true);
	const [brands, setBrands] = useState<TBrand[]>([]);
	const [openDropdown, setOpenDropdown] = useState(false);

	const dropdownRef = useRef(null);

	const brandResponseMapping = (items: Record<string, any>[]) => {
		if (!items || items.length === 0) return [];

		return items.map((item) => {
			if (brandScope === 'Consumer Brands') {
				return {
					brand_id: item?.consumer_brand_id,
					name: item?.name,
					nickname: item?.handle,
					logo: item?.dp,
				};
			}
			return {
				brand_id: item?.brand_id,
				name: item?.name,
				nickname: item?.nickname,
				logo: item?.logo,
			};
		});
	};

	const fetchBrandList = (handle: string) => {
		if (!handle || handle.trim() === '' || handle.length <= 2) return;

		if (!openDropdown) {
			setOpenDropdown(true);
		}

		setIsFetching(true);

		if (brandScope === 'Consumer Brands') {
			getAssociateBrandsAPI({ limit: 1000, page_no: 1, query_string: handle })
				.then(({ code, data }) => {
					if (code !== 200) {
						setBrands([]);
						return;
					}

					setBrands(brandResponseMapping(data.brands));
				})
				.catch((error) => {
					setBrands([]);
					console.log('Failed to fetch consumer brands list::', error);
				})
				.finally(() => {
					setIsFetching(false);
				});
			return;
		}

		searchBrandsAPI({ params: { query_string: handle } })
			.then(({ code, data }) => {
				if (code !== 200) {
					setBrands([]);
					return;
				}

				setBrands(brandResponseMapping(data));
			})
			.catch((error) => {
				console.log('Failed to fetch brands list::', error);
			})
			.finally(() => {
				setIsFetching(false);
			});
	};

	const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = event.target;
		setSearchTerm(value);

		// const noMultipleSpaces = !/\s{2,}/.test(value);

		if (value.trim() === '') {
			setOpenDropdown(false);
			return;
		}

		// set error
		// if (!noLeadingTrailingSpaces || !noMultipleSpaces) {
		// 	formik.setFieldError(
		// 		FIELD_KEY,
		// 		'Brand handle should not contain spaces before or after letters, and no multiple spaces between words.',
		// 	);
		// 	setOpenDropdown(false);
		// 	return;
		// }

		setIsFetching(true);
	};

	const handleBrandSelect = (brand: TBrand) => {
		onSelectBrand(brand);
		setOpenDropdown(false);
	};

	const closeMenu = useCallback(() => {
		if (openDropdown !== null && !!setOpenDropdown) {
			setOpenDropdown(false);
			// setShowSubmenu(null);
		}
	}, [setOpenDropdown, openDropdown]);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Backspace' && mode === 'Add' && selectedBrand) {
			onSelectBrand(null);
			setSearchTerm('');
		}
	};

	// Hooks
	useDebounce(() => fetchBrandList(searchTerm), 500, [searchTerm]);
	useEventOutside(dropdownRef, 'mousedown', closeMenu);

	return (
		<div className='col-12 position-relative' ref={dropdownRef}>
			<FormGroup
				label='Sponsoring Brand'
				tooltipText='Attach the sponsoring brand to activate sponsorship.'
				isRequired>
				<InputGroup>
					<InputGroupText id='addon1'>
						<Icon icon='Search' className='text-body-tertiary fs-4' size='lg' />
					</InputGroupText>
					{selectedBrand ? (
						<div
							className={classNames('form-control d-flex align-items-center gap-1', {
								'is-disabled bg-gray-200': disabled,
							})}>
							<span className='d-flex align-items-center gap-1 flex-grow-1 overflow-hidden'>
								<span className='text-truncate'>{selectedBrand.name}</span>
								<Icon
									icon='Verified'
									size='sm'
									color='primary'
									className='flex-shrink-0'
								/>
							</span>
							{!disabled && (
								<Tooltips title='Remove Brand' className='my-2'>
									<Icon
										icon='Close'
										size='sm'
										className='cursor-pointer flex-shrink-0 text-body-tertiary'
										onClick={() => onSelectBrand(null)}
									/>
								</Tooltips>
							)}
						</div>
					) : (
						<Input
							id={fieldName}
							onChange={handleSearch}
							onBlur={formik.handleBlur}
							value={searchTerm}
							isValid={
								Boolean(formik.touched[fieldName]) && !formik.errors[fieldName]
							}
							isTouched={Boolean(formik.touched[fieldName])}
							invalidFeedback={formik.errors[fieldName] as string}
							onKeyDown={(event) => {
								handleKeyDown(event);
							}}
							placeholder='Search Brand'
							readOnly={mode === 'Edit'}
							disabled={disabled}
						/>
					)}
				</InputGroup>
			</FormGroup>

			{openDropdown && (
				<DrodownLayout>
					<ListComponent
						isFetching={isFetching}
						brands={brands}
						onSelect={handleBrandSelect}
						selectedBrand={selectedBrand}
					/>
				</DrodownLayout>
			)}
		</div>
	);
};

export { BrandHandleField };
