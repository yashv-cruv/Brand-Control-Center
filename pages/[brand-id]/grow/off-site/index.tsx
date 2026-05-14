import React, { useEffect, useRef, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { generatePath, useBrandRouter } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import AdCard from '@common/partial/AdCreative/AdCard';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import { getAdCreativeAPI } from '@lib/api/adCreative';
import { getAdCreativeData } from '@common/partial/AdCreative/functions';
import { AdCreativeItem, Payload } from '@common/partial/AdCreative/type';
import Spinner from '@components/bootstrap/Spinner';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { useAdCreativeStore } from '@common/partial/AdCreative/store';
import AnalyticsDashboard from '@common/partial/CommonAnalyticsDashboard';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import EmptyState from '@common/partial/CommonEmptyState';
import { dashboardPagesMenu } from '../../../../menu';

const Index: NextPage = () => {
	const { setSelectedPost } = useAdCreativeStore();
	const router = useBrandRouter();
	const [AdCreativeInitialItems, setAdCreativeInitialItems] = useState<AdCreativeItem[]>([]);
	const [adCreativeItems, setAdCreativeItems] = useState<AdCreativeItem[]>([]);
	const [isDeactivate, setIsDeactivate] = useState<{ [key: number]: boolean }>({});
	const [filter, setFilter] = useState<'All' | 'Active' | 'Deactivated'>('All');
	const [selectedCard, setSelectedCard] = useState<AdCreativeItem | null>(null);

	const [page, setPage] = useState(1);
	const [isFetching, setIsFetching] = useState(false);
	const cardBodyRef = useRef(null);
	const [isSkeleton, setIsSkeleton] = useState(false);
	const [numberOfData, setNumberOfData] = useState<number | null>(null);

	const handleDeactivateChange = (id: number, checked: boolean) => {
		setIsDeactivate((prevState) => ({
			...prevState,
			[id]: checked,
		}));
	};

	useEffect(() => {
		// Check if the selectedCardId is still in the updated list
		const selectedExists = adCreativeItems.some((item: any) => item.id === selectedCard?.id);

		if (!selectedExists && adCreativeItems.length > 0) {
			// Reset to the first item only if selectedCardId is no longer present
			// @ts-ignore
			setSelectedCard(adCreativeItems[0] || null);
		}
	}, [adCreativeItems, selectedCard]);

	// fetch ad creative list
	const fetchCreatives = async (menu: string, pageNo: number) => {
		const payload: Payload = { page: pageNo };

		// Add the property based on the condition
		if (menu === 'All') payload.all = true;
		if (menu === 'Active') payload.on_active = true;
		if (menu === 'Deactivated') payload.on_deactive = true;

		if (page === 1) setIsSkeleton(true);
		getAdCreativeAPI(payload)
			.then((res: any) => {
				const items = getAdCreativeData(res);

				setAdCreativeItems((prevItems) => (page === 1 ? items : [...prevItems, ...items]));
				// setAdCreativeItems((prevItems: any) => [...prevItems, ...items]);
				setNumberOfData(res?.data?.no_of_data);
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => {
				setIsSkeleton(false);
			});
	};

	// fetch ad creative list initial load data
	const fetchCreativesInitial = () => {
		const payload: Payload = { page: 1, all: true };
		setIsFetching(true);
		getAdCreativeAPI(payload)
			.then((res: any) => {
				const items = getAdCreativeData(res);
				setAdCreativeItems((prevItems) => (page === 1 ? items : [...prevItems, ...items]));
				setAdCreativeInitialItems(items);
				// Initialize selectedCard with the first item
				setSelectedCard(items[0] || null);
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => setIsFetching(false));
	};

	// Load creatives apply filter
	useEffect(() => {
		fetchCreatives(filter, page);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [filter, page]);

	// Load creatives initially and on page change
	useEffect(() => {
		fetchCreativesInitial();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const handleScroll = () => {
			if (cardBodyRef.current && numberOfData !== 0) {
				const { scrollTop, scrollHeight, clientHeight } = cardBodyRef.current;
				if (scrollTop + clientHeight >= scrollHeight - 5) {
					setPage((prevPage) => prevPage + 1);
				}
			}
		};

		const cardBody = cardBodyRef.current;
		if (cardBody) {
			// @ts-ignore
			cardBody.addEventListener('scroll', handleScroll);
		}
		// Cleanup on unmount
		return () => {
			if (cardBody) {
				// @ts-ignore
				cardBody.removeEventListener('scroll', handleScroll);
			}
		};
	}, [isFetching, numberOfData]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.offSite.text}</title>
			</Head>
			<Page container='fluid' className='pt-2'>
				{isFetching ? (
					<CardBody className='align-items-center d-flex justify-content-center'>
						<Spinner color='primary' />
					</CardBody>
				) : (
					<div className='h-100'>
						{AdCreativeInitialItems.length > 0 ? (
							<div className='row h-100'>
								<div className='col embed-container-left'>
									<Card stretch className='rounded-4'>
										<CardHeader>
											<CardLabel>
												<CardTitle tag='h5' className='h5 fw-semibold'>
													Ad Creatives
												</CardTitle>
											</CardLabel>
											<CardActions>
												<Button className='border-0 p-0'>
													<Dropdown className='filter-dropdown'>
														<DropdownToggle hasIcon={false}>
															<Button
																color='primary'
																isLight
																className='border-radius-9 padding-left-8 padding-right-8'>
																<Icon icon='FilterAlt' size='lg' />
															</Button>
														</DropdownToggle>
														<DropdownMenu className='py-2'>
															<DropdownItem
																className='px-2'
																onClick={() => {
																	if (
																		filter === 'Active' ||
																		filter === 'Deactivated'
																	) {
																		setFilter('All');
																		fetchCreatives('All', 1);
																	}
																	// setAdCreativeItems([]);
																	setPage(1);
																}}>
																All
															</DropdownItem>
															<DropdownItem
																className='px-2'
																onClick={() => {
																	setFilter('Active');
																	fetchCreatives('Active', 1);
																	setAdCreativeItems([]);
																	setPage(1);
																}}>
																Active Ads
															</DropdownItem>
															<DropdownItem
																className='px-2'
																onClick={() => {
																	setFilter('Deactivated');
																	fetchCreatives(
																		'Deactivated',
																		1,
																	);
																	setAdCreativeItems([]);
																	setPage(1);
																}}>
																Deactivated Ads
															</DropdownItem>
														</DropdownMenu>
													</Dropdown>
												</Button>
												<Button
													className='border-radius-12'
													icon='Add'
													color='primary'
													isLight
													isDisable={!hasPermission('offsite', 'create')}
													tag='a'
													to={generatePath(
														dashboardPagesMenu.grow.subMenu.selectPosts
															.path,
													)}
													// to={`/${dashboardPagesMenu.grow.subMenu.selectPosts.path}`}
													onClick={() => setSelectedPost([])}>
													New Ad
												</Button>
											</CardActions>
										</CardHeader>
										<CardBody isScrollable className='pt-0' ref={cardBodyRef}>
											{isSkeleton ? (
												<div>
													<Skeleton type='thumbnail' />
													<Skeleton type='thumbnail' />
													<Skeleton type='thumbnail' />
													<Skeleton type='thumbnail' />
													<Skeleton type='thumbnail' />
													<Skeleton type='thumbnail' />
												</div>
											) : (
												<div>
													{adCreativeItems.length ? (
														<div>
															{adCreativeItems.map((item: any) => (
																<AdCard
																	item={item}
																	key={item.id}
																	id={item.id}
																	title={item.title}
																	posts={item.posts}
																	dimensions={item.dimensions}
																	isDeactivate={
																		isDeactivate[item.id] ||
																		!item.isActive
																	}
																	onDeactivateChange={
																		handleDeactivateChange
																	}
																	isSelected={
																		selectedCard?.id === item.id
																	}
																	onClick={() =>
																		setSelectedCard(item)
																	}
																	onResponse={() => {
																		fetchCreatives('All', 1);
																		setIsDeactivate({});
																	}}
																/>
															))}
														</div>
													) : (
														'No data found'
													)}
												</div>
											)}
										</CardBody>
									</Card>
								</div>
								<div className='col'>
									<Card stretch className='rounded-4'>
										<CardBody isScrollable>
											{selectedCard && (
												<AnalyticsDashboard
													dashboardID='grow-off-site'
													supersetID={
														process.env.NEXT_PUBLIC_CREATIVE_SUPERSET_ID
													}
													urlParams={{
														brand_id:
															useOptionsStore?.getState()?.brand
																?.brand_id,
														embed_id: selectedCard.id,
														...(selectedCard.tag_id &&
															selectedCard.tag_id !== '' && {
																tag_id: selectedCard.tag_id,
															}),
													}}
													iframeWrapperStyles={{
														height: 'calc(100vh - 200px)',
														visibility: 'hidden',
													}}
												/>
											)}
										</CardBody>
									</Card>
								</div>
							</div>
						) : (
							<Card stretch className='rounded-1'>
								<CardBody isScrollable>
									<EmptyState
										iconName='Ballot'
										title='There are no Ads!'
										subTitle="All available Ad's will appear here."
										action={{
											label: 'New Ad',
											props: {
												icon: 'Add',
												isLight: true,
												isDisable: !hasPermission('offsite', 'create'),
												tag: 'a',
												to: router.generatePath(
													dashboardPagesMenu.grow.subMenu.selectPosts
														.path,
												),
												onClick: () => setSelectedPost([]),
											},
										}}
									/>
								</CardBody>
							</Card>
						)}
					</div>
				)}
			</Page>
		</PageWrapper>
	);
};

export default Index;
