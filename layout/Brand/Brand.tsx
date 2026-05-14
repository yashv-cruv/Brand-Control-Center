import React, { FC, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import Button from '@components/bootstrap/Button';
import CreateBrand from '@common/partial/CreateBrand/Modal';
import { /* brandSwitchAPI, */ getUsersBrand } from '@lib/api/onbording';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { /* login, */ logout } from '@common/auth';
import { useRouter } from 'next/router';

interface IBrandProps {
	asideStatus: boolean;
	setAsideStatus(...args: unknown[]): unknown;
}

interface IBrand {
	brand_id: number;
	name: string;
	subdomain: string;
	logo: string;
	ingestion: object;
	brand_type: string;
	api_key: string;
	test_api_key: string;
	integrations?: {
		white_label?: {
			allowed_domains?: string[];
		};
	};
}

const Brand: FC<IBrandProps> = ({ asideStatus, setAsideStatus }) => {
	const router = useRouter();
	const { brand: currentBrand } = useOptionsStore();
	const dropdownRef = useRef(null);

	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [brandsList, setBrandsList] = useState<IBrand[]>([]);
	const [isFetching, setIsFetching] = useState(false);
	const [activeBrandId, setActiveBrandId] = useState<number | null>(
		currentBrand?.brand_id || null,
	);
	const [currentProcessingId, setCurrentProcessingId] = useState(NaN);
	const [hasMoreBrands, setHasMoreBrands] = useState(true);
	const [currentPage, setCurrentPage] = useState(1);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const BRANDS_PER_PAGE = 50;
	// const { triggerActionAcrossTabs } = useTabSynchronization('brand_switch');

	// State for managing search
	const [searchTerm, setSearchTerm] = useState('');
	const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

	// Function to fetch brands using the API
	const fetchBrands = async (search?: string, page: number = 1, append: boolean = false) => {
		if (page === 1) {
			setIsFetching(true);
		} else {
			setIsLoadingMore(true);
		}

		try {
			const response = await getUsersBrand(page, BRANDS_PER_PAGE, search);

			if (response.data) {
				if (append) {
					setBrandsList((prev) => [...prev, ...response.data]);
				} else {
					setBrandsList(response.data);
					setCurrentPage(1);
				}

				// Check if we've reached the end of pagination
				if (!response.data.length || response.data.length < BRANDS_PER_PAGE) {
					setHasMoreBrands(false);
				} else {
					setHasMoreBrands(true);
				}
			}
		} catch (error) {
			console.error('Error fetching brands:', error);
			if (!append) {
				setBrandsList([]);
			}

			if (!currentBrand || Object.keys(currentBrand).length === 0) {
				await logout();
			}
		} finally {
			setIsFetching(false);
			setIsLoadingMore(false);
		}
	};

	// Function to load more brands (next page)
	const loadMoreBrands = () => {
		if (!isLoadingMore && hasMoreBrands) {
			const nextPage = currentPage + 1;
			setCurrentPage(nextPage);
			fetchBrands(searchTerm, nextPage, true);
		}
	};

	// Handle search with debounce
	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);

		// Clear any existing timeout
		if (searchTimeout) {
			clearTimeout(searchTimeout);
		}

		// Reset pagination state when search changes
		setHasMoreBrands(true);

		// Set new timeout for debounce
		const newTimeout = setTimeout(() => {
			fetchBrands(value, 1, false);
		}, 300);

		setSearchTimeout(newTimeout);
	};

	// open and close dropdown
	const [isDropdownOpen, setDropdownOpen] = useState(false);
	const toggleDropdown = () => {
		setDropdownOpen((prev) => !prev);

		// If opening dropdown, refresh brands list and reset pagination
		if (!isDropdownOpen) {
			setCurrentPage(1);
			setHasMoreBrands(true);
			fetchBrands(searchTerm, 1, false);
		}
	};

	const handleClickOutside = (event: any) => {
		// @ts-ignore
		if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
			setDropdownOpen(false);
		}
	};

	// Brand will be auto switch from the autobrand switch logic from "_app.tsx" file
	const handleBrandUpdate = (item: Record<string, any>) => {
		if (currentProcessingId) return;
		try {
			const brand = item?.brands?.[0] || item;
			setCurrentProcessingId(brand?.brand_id);
			setActiveBrandId(brand.brand_id);
			router.push({ pathname: `/${brand.brand_id}/` }).finally(() => {
				setCurrentProcessingId(NaN);
			});
		} catch (error) {
			console.log('Error in handleBrandUpdate function');
		}
	};

	// handle switch brand
	// const handleBrandUpdate = async (item: any, isRegistration: boolean = false) => {
	// 	if (currentProcessingId) return;
	// 	try {
	// 		const brand = item?.brands?.[0] || item;
	// 		setCurrentProcessingId(brand?.brand_id);

	// 		// const selectedBrandString = localStorage.getItem('selectedBrand');
	// 		// if (selectedBrandString) {
	// 		// 	const selectedBrand = JSON.parse(selectedBrandString);
	// 		// 	selectedBrand.name = brand.name;
	// 		// 	localStorage.setItem('selectedBrand', JSON.stringify(selectedBrand));
	// 		// }
	// 		// updateSelectedBrand();
	// 		const payload = { brand_id: brand.brand_id };
	// 		const oldAccessToken = user?.access_token || '';

	// 		const apiCall = isRegistration
	// 			? Promise.resolve(item)
	// 			: brandSwitchAPI(payload, oldAccessToken);

	// 		const res: any = await apiCall;

	// 		const primaryBrand = res.data?.brands[0] || item.brands[0];
	// 		const primaryUser = {
	// 			user_id: res.data?.user_id || item.user_id,
	// 			email: res.data?.email || item.email,
	// 			is_email_verified: res.data?.is_email_verified || item.is_email_verified,
	// 			access_token: res.token || item.token,
	// 		};
	// 		setActiveBrandId(primaryBrand.brand_id);
	// 		await login({ brand: primaryBrand, user: primaryUser });

	// 		setDropdownOpen(false);
	// 		setCurrentProcessingId(NaN);
	// 	} catch (err) {
	// 		console.error('Error updating brand:', err);
	// 	}
	// };

	const hanldeSwitchBrand = (item: any) => handleBrandUpdate(item);
	// const handleRegistration = async (item: any) => handleBrandUpdate(item, true);
	const handleRegistration = async (item: any) => handleBrandUpdate(item);

	// Handle modal closing and refresh brands if needed
	const handleModalClose = (created: boolean) => {
		setModalStatus(false);
		if (created) {
			// Reset pagination state and fetch first page
			setCurrentPage(1);
			setHasMoreBrands(true);
			fetchBrands(searchTerm, 1, false);
		}
	};

	// // Fetch brands when component mounts
	// useEffect(() => {
	// 	fetchBrands();

	// 	// Cleanup function for any pending timeouts
	// 	return () => {
	// 		if (searchTimeout) {
	// 			clearTimeout(searchTimeout);
	// 		}
	// 	};
	// 	// eslint-disable-next-line react-hooks/exhaustive-deps
	// }, []);

	useEffect(() => {
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	return (
		<>
			<CreateBrand
				isOpen={modalStatus}
				setIsOpen={handleModalClose}
				selectNewlyCreatedBrand={handleRegistration}
			/>

			<div className='brand position-relative'>
				<div className='brand-logo'>
					<div className='brand-title'>
						<Button isLink className='p-0 text-white' onClick={toggleDropdown}>
							<div
								className='d-flex align-items-center gap-3 cursor-pointer'
								style={{
									width: '145px',
								}}>
								<Avatar
									className='flex-shrink-0'
									src={getWebpUrlForImage(currentBrand?.logo) ?? PlaceholderImg}
									size={34}
									placeholder={PlaceholderImg}
									onError={(e) => onImageError(e, 'user')}
								/>
								<span className='text-truncate fs-5' title={currentBrand?.name}>
									{currentBrand?.name}
								</span>
							</div>
						</Button>
					</div>
					{isDropdownOpen && (
						<div
							className='brand-dropdown bg-white position-absolute'
							ref={dropdownRef}>
							<div className='position-relative'>
								<div className='brand-dropdown-header'>
									<p className='text-gray-800 fw-medium'>Switch to brand</p>
									<FormGroup>
										<InputGroup>
											<InputGroupText id='addon1' className='py-1 px-2'>
												<Icon
													icon='Search'
													className='text-body-tertiary'
													size='lg'
												/>
											</InputGroupText>
											<Input
												autoFocus
												type='search'
												id='username'
												placeholder='Search'
												autoComplete='off'
												value={searchTerm}
												onChange={handleSearchChange}
											/>
										</InputGroup>
									</FormGroup>
								</div>
								{isFetching ? (
									<div className='text-center p-3'>
										<div
											className='spinner-border spinner-border-sm text-primary'
											role='status'>
											<span className='visually-hidden'>Loading...</span>
										</div>
									</div>
								) : (
									<>
										<div
											className='brand-dropdown-list'
											onScroll={(e) => {
												// Detect when user scrolls to bottom of the list
												const { scrollTop, clientHeight, scrollHeight } =
													e.currentTarget;
												if (
													scrollTop + clientHeight >= scrollHeight - 20 &&
													!isLoadingMore &&
													hasMoreBrands
												) {
													loadMoreBrands();
												}
											}}>
											{brandsList?.map((item: IBrand) => (
												<div
													key={item.brand_id}
													onKeyDown={(event) => {
														if (event.key === 'Enter') {
															hanldeSwitchBrand(item);
														}
													}}
													role='button'
													tabIndex={0}
													className={classNames(
														'brand-dropdown-item d-flex align-items-center border-radius-8',
														{
															'bg-l10-info text-primary':
																activeBrandId === item.brand_id,
														},
													)}
													onClick={() => hanldeSwitchBrand(item)}>
													<Avatar
														className='flex-shrink-0'
														src={
															getWebpUrlForImage(item.logo) ??
															PlaceholderImg
														}
														size={24}
														placeholder={PlaceholderImg}
														onError={(e) => onImageError(e, 'user')}
													/>
													<span className='align-items-center d-flex fw-medium justify-content-between ms-2 text-capitalize text-gray-800 text-truncate w-100'>
														<span className='text-truncate'>
															{item.name}
														</span>
														{activeBrandId === item.brand_id && (
															<Icon
																icon='CheckCircle'
																size='lg'
																className='text-gray-600 flex-shrink-0'
															/>
														)}
													</span>
												</div>
											))}

											{isLoadingMore && (
												<div className='text-center py-2'>
													<div
														className='spinner-border spinner-border-sm text-primary'
														role='status'>
														<span className='visually-hidden'>
															Loading more...
														</span>
													</div>
												</div>
											)}
										</div>
										{brandsList.length === 0 && !isLoadingMore && (
											<p className='text-gray-800 fw-medium p-3 mb-0'>
												{searchTerm
													? `No brands found matching "${searchTerm}"`
													: 'No brands found'}
											</p>
										)}
									</>
								)}
								<Button
									rounded={0}
									className='brand-dropdown-button bg-white text-gray-800 fw-medium'
									onClick={() => {
										if (currentProcessingId) return;
										setModalStatus(true);
									}}>
									<Icon icon='AddCircle' color='primary' className='fs-2' />{' '}
									Create a brand
								</Button>
							</div>
						</div>
					)}
				</div>

				<button
					type='button'
					className='btn brand-aside-toggle'
					aria-label='Toggle Aside'
					onClick={() => setAsideStatus(!asideStatus)}>
					<Icon icon='FirstPage' className='brand-aside-toggle-close' />
					<Icon icon='LastPage' className='brand-aside-toggle-open' />
				</button>
			</div>
		</>
	);
};
Brand.propTypes = {
	asideStatus: PropTypes.bool.isRequired,
	setAsideStatus: PropTypes.func.isRequired,
};

export default Brand;
