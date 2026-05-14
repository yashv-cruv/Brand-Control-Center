import { FC, useEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import { onImageError } from '@common/function/onImageError';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { useOptionsStore } from '@providers/store';
import { brandSwitchAPI, getUsersBrand } from '@lib/api/onbording';
// import { updateSelectedBrand } from '@common/function/brandUpdate';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { login, updateLastAuthChangeTime } from '@common/auth';
import CreateBrandModel from '../CreateBrand/Modal';
// import { useTabSynchronization } from '../../../hooks/useTabSynchronization';

interface IChooseBrand {
	authToken: string;
	onTryDifferentEmail: () => void;
}

const useStyles = createUseStyles({
	cardWrap: {
		maxWidth: '584px',
		padding: '53px 40px 40px',
	},

	// Media query for mobile view
	'@media (max-width: 576px)': {
		cardWrap: {
			padding: '24px 16px',
			marginTop: '40px',
		},
	},
});

interface Brand {
	brand_id: number;
	name: string;
	subdomain: string;
	communities: number;
	logo: string;
	ingestion: object;
	communities_count: number;
}

const ChooseBrand: FC<IChooseBrand> = ({ authToken, onTryDifferentEmail }) => {
	const { setBrand } = useOptionsStore();
	const classes = useStyles();

	const [currentProcessingId, setCurrentProcessingId] = useState<number>(NaN);
	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [searchTerm, setSearchTerm] = useState(''); // State for search term
	const [brands, setBrandsList] = useState<Brand[]>([]); // State for brands list
	const [isFetching, setIsFetching] = useState(true); // State for loading indicator during API fetch
	const [hasMoreBrands, setHasMoreBrands] = useState(true); // Whether there are more brands to load
	const [currentPage, setCurrentPage] = useState(1); // Current page number
	const [isLoadingMore, setIsLoadingMore] = useState(false); // Loading state for pagination
	const BRANDS_PER_PAGE = 50; // Number of brands to fetch per page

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

	// State to store debounce timeout
	const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

	// Handle search input change with debounce
	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);

		// Clear any existing timeout
		if (searchTimeout) {
			clearTimeout(searchTimeout);
		}

		// Set new timeout for debounce
		const newTimeout = setTimeout(() => {
			fetchBrands(value);
		}, 300);

		setSearchTimeout(newTimeout);
	};

	const loginIntoDashboard = async (data: any, token: string) => {
		if (Object.keys(data).length === 0) return;
		const primaryBrand = data.brands[0];

		updateLastAuthChangeTime();
		await login({
			brand: primaryBrand,
			user: {
				user_id: data.user_id,
				email: data.email,
				is_email_verified: data.is_email_verified,
				access_token: token,
			},
		});
	};

	// Update the selectBrand function in ChooseBrand.tsx
	const selectBrand = (item: Brand) => {
		setCurrentProcessingId(item.brand_id);
		const payload = {
			brand_id: item.brand_id,
		};
		brandSwitchAPI(payload, authToken)
			.then(async (res: any) => {
				try {
					loginIntoDashboard(res.data, res.token);
				} catch (error) {
					console.error('Error during brand selection process:', error);
					setCurrentProcessingId(NaN);
				}
			})
			.catch((error) => console.error('Error switching brand:', error))
			.finally(() => setCurrentProcessingId(NaN));
	};

	// Handle brand creation modal close event
	const handleModalClose = (created: boolean) => {
		setModalStatus(false);
		// Refresh brands list if a new brand was created
		if (created) {
			// Reset pagination state and fetch first page
			setCurrentPage(1);
			setHasMoreBrands(true);
			fetchBrands(searchTerm, 1, false);
		}
	};

	useEffect(() => {
		fetchBrands();
		return () => {
			setBrandsList([]);
			if (searchTimeout) {
				clearTimeout(searchTimeout);
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<CreateBrandModel
				authToken={authToken}
				isOpen={modalStatus}
				setIsOpen={handleModalClose}
				selectNewlyCreatedBrand={(item) => {
					loginIntoDashboard(item, item?.token || '');
				}}
			/>
			<form className='m-sm-auto'>
				<Card className={classes.cardWrap}>
					<div className='row g-4'>
						<div className='col-lg-12 text-center mb-4'>
							<h5 className='fw-semibold'>Welcome Back!</h5>
							{isFetching && <p>Loading your brands...</p>}
							{!isFetching && brands.length === 0 && (
								<p>Your email is not associated with any brands</p>
							)}
							{!isFetching && brands.length > 0 && (
								<p>Choose a brand below to get back to your communities</p>
							)}
						</div>
						{(brands.length > 0 || isFetching || searchTerm.trim() !== '') && (
							<div className='col-12 mb-3'>
								<FormGroup>
									<InputGroup>
										<InputGroupText id='addon1' className='py-1 px-2'>
											<Icon
												icon='Search'
												className='text-body-tertiary fs-3'
											/>
										</InputGroupText>
										<Input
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
						)}

						{(() => {
							if (isFetching) {
								return (
									<div className='col-12 text-center'>
										<Spinner />
									</div>
								);
							}

							if (brands.length > 0) {
								return (
									<div
										className='col-12 choose-brand-wrap'
										onScroll={(e) => {
											// Detect when user scrolls to bottom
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
										{brands?.map((item: Brand) => (
											<div
												onClick={() => {
													if (currentProcessingId) return;
													selectBrand(item);
												}}
												onKeyDown={(event) => {
													if (currentProcessingId) return;
													if (
														event.key === 'Enter' ||
														event.key === ' '
													) {
														selectBrand(item);
													}
												}}
												role='button'
												tabIndex={0}
												key={item.brand_id}
												className='choose-brand-card d-flex align-items-center justify-content-between'>
												<div className='choose-brand-col d-flex align-items-center'>
													<Avatar
														src={
															getWebpUrlForImage(item.logo) ??
															PlaceholderImg
														}
														size={40}
														placeholder={PlaceholderImg}
														onError={(e) => onImageError(e, 'user')}
													/>
													<div>
														<h6 className='h6 text-capitalize fw-semibold'>
															{item.name}
														</h6>
														<p className='m-0'>
															{item.communities_count}{' '}
															Communities{' '}
														</p>
													</div>
												</div>
												<div>
													{currentProcessingId === item.brand_id ? (
														<Spinner isSmall inButton />
													) : (
														<Icon icon='ArrowForwardIos' color='dark' />
													)}
												</div>
											</div>
										))}

										{isLoadingMore && (
											<div className='text-center py-2'>
												<Spinner isSmall />
											</div>
										)}
									</div>
								);
							}

							if (searchTerm) {
								return (
									<p className='text-gray-800 fw-medium p-3 mb-0 text-center'>
										No brands found matching "{searchTerm}"
									</p>
								);
							}

							return null;
						})()}

						<div className='col-12 mb-4 mt-0'>
							<div className='d-flex justify-content-between align-items-center border-light-200 border-radius-12 gap-2 p-3 bg-gray-100'>
								<p className='mb-0'>Want to use Genuin with a different brand?</p>
								<Button
									onClick={() => setModalStatus(true)}
									color='dark'
									className='whitespace-nowrap h-36px'>
									Create another brand
								</Button>
							</div>
						</div>

						<div className='text-center'>
							<p className='m-0'>
								Not seeing your brand? &nbsp;
								<Button
									isLink
									color='primary'
									className='bg-transparent p-0'
									onClick={() => {
										setBrand();
										setBrandsList([]);
										onTryDifferentEmail();
									}}>
									Try a different email address
								</Button>
							</p>
						</div>
					</div>
				</Card>
			</form>
		</>
	);
};

export default ChooseBrand;
