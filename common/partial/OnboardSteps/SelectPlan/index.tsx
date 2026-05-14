import React, { FC, useContext, useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import { getSubscriptionDetailsAPI, getSubscriptionTableDetailsAPI } from '@lib/api/onbordingstep';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { hasPermission } from '@common/function/permissionUtils';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import ThemeContext from '../../../../context/themeContext';
import StripeTableSkeleton from './Skeleton';

type TSubscriptionDetails = {
	email: string;
	is_subscribed: boolean;
	stripe_customer_session_secret: string;
	stripe_customer_ref: string;
	stripe_url: string;
	last_date: number | null;
};

type TStripePricingTableProps = {
	email: string;
	stripe_customer_session_secret: string;
	stripe_customer_ref: string;
	pricing_table_id: string | undefined;
};

type TSubscriptionTableDetails = {
	features: any;
	plan_cost: string;
	table_data: any;
};

interface IStripePricingTableProps {
	data: TStripePricingTableProps;
}

interface IPayment {
	onStepCompleted?: (step: string, grp: string) => void;
	isInSettings?: boolean;
	isRMN: boolean;
}

const useStyles = createUseStyles((theme: { width: string; isMobile: boolean | undefined }) => ({
	dynamicWidth: {
		width: theme.width,
	},
	cardContainer: {
		maxWidth: `calc(100vw - ${theme?.isMobile ? '2rem' : '30rem'})`,
	},
}));

const StripePricingTable: FC<IStripePricingTableProps> = ({ data }) => {
	// eslint-disable-next-line @typescript-eslint/naming-convention
	const { email, stripe_customer_session_secret, stripe_customer_ref, pricing_table_id } = data;

	useEffect(() => {
		const script = document.createElement('script');
		script.src = EXTERNAL_LINKS.PAYMENTS.STRIPE_PRICING_TABLE;
		script.async = true;
		document.body.appendChild(script);

		return () => {
			document.body.removeChild(script);
		};
	}, []);

	return React.createElement('stripe-pricing-table', {
		'pricing-table-id': pricing_table_id,
		'publishable-key': process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
		...(stripe_customer_session_secret
			? { 'customer-session-client-secret': stripe_customer_session_secret }
			: { 'customer-email': email }),
		'client-reference-id': stripe_customer_ref || '',
	});
};

const Payment: FC<IPayment> = ({ onStepCompleted, isInSettings = false, isRMN }) => {
	const { user, isMobile } = useOptionsStore();
	const { mobileDesign } = useContext(ThemeContext);
	const classes = useStyles({
		theme: {
			// eslint-disable-next-line no-nested-ternary
			width: isRMN
				? '320px'
				: process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN === '.qa.begenuin.com'
					? '648px'
					: '1000px',
			isMobile,
		},
	});

	const cardBodyRef: any = useRef({});

	const [subscriptionDetails, setSubscriptionDetails] = useState<TSubscriptionDetails>({
		email: '',
		is_subscribed: false,
		stripe_customer_session_secret: '',
		stripe_customer_ref: '',
		stripe_url: '',
		last_date: null,
	});

	const [subscriptionTableDetails, setSubscriptionTableDetails] =
		useState<TSubscriptionTableDetails>({
			features: [],
			plan_cost: '',
			table_data: [],
		});
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [isTableLoading, setIsTableLoading] = useState<boolean>(false);

	const getSubscriptionTableDetails = () => {
		getSubscriptionTableDetailsAPI()
			.then((data: any) => {
				setSubscriptionTableDetails(data?.data);
			})
			.catch((error: any) => {
				console.error('SUBSCRIPTION TABLE DETAILS ERROR::', error);
			})
			.finally(() => setIsTableLoading(false));
	};

	const getSubscriptionDetails = () => {
		getSubscriptionDetailsAPI({ return_url: window.location.href })
			.then((data: any) => {
				setSubscriptionDetails({ email: user?.email, ...data?.data });
				if (data?.data?.is_subscribed) {
					setIsTableLoading(true);
					getSubscriptionTableDetails();
				}
			})
			.catch((err: any) => {
				console.error('SUBSCRIPTION DETAILS ERROR::', err);
			})
			.finally(() => setIsLoading(false));
	};

	const cancelDateFormat =
		subscriptionDetails?.last_date &&
		dayjs.unix(subscriptionDetails?.last_date).format('YYYY-MM-DD');

	// RETURN: match email with free plan key and return free plan code
	const freeTrialDataString = localStorage.getItem('free_trial');
	// eslint-disable-next-line no-nested-ternary
	const queryParamCode = isRMN
		? 'RMN'
		: freeTrialDataString
			? JSON.parse(freeTrialDataString).find(({ email }: any) => email === user?.email)?.code
			: 'Y8TCUV';

	const pricingTableID =
		process.env.NEXT_PUBLIC_FREE_TRIAL &&
		JSON.parse(process.env.NEXT_PUBLIC_FREE_TRIAL)[queryParamCode || 'Y8TCUV'];

	useEffect(() => {
		getSubscriptionDetails();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<Card
			stretch
			shadow={isInSettings ? '3d' : null}
			className={classNames('mb-0', classes.cardContainer, { 'rounded-1': isInSettings })}>
			<CardHeader
				className={classNames({
					'pb-0': !isInSettings,
				})}>
				{isInSettings ? (
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							Billing
						</CardTitle>
					</CardLabel>
				) : (
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon
							icon='RequestPage'
							color='primary'
							size='3x'
							className='fs-1 flex-shrink-0'
						/>
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 2 of 2</p>
							<h4 className='fw-semibold text-gray-900'>Choose a plan</h4>
							{!subscriptionDetails?.is_subscribed && (
								<p className='mb-0 fw-lighter text-gray-700'>
									Your community is ready to go! Subscribe to a plan to get
									started.
								</p>
							)}
						</div>
					</div>
				)}
			</CardHeader>

			<CardBody
				isScrollable
				className={classNames('stripe', {
					'pt-0': isInSettings || (!isInSettings && subscriptionDetails?.is_subscribed),
					'p-0': !isInSettings && !subscriptionDetails?.is_subscribed,
					'overflow-x-hidden': subscriptionDetails?.is_subscribed,
				})}
				ref={cardBodyRef}>
				{!subscriptionDetails?.is_subscribed && !isLoading && !isTableLoading && (
					<div
						className='stripe-card-container'
						style={{
							width: `${cardBodyRef?.current?.clientWidth || 281}px`,
						}}>
						<div className={classNames('stripe-card-wrapper', classes.dynamicWidth)}>
							<StripePricingTable
								data={{
									email: subscriptionDetails?.email,
									stripe_customer_session_secret:
										subscriptionDetails?.stripe_customer_session_secret,
									stripe_customer_ref: subscriptionDetails?.stripe_customer_ref,
									pricing_table_id: pricingTableID,
								}}
							/>
						</div>
					</div>
				)}

				{isTableLoading ? (
					<div className={classNames({ 'settings-container': isInSettings })}>
						<StripeTableSkeleton />
					</div>
				) : (
					<>
						{subscriptionDetails?.is_subscribed && (
							<CardHeader className='p-0'>
								<div
									className={classNames('w-100 d-flex justify-content-between', {
										'flex-column': mobileDesign,
									})}>
									<CardLabel>
										<CardTitle tag='h4' className='h4'>
											Subscription Cost: {subscriptionTableDetails?.plan_cost}
										</CardTitle>
									</CardLabel>
									{subscriptionDetails?.last_date && (
										<CardLabel className='d-flex'>
											<CardTitle tag='span' className='h5 me-2'>
												Last date to renew:
											</CardTitle>
											<CardTitle tag='span' className='fw-normal'>
												{cancelDateFormat}
											</CardTitle>
										</CardLabel>
									)}
								</div>
							</CardHeader>
						)}

						{subscriptionDetails?.is_subscribed && (
							<div
								className={classNames('row', {
									'settings-container': isInSettings,
								})}>
								<div className='col-12 mb-2'>
									<table className='table table-modern table-hover'>
										<thead>
											<tr>
												<th
													colSpan={2}
													className='h5 fw-semibold rounded-bottom-0 text-center border-bottom border-dark-subtle'>
													Credit Burn Calculation
												</th>
											</tr>
											<tr>
												<th className='rounded-top-0'>Title</th>
												<th className='rounded-top-0'>Credit burns</th>
											</tr>
										</thead>
										<tbody>
											{subscriptionTableDetails?.table_data?.map(
												(row: any) => (
													<tr key={row.title}>
														<td>{row.title}</td>
														<td>{row.credit_burns}</td>
													</tr>
												),
											)}
										</tbody>
									</table>
								</div>
								<div className='col-12 mb-2'>
									<ul>
										{subscriptionTableDetails?.features?.map((item: any) => (
											<li key={item?.title}>
												<strong>{item?.title} </strong>
												{item?.description}
											</li>
										))}
									</ul>
								</div>
								<div className='col-12 d-flex gap-3'>
									<Button
										color='primary'
										rounded={1}
										tag='a'
										href={subscriptionDetails?.stripe_url}
										target='_self'>
										View Details
									</Button>
									<Button
										color='primary'
										rounded={1}
										isOutline
										tag='a'
										href={subscriptionDetails?.stripe_url}
										target='_self'>
										{cancelDateFormat
											? 'Renew Subscription'
											: 'Cancel Subscription'}
									</Button>
								</div>
							</div>
						)}
					</>
				)}
			</CardBody>
			{!isInSettings && (
				<>
					<div className='px-4'>
						<hr className='my-0 text-gray-300 opacity-50' />
					</div>
					<CardFooter className='min-h-auto'>
						<CardFooterRight className={mobileDesign ? 'm-auto' : ''}>
							<Button
								type='submit'
								color='primary'
								isLink
								className='px-4'
								isDisable={!hasPermission('plan', ['create', 'edit'], true)}
								onClick={() => {
									// TODO: Handle here after successfully all steps are done
									// * Currently it move to first step
									if (onStepCompleted)
										onStepCompleted('TAB_ASSETS', 'BRAND_ELEMENTS');
								}}>
								Skip for now
							</Button>
						</CardFooterRight>
					</CardFooter>
				</>
			)}
		</Card>
	);
};

export default Payment;
