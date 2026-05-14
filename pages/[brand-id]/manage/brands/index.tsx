// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable no-nested-ternary */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardActions, CardBody, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import SearchInput from '@components/forms/SearchInput';
import Button from '@components/bootstrap/Button';
import AddConsumer from '@common/partial/OnboardSteps/ConsumerBrands/AddConsumerModal';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import PaginationButtons from '@components/PaginationButtons';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { getAssociateBrandsAPI } from '@lib/api/consumerBrand';
import { BrandsData } from '@common/partial/Manage/Brands/type';
import { getModalQueryParam } from '@common/function/handleQueryParam';
import NoResultsState from '@common/partial/CommonNoResult';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { debounce, numberParser } from '../../../../helpers';
import BrandsTable from '../../../../common/partial/Manage/Brands/BrandsTable';
import { consumerBrandMenu } from '../../../../menu';

type TPagination = Pick<TPaginationConfig, 'pageNo' | 'limit' | 'queryString'>;

const DEFAULT_CONFIG: TPagination = { pageNo: 1, limit: 10, queryString: '' };

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
	};
};

const Index: NextPage = () => {
	const router = useRouter();

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	const [brandsData, setBrandsData] = useState<BrandsData>({ brands: [], total_data: 0 });
	const [searchInputVal, setSearchInputVal] = useState(queryState?.queryString || '');
	const [isLoading, setIsLoading] = useState(false);
	const [isOpenAddConsumer, setIsOpenAddConsumer] = useState<boolean>(
		getModalQueryParam({ modalName: 'add-consumer' }) || false,
	);

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...queryState, ...config } as TPagination;
		const nextQuery = {
			pageNo: updatedConfig.pageNo,
			limit: updatedConfig.limit,
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
		};

		router.replace(
			{
				pathname: router.pathname,
				query: { ...nextQuery, 'brand-id': router.query['brand-id'] },
			},
			undefined,
			{ shallow: true },
		);
	};

	const handleAddConsumer = () => {
		setIsOpenAddConsumer(!isOpenAddConsumer);
	};

	const getUserList = useCallback((config: TPagination) => {
		const payload = {
			page_no: config.pageNo,
			limit: config.limit,
			...(config.queryString && { query_string: config.queryString }),
		};
		setIsLoading(true);
		getAssociateBrandsAPI(payload)
			.then(({ code, data }) => {
				if (code !== 200 || !data || data?.brands?.length === 0) {
					setBrandsData({ brands: [], total_data: 0 });
					return;
				}
				setBrandsData(data);
			})
			.catch((err) => {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'No Brands Found');
				}
			})
			.finally(() => setIsLoading(false));
	}, []);

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			updatePagination({ queryString: value, pageNo: 1 });
		}, 400),
	).current;

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		setIsLoading(true); // Start loading immediately when search input changes
		debouncedUpdatePagination(val);
	};

	useEffect(() => {
		if (!queryState) return;
		getUserList(queryState);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	return (
		<PageWrapper>
			<Head>
				<title>{consumerBrandMenu.consumerBrand.text}</title>
			</Head>
			<AddConsumer
				isOpenAddConsumer={isOpenAddConsumer}
				setIsOpenAddConsumer={setIsOpenAddConsumer}
				onResponse={(res) => {
					if (res) {
						updatePagination({ pageNo: 1 });
					}
				}}
			/>
			<SubHeader className='rounded'>
				<SubHeaderLeft>
					<Button icon='CustomWalletIn' type='button' color='primary'>
						Consumer Brands
					</Button>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='rounded'>
					{!(searchInputVal === '' && brandsData?.total_data === 0 && !isLoading) && (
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
									className='border-radius-12 text-gray-800 bg-rico-200'
									isLight
									icon='Add'
									isDisable={!hasPermission('brands', 'create')}
									onClick={handleAddConsumer}>
									Add Brand to Earn
								</Button>
							</CardActions>
						</CardHeader>
					)}
					<CardBody isScrollable className={brandsData?.total_data > 0 ? 'pt-0' : ''}>
						{isLoading ? (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						) : brandsData?.brands && brandsData?.brands?.length > 0 ? (
							<BrandsTable
								brandsData={brandsData?.brands}
								onResponse={(res) => {
									if (res) {
										updatePagination({ pageNo: 1 });
									}
								}}
								permissionStatuses={{ editBrand: !hasPermission('brands', 'edit') }}
							/>
						) : searchInputVal !== '' ? (
							<NoResultsState
								iconName='CardTravel'
								title='No brands'
								subTitle='All brands will be displayed here.'
							/>
						) : (
							<EmptyState
								title='No consumer brand found.'
								subTitle='All available brands will appear here.'
								action={{
									label: 'Add Brand to Earn',
									props: {
										icon: 'Add',
										isLight: true,
										color: 'success',
										className: 'text-gray-800',
										style: { backgroundColor: '#DAF2EE' },
										isDisable: !hasPermission('brands', 'create'),
										onClick: handleAddConsumer,
									},
								}}
							/>
						)}
					</CardBody>
					{brandsData?.brands?.length !== 0 && !searchInputVal && queryState && (
						<PaginationButtons
							data={brandsData?.total_data}
							label='items'
							setCurrentPage={(pageNo: number) => {
								if (queryState.pageNo === pageNo) return;
								updatePagination({ pageNo });
							}}
							currentPage={queryState?.pageNo}
							perPage={queryState?.limit}
							setPerPage={(limit: number) => {
								updatePagination({ limit, pageNo: DEFAULT_CONFIG.pageNo });
							}}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
