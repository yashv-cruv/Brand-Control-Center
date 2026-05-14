import { NextPage } from 'next';
import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import PaginationButtons from '@components/PaginationButtons';
import showNotification from '@components/extras/showNotification';
import SearchInput from '@components/forms/SearchInput';
import { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { TPaginationConfig } from '@type/common/pagination-config-type';

import Layout from '@common/partial/Monetize/Subscription/Layout';
import EmptyState from '@common/partial/CommonEmptyState';
import SubscriptionCard from '@common/partial/Monetize/Subscription/SubscriptionCard';
import CreatePlanDrawer from '@common/partial/Monetize/Subscription/CreatePlanDrawer';
import SubscribersTable from '@common/partial/Monetize/Subscription/SubscribersTable';
import PlanDetailsDrawer from '@common/partial/Monetize/Subscription/PlanDetailsDrawer';
import { getPlanSubscribersAPI, getPlanListAPI } from '@lib/api/goServices/subscription';
import { formatPlanAccessForDisplay } from '@lib/utils/planAccess';
import { hasPermission } from '@common/function/permissionUtils';
import {
	Subscription,
	PlanAPIResponse,
	SubscriberAPIResponse,
	Subscriber,
} from '@type/common/subscription';
import { debounce } from '../../../../helpers/helpers';

type TAllSubscribers = {
	selectedplan: string;
	setSelectedPlan: (id: string) => void;
};

const AllSubscribers = ({ selectedplan, setSelectedPlan }: TAllSubscribers) => {
	return (
		<div
			className={classNames('d-flex rounded-1 border gap-2 mb-3 p-3', {
				'border-primary': selectedplan === '0',
			})}
			onClick={() => setSelectedPlan('0')}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					setSelectedPlan('0');
				}
			}}
			role='button'
			tabIndex={0}>
			<div className='d-flex align-items-center'>
				<Icon
					className='cursor-pointer flex-shrink-0 me-2'
					size='2x'
					icon='Analytics'
					color='primary'
				/>
				<strong className='flex-shrink-0'>All Paid Users</strong>
			</div>
		</div>
	);
};

const Index: NextPage = () => {
	const isInitialLoading = useRef(true);
	const apiCallInProgress = useRef(false);
	const [subscriptionData, setSubscriptionData] = useState<Subscription[]>([]);
	const [subscribersData, setSubscribersData] = useState<Subscriber[]>([]);
	const [createPlanOpen, setCreatePlanOpen] = useState(false);
	const [planDetailsOpen, setPlanDetailsOpen] = useState<string | null>(null);
	const [selectedPlan, setSelectedPlan] = useState('0'); // Default to "All Paid Users"
	const [searchTerm, setSearchTerm] = useState('');
	const [planSearchTerm, setPlanSearchTerm] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingPlans, setIsLoadingPlans] = useState(false);
	const [totalSubscribers, setTotalSubscribers] = useState(0);

	const initialPaginationConfig: TPaginationConfig = {
		pageNo: 1,
		limit: 10,
		sortBy: null,
		sortDir: null,
		queryString: '',
		startDate: undefined,
		endDate: undefined,
	};

	const [paginationConfig, setPaginationConfig] =
		useState<TPaginationConfig>(initialPaginationConfig);

	// Transform API plan data to component format
	const transformPlanData = (apiData: PlanAPIResponse[]): Subscription[] => {
		return apiData.map((plan) => ({
			id: plan.uid,
			name: plan.name,
			status: plan.is_active ? 'active' : ('deactive' as 'active' | 'deactive'),
			earnings: plan.earnings.toString(),
			no_of_subscribers: plan.subscribers,
			access: formatPlanAccessForDisplay(plan.plan_access),
			color: plan.color,
			is_free: plan.pricing_model === 'pay_as_you_go' && plan.price === 0,
			price: plan.price || 0,
			cycle: plan.billing_cycle || undefined,
			pricing_model: plan.pricing_model,
		}));
	};

	// Transform API response to component format
	const transformSubscriberData = (apiData: SubscriberAPIResponse[]): Subscriber[] => {
		return apiData.map((subscriber) => ({
			id: subscriber.user_uuid,
			name: subscriber.name,
			avatar: subscriber.profile_image,
			handle: subscriber.nickname,
			status: 'active' as const,
			earnings: subscriber.plans.reduce((total, plan) => total + plan.earnings, 0),
			joinedDate: subscriber.plans[0]?.last_paid_date || '',
			plan: subscriber.plans.map((plan) => ({
				price: plan.plan_price,
				cycle: plan.plan_cycle,
				name: plan.plan_name,
				status: plan.status as 'active' | 'inactive',
				color: plan.plan_color || '#46BCAA', // Default color - you can implement a color mapping logic
				pricing_model: plan.pricing_model as 'pay_as_you_go' | 'recurring_payment',
			})),
			dp: subscriber.profile_image,
		}));
	};

	// Fetch plans data
	const fetchPlans = useCallback(async (searchQuery?: string) => {
		setIsLoadingPlans(true);
		try {
			const response = await getPlanListAPI({
				query_string: searchQuery || undefined,
			});

			if (response.code === 200) {
				const transformedData = transformPlanData(response.data);
				setSubscriptionData(transformedData);
			} else {
				showNotification('Error', 'Failed to fetch plans');
				setSubscriptionData([]);
			}
		} catch (error) {
			console.error('Error fetching plans:', error);
			showNotification('Error', 'Failed to fetch plans');
			setSubscriptionData([]);
		} finally {
			setIsLoadingPlans(false);
		}
	}, []);

	// Debounced search function
	const debouncedSearch = useCallback((searchValue: string) => {
		const debouncedFn = debounce((value: string) => {
			setPaginationConfig((prev) => ({
				...prev,
				queryString: value,
				pageNo: 1,
			}));
		}, 400);
		debouncedFn(searchValue);
	}, []);

	// Debounced plan search function
	const debouncedPlanSearch = useCallback(
		(searchValue: string) => {
			const debouncedFn = debounce((value: string) => {
				fetchPlans(value);
			}, 400);
			debouncedFn(searchValue);
		},
		[fetchPlans],
	);

	// Fetch subscribers data
	const fetchSubscribers = useCallback(async () => {
		// Prevent duplicate API calls
		if (apiCallInProgress.current) {
			console.log('API call already in progress, skipping...');
			return;
		}
		apiCallInProgress.current = true;
		setIsLoading(true);

		try {
			const apiPayload: any = {
				username: paginationConfig.queryString || undefined,
				page: paginationConfig.pageNo,
				pagesize: paginationConfig.limit,
				sort_by: paginationConfig.sortBy || undefined,
				sort_dir: paginationConfig.sortDir || undefined,
			};

			// Only include plan_id if a specific plan is selected (not "All Paid Users")
			if (selectedPlan && selectedPlan !== '0') {
				apiPayload.plan_id = selectedPlan;
			}

			const response = await getPlanSubscribersAPI(apiPayload);

			if (response.code === 200) {
				const transformedData = transformSubscriberData(response.data.subscribers);
				setSubscribersData(transformedData);
				setTotalSubscribers(response.data.no_of_data);
			} else {
				showNotification('Error', 'Failed to fetch subscribers');
				setSubscribersData([]);
				setTotalSubscribers(0);
			}
		} catch (error) {
			console.error('Error fetching subscribers:', error);
			showNotification('Error', 'Failed to fetch subscribers');
			setSubscribersData([]);
			setTotalSubscribers(0);
		} finally {
			setIsLoading(false);
			apiCallInProgress.current = false;
		}
	}, [selectedPlan, paginationConfig]);

	// Handle plan search input change
	const handlePlanSearchChange = (value: string) => {
		setPlanSearchTerm(value);
		debouncedPlanSearch(value);
	};

	// Handle subscriber search input change
	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);
		debouncedSearch(value);
	};

	// Initial data load and API calls
	useEffect(() => {
		if (isInitialLoading.current) {
			// Initial setup
			isInitialLoading.current = false;
			fetchPlans(); // Fetch real plans data
			if (selectedPlan) {
				fetchSubscribers();
			}
		} else if (selectedPlan) {
			// Subsequent calls when config changes
			fetchSubscribers();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedPlan, paginationConfig]);

	// Get display title for the selected plan
	const getDisplayTitle = () => {
		if (selectedPlan === '0') {
			return 'All Paid Users';
		}
		return 'Paid Users';
	};

	// Handle plan selection
	const handlePlanSelection = (planId: string) => {
		setSelectedPlan(planId);
		setPaginationConfig((prev) => ({
			...prev,
			pageNo: 1,
			queryString: '',
		}));
		setSearchTerm('');
		// Reset subscribers data and total count when switching plans
		setSubscribersData([]);
		setTotalSubscribers(0);
	};

	// const handleSubscriberAction = (subscriber: Subscriber) => {
	// 	// Handle subscriber actions here
	// 	console.log('Subscriber action:', subscriber);
	// };

	// Render modals - these should always be available regardless of subscription state
	const renderModals = () => (
		<>
			<CreatePlanDrawer
				isOpen={createPlanOpen}
				setIsOpen={setCreatePlanOpen}
				onResponse={fetchPlans}
			/>
			<PlanDetailsDrawer
				planId={planDetailsOpen}
				open={typeof planDetailsOpen === 'string'}
				setOpen={() => setPlanDetailsOpen(null)}
			/>
		</>
	);

	if (isInitialLoading.current || isLoadingPlans) {
		return (
			<Layout>
				{renderModals()}
				<Card stretch className='rounded-1'>
					<CardBody className='d-flex justify-content-center align-items-center'>
						<Spinner color='info' />
					</CardBody>
				</Card>
			</Layout>
		);
	}

	// Empty state for no subscriptions
	if (!subscriptionData || subscriptionData.length === 0) {
		return (
			<Layout>
				{renderModals()}
				<Card stretch className='rounded-1'>
					<CardBody>
						<EmptyState
							title='There are no subscriptions!'
							subTitle='All available subscriptions will appear here.'
							action={{
								label: 'Create Subscription',
								props: {
									icon: 'Add',
									isLight: true,
									isDisable: !hasPermission('subscription', 'create'),
									onClick: () => setCreatePlanOpen(true),
								},
							}}
						/>
					</CardBody>
				</Card>
			</Layout>
		);
	}

	return (
		<Layout>
			{renderModals()}

			<div className='row h-100'>
				<div className='col' style={{ maxWidth: '334px' }}>
					<Card stretch className='rounded-1'>
						<CardHeader className='flex-column gap-4'>
							<div className='w-100 d-flex align-items-center justify-content-between'>
								<CardLabel>
									<CardTitle tag='h6' className='h5'>
										Plans{' '}
										<span className='text-gray-600 fw-light fs-5'>
											({subscriptionData.length})
										</span>
									</CardTitle>
								</CardLabel>
								<CardActions>
									<Button
										icon='Add'
										color='info'
										isLight
										onClick={() => setCreatePlanOpen(true)}>
										New Plans
									</Button>
								</CardActions>
							</div>
							<FormGroup className='w-100'>
								<SearchInput
									id='search-input'
									onChange={handlePlanSearchChange}
									value={planSearchTerm}
									placeholder='Search by keyword'
								/>
							</FormGroup>
						</CardHeader>
						<CardBody isScrollable className='pt-0'>
							<AllSubscribers
								selectedplan={selectedPlan}
								setSelectedPlan={handlePlanSelection}
							/>
							{subscriptionData &&
								subscriptionData.map((subscription) => (
									<SubscriptionCard
										subscription={subscription}
										key={subscription?.id}
										selectedId=''
										onClick={() => null}
										selectedPlan={selectedPlan}
										setSelectedPlan={handlePlanSelection}
										onResponse={fetchPlans}
										onViewDetails={() => setPlanDetailsOpen(subscription.id)}
									/>
								))}
						</CardBody>
					</Card>
				</div>

				{/* Subscribers Table */}
				<div className='col'>
					{isLoading ? (
						<Card
							stretch
							className='rounded-1 d-flex align-items-center justify-content-center'>
							<Spinner color='info' />
						</Card>
					) : (
						<Card stretch className='rounded-1'>
							<CardHeader>
								<SubHeaderLeft>
									<h5 className='text-gray-900 fw-semibold mb-0'>
										{getDisplayTitle()} ({totalSubscribers})
									</h5>
								</SubHeaderLeft>
								<SubHeaderRight>
									{subscribersData?.length !== 0 && (
										<FormGroup style={{ minWidth: '300px' }}>
											<InputGroup>
												<InputGroupText>
													<Icon
														className='text-black-50 fs-3'
														icon='Search'
														forceFamily='material'
													/>
												</InputGroupText>
												<Input
													id='searchInput'
													placeholder='Search'
													aria-label='.form-control-lg example'
													ariaDescribedby='addon1'
													value={searchTerm}
													onChange={handleSearchChange}
												/>
											</InputGroup>
										</FormGroup>
									)}
									<Button
										icon='add'
										type='button'
										color='info'
										isLight
										isDisable
										onClick={() => {
											// router.push(`/${subMenus.emailCommunications}/new`);
										}}>
										Invite Subscribers
									</Button>
								</SubHeaderRight>
							</CardHeader>
							<CardBody className='pt-0' isScrollable>
								{subscribersData?.length ? (
									<SubscribersTable
										subscribersData={subscribersData}
										paginationConfig={paginationConfig}
										setPaginationConfig={setPaginationConfig}
										isSpecificPlan={selectedPlan !== '0'}
									/>
								) : (
									<EmptyState
										title='No subscribers yet'
										subTitle='All available subscriptions will appear here.'
									/>
								)}
							</CardBody>
							{subscribersData?.length !== 0 && (
								<PaginationButtons
									data={totalSubscribers || subscribersData.length}
									label='items'
									setCurrentPage={(e: number) =>
										setPaginationConfig((prev) => ({
											...prev,
											pageNo: e,
										}))
									}
									currentPage={paginationConfig.pageNo}
									perPage={paginationConfig.limit}
									setPerPage={(e: number) =>
										setPaginationConfig((prev) => ({
											...prev,
											limit: e,
											pageNo: 1,
										}))
									}
								/>
							)}
						</Card>
					)}
				</div>
			</div>
		</Layout>
	);
};

export default Index;
