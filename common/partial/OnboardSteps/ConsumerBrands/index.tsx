import { FC, useCallback, useEffect, useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Card, {
	CardActions,
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import Alert from '@components/bootstrap/Alert';
import { getAssociateBrandsAPI, TGetAssociateBrandsApiPayload } from '@lib/api/consumerBrand';
import showNotification from '@components/extras/showNotification';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import SearchInput from '@components/forms/SearchInput';
import PaginationButtons from '@components/PaginationButtons';
import NoResultsState from '@common/partial/CommonNoResult';
import { hasPermission } from '@common/function/permissionUtils';
import AddConsumer from './AddConsumerModal';
import BrandsTable from '../../Manage/Brands/BrandsTable';
import { debounce } from '../../../../helpers/helpers';
import { BrandsData, PaginationConfigConsumerBrandType } from './type';

interface IConsumerBrands {
	onStepCompleted: (step: string, grp: string) => void;
	onSuccessStep: () => void;
}

const ConsumerBrands: FC<IConsumerBrands> = ({ onStepCompleted, onSuccessStep }) => {
	const [paginationConfig, setPaginationConfig] = useState<PaginationConfigConsumerBrandType>({
		query_string: null,
		limit: 10,
		page_no: 1,
	});
	const [brandsData, setBrandsData] = useState<BrandsData>({
		brands: [],
		total_data: 0,
	});
	const [searchInputVal, setSearchInputVal] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isOpenAddConsumer, setIsOpenAddConsumer] = useState<boolean>(false);

	const handleAddConsumer = () => {
		setIsOpenAddConsumer(!isOpenAddConsumer);
	};

	const getUserList = useCallback(
		(config: PaginationConfigConsumerBrandType) => {
			const filteredPayload = Object.fromEntries(
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				Object.entries(config).filter(([_, value]) => value !== null && value !== ''),
			);

			setIsLoading(true);
			getAssociateBrandsAPI(filteredPayload as TGetAssociateBrandsApiPayload)
				.then((res) => {
					if (res.data.brands.length > 0) {
						setBrandsData(res.data);
					} else {
						setBrandsData({
							brands: [],
							total_data: 0,
						});
					}
				})
				.catch((err) => {
					const errorCode = err.response?.data?.code;
					if (errorCode === '1003') {
						showNotification('Oops, something went wrong!', 'No Brands Found');
					}
				})
				.finally(() => setIsLoading(false));
		},
		[setIsLoading],
	);

	useEffect(() => {
		getUserList(paginationConfig);
	}, [paginationConfig, getUserList]);

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setPaginationConfig((prevConfig) => ({
				...prevConfig,
				query_string: value,
				page_no: 1,
			}));
			setIsLoading(false); // Stop loading after debounce delay
		}, 500),
	).current;

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		setIsLoading(true); // Start loading immediately when search input changes
		debouncedUpdatePagination(val);
	};

	const handleSubmit = async () => {
		setIsSubmitting(true);
		await onSuccessStep();
		onStepCompleted('TAB_BUILD_COMMUNITIES', 'BRAND_COMMUNITY');
		setIsSubmitting(false);
	};

	const setCurrentPage = (page: number) => {
		setPaginationConfig((prevConfig) => ({ ...prevConfig, page_no: page }));
	};

	const setPerPage = (limit: number) => {
		setPaginationConfig((prevConfig) => ({ ...prevConfig, limit, page_no: 1 }));
	};

	const renderSearchBar = () => (
		<CardHeader>
			<FormGroup style={{ minWidth: '350px' }}>
				<SearchInput
					id='search-input'
					onChange={handleSearch}
					value={searchInputVal}
					placeholder='Search by Brand Name or Handle'
				/>
			</FormGroup>
			<CardActions>
				<Button
					className='border-radius-12 text-gray-800'
					isLight
					icon='Add'
					style={{ backgroundColor: '#DAF2EE' }}
					isDisable={!hasPermission('brand_partners', 'create')}
					onClick={handleAddConsumer}>
					Add Brand to Earn
				</Button>
			</CardActions>
		</CardHeader>
	);

	const renderEmptyState = () => (
		<div className='d-flex flex-column align-items-center justify-content-center bg-l25-light rounded-1 h-100 gap-2'>
			<div className='text-center'>
				<span className='mb-0 fw-medium'>No consumer brand found.</span>
				<br />
				<small className='text-muted'>All brands will be displayed here.</small>
			</div>
			<Button
				className='border-radius-12 text-gray-800'
				isLight
				icon='Add'
				style={{ backgroundColor: '#DAF2EE' }}
				isDisable={!hasPermission('brand_partners', 'create')}
				onClick={handleAddConsumer}>
				Add Brand to Earn
			</Button>
		</div>
	);

	const renderContent = () => {
		if (isLoading) {
			return (
				<div className='h-100 d-flex justify-content-center align-items-center'>
					<Spinner color='primary' />
				</div>
			);
		}

		if (brandsData.brands.length > 0) {
			return (
				<BrandsTable
					brandsData={brandsData.brands}
					onResponse={(res) => {
						if (res) {
							setPaginationConfig((prevConfig) => ({
								...prevConfig,
								page_no: 1,
							}));
						}
					}}
					permissionStatuses={{ editBrand: !hasPermission('brand_partners', 'edit') }}
				/>
			);
		}

		return (
			<NoResultsState
				iconName='CardTravel'
				title='No brands'
				subTitle='All brands will be displayed here.'
			/>
		);
	};

	const renderPageContent = () => {
		return (
			<Card stretch className='rounded mb-0'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='CorporateFare' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 2 of 3</p>
							<h4 className='fw-semibold text-gray-900'>
								Add consumer brands to your network
							</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								By adding brands, Genuin AI will collect their video posts for your
								Community Media Network and invite them to create their own
								communities within your network.
							</p>
						</div>
					</div>
				</CardHeader>
				{!(searchInputVal === '' && brandsData.total_data === 0 && !isLoading) &&
					renderSearchBar()}

				{searchInputVal === '' && brandsData.total_data === 0 && isLoading ? (
					<CardBody isScrollable className='py-0'>
						<div className='h-100 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					</CardBody>
				) : (
					<CardBody isScrollable className='py-0'>
						{brandsData.brands.length === 0 && !searchInputVal
							? renderEmptyState()
							: renderContent()}
					</CardBody>
				)}

				{brandsData.brands.length !== 0 && !searchInputVal && (
					<PaginationButtons
						data={brandsData.total_data}
						label='items'
						setCurrentPage={setCurrentPage}
						currentPage={paginationConfig.page_no}
						perPage={paginationConfig.limit}
						setPerPage={setPerPage}
					/>
				)}
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<CardFooter className='min-h-auto'>
					<CardFooterLeft>
						{!brandsData.brands.length && !isLoading && (
							<Alert className='border-radius-8 small bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
								<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
								Note: Until your white label domain is set up, we will send
								invitations under Genuin.
							</Alert>
						)}
					</CardFooterLeft>
					<CardFooterRight>
						<Button
							type='submit'
							color='primary'
							isDisable={
								isLoading ||
								!brandsData.brands.length ||
								!hasPermission('brand_partners', ['create', 'edit'])
							}
							onClick={() => handleSubmit()}>
							{isSubmitting && <Spinner isSmall className='me-2' />}
							Continue
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		);
	};

	return (
		<>
			<AddConsumer
				isOpenAddConsumer={isOpenAddConsumer}
				setIsOpenAddConsumer={setIsOpenAddConsumer}
				onResponse={(res) => {
					if (res) {
						setPaginationConfig((prevConfig) => ({
							...prevConfig,
							page_no: 1,
						}));
					}
				}}
			/>
			{renderPageContent()}
		</>
	);
};

export default ConsumerBrands;
