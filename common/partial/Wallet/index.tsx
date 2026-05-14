import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import dayjs from 'dayjs';
import Button from '@components/bootstrap/Button';
import Card, { CardBody } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import { getTabQueryParam, updateQueryParams } from '@common/function/handleQueryParam';
import { getPaymentMethodsAPI, getTransactionsAPI } from '@lib/api/wallet';
import Spinner from '@components/bootstrap/Spinner';
import { getSubscriptionDetailsAPI } from '@lib/api/onbordingstep';
import { useListViewStyles, usePaymentMethodsStyles, useTransationsListStyles } from './styles';

type TTab = 'TRANSACTIONS' | 'PAYMENT_METHODS';

type TWalletComponent = {
	walletBalance: number;
	onAddFunds: () => void;
};

type TPaymentMethod = {
	id: string;
	card: { brand: string; last4: string };
	created: number;
};

type TTransaction = {
	amount: number;
	created_at: number;
	status: 'HOLD' | 'CONFIRM' | 'REJECT';
	title: string;
	transaction_id: number;
};

const AvailableBalanceCard = ({
	walletBalance,
	onAddFunds,
}: {
	walletBalance: number;
	onAddFunds: () => void;
}) => {
	return (
		<Card className='bg-info-subtle rounded-1 py-4 px-4 m-0' shadow='none'>
			<div className='d-flex align-items-center justify-content-between'>
				<div>
					<h4 className='fw-semibold text-gray-900'>${walletBalance || 0}</h4>
					<span className='text-gray-900'>Available balance</span>
				</div>
				<div>
					<Button color='primary' onClick={onAddFunds}>
						Add funds
					</Button>
				</div>
			</div>
		</Card>
	);
};

const Tabs = ({
	setActiveTab,
	activeTab,
}: {
	setActiveTab: (arg: TTab) => void;
	activeTab: TTab;
}) => {
	return (
		<Card className='rounded-1 py-2 px-3 m-0 d-flex flex-row gap-3' shadow='sm'>
			<Button
				color='primary'
				isLight
				isActive={activeTab === 'TRANSACTIONS'}
				onClick={() => {
					setActiveTab('TRANSACTIONS');
					updateQueryParams([{ key: 'wallet_tab', value: 'transactions' }]);
				}}>
				Transactions
			</Button>
			<Button
				color='primary'
				isLight
				isActive={activeTab === 'PAYMENT_METHODS'}
				onClick={() => {
					setActiveTab('PAYMENT_METHODS');
					updateQueryParams([{ key: 'wallet_tab', value: 'payment_methods' }]);
				}}>
				Payment methods
			</Button>
		</Card>
	);
};

const TransactionsItem = ({ ...transaction }: TTransaction) => {
	const style = useTransationsListStyles();
	return (
		<div
			className={classNames(
				'd-flex p-3 align-items-center justify-content-between',
				style.transaction,
			)}>
			<div className='d-flex flex-column'>
				<div className='d-flex align-items-center gap-1'>
					<h6 className={style.textTitle}>{transaction.title}</h6>
					{transaction.status === 'REJECT' && (
						<Icon
							color='danger'
							icon='InfoOutline'
							className='flex-shrink-0 mb-2'
							size='lg'
						/>
					)}
				</div>
				<small className={style.textSubtitle}>
					{dayjs.unix(transaction.created_at).format('h:mmA DD MMM YYYY')} • ID:{' '}
					{transaction.transaction_id}
				</small>
			</div>
			<div>
				{/* PASS STATUS OF WITHDRAWAL AMOUNT AS CLASSNAME TO HANDLE TEXT COLOR AS PER */}
				<h4
					className={classNames('fw-semibold m-0', transaction.status, style.textAmount, {
						isNegative: transaction.amount < 0 && transaction.status === 'CONFIRM',
					})}>
					{`${transaction.amount > 0 ? '+' : '-'}$${Math.abs(transaction.amount) / 100}`}
				</h4>
			</div>
		</div>
	);
};

const TransactionList = ({
	list,
	isLoading,
	hasMore,
	getMoreData,
}: {
	list: TTransaction[];
	isLoading: boolean;
	hasMore: boolean;
	getMoreData: () => void;
}) => {
	const observer = useRef<IntersectionObserver | null>(null);
	const lastTransactionElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					getMoreData();
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore, getMoreData],
	);

	return (
		<Card className='rounded-top-0 rounded-bottom-1 m-0 h-100' shadow='sm' stretch>
			<CardBody className='p-0' isScrollable>
				{!isLoading && list.length === 0 && (
					<div className='d-flex align-items-center justify-content-center h-100 w-100'>
						<span className='text-gray-500 fw-semibold'>No transactions yet</span>
					</div>
				)}
				{list.map((transaction: TTransaction, index) => (
					<div
						ref={list.length === index + 1 ? lastTransactionElementRef : null}
						key={transaction.transaction_id}>
						<TransactionsItem {...transaction} />
					</div>
				))}
				{isLoading && (
					<div className='text-center mt-3'>
						<Spinner color='primary' />
					</div>
				)}
			</CardBody>
		</Card>
	);
};

const PaymentMethodItem = ({ ...item }: TPaymentMethod) => {
	const styles = usePaymentMethodsStyles();
	return (
		<div className={styles.paymentMethodCard}>
			<div className='d-flex flex-column gap-2'>
				<div className='d-flex align-items-center justify-content-between'>
					<small className='text-gray-600 fw-medium'>
						{item.card.brand.toUpperCase()}
					</small>
				</div>
				<div className='d-flex flex-column'>
					<h5>
						{item.card.brand.toLocaleUpperCase().slice(0, 4)} •••• {item.card.last4}
					</h5>
					<h6>Last used: {dayjs.unix(item.created).format('DD/MM/YYYY')}</h6>
				</div>
			</div>
		</div>
	);
};

const PaymentMethods = ({
	list,
	isLoading,
	hasMore,
	getMoreData,
}: {
	list: TPaymentMethod[];
	isLoading: boolean;
	hasMore: boolean;
	getMoreData: (id: string) => void;
}) => {
	const styles = usePaymentMethodsStyles();
	const observer = useRef<IntersectionObserver | null>(null);

	const lastMethodElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					getMoreData(entries[0].target.id);
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore, getMoreData],
	);

	const getStripeDetails = () => {
		getSubscriptionDetailsAPI({ return_url: window.location.href })
			.then((data: any) => {
				if (data.data.stripe_url) {
					window.location.href = data.data.stripe_url;
				}
			})
			.catch((err: any) => {
				// eslint-disable-next-line no-console
				console.error('SUBSCRIPTION DETAILS ERROR::', err);
			});
	};

	return (
		<Card className='rounded-1 p-0 m-0 h-100' shadow='sm' stretch>
			<CardBody className='py-3 px-3' isScrollable>
				<div className='d-flex flex-wrap gap-3'>
					{list.map((item: TPaymentMethod, index: number) => (
						<div
							ref={list.length === index + 1 ? lastMethodElementRef : null}
							key={item.id}
							id={item.id}>
							<PaymentMethodItem {...item} />
						</div>
					))}
					{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
					<div className={styles.addPaymentMethodCard} onClick={getStripeDetails}>
						<span className='text-primary fw-medium'>Add payment method</span>
					</div>
				</div>

				{isLoading && (
					<div className='text-center mt-3'>
						<Spinner color='primary' />
					</div>
				)}
			</CardBody>
		</Card>
	);
};

const Wallet = ({ walletBalance, onAddFunds }: TWalletComponent) => {
	const [activeTab, setActiveTab] = useState<TTab | any>(
		getTabQueryParam({ key: 'wallet_tab', defaultValue: 'TRANSACTIONS', isUppercase: true }),
	);
	const styles = useListViewStyles();
	const [paymentMethods, setPaymentMethods] = useState<TPaymentMethod[]>([]);
	const [transactions, setTransactions] = useState<any>([]);
	const [isLoading, setIsLoading] = useState({ transactions: false, paymentMethods: false });
	const [hasMore, setHasMore] = useState({ transactions: true, paymentMethods: true });
	const [currentPage, setCurrentPage] = useState(1);
	const hasInitialFetch = useRef(false);

	const getPaymentMethodsList = (lastId?: string) => {
		const payload = {
			limit: 10,
			...(lastId && { starting_after: lastId }),
		};
		setIsLoading((prev) => ({ ...prev, paymentMethods: true }));
		getPaymentMethodsAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					// eslint-disable-next-line no-unsafe-optional-chaining
					setPaymentMethods([...paymentMethods, ...data?.data?.data]);
					setHasMore((prev) => ({ ...prev, paymentMethods: data.data.has_more }));
				}
			})
			.catch(() => setPaymentMethods([]))
			.finally(() => setIsLoading((prev) => ({ ...prev, paymentMethods: false })));
	};

	const getTransactionList = (page: number) => {
		const payload = {
			limit: 10,
			page,
		};
		setCurrentPage(page);
		setIsLoading((prev) => ({ ...prev, transactions: true }));
		getTransactionsAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					// eslint-disable-next-line no-unsafe-optional-chaining
					setTransactions((prev: any) => [...prev, ...data?.data?.transactions]);
					setHasMore((prev) => ({
						...prev,
						transactions: !data.data.end_of_transactions,
					}));
				}
			})
			.catch(() => setTransactions([]))
			.finally(() => setIsLoading((prev) => ({ ...prev, transactions: false })));
	};

	useEffect(() => {
		if (!hasInitialFetch.current) {
			hasInitialFetch.current = true;
			getPaymentMethodsList();
			getTransactionList(1);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<div className='row g-3'>
				<div className='col-12'>
					<AvailableBalanceCard onAddFunds={onAddFunds} walletBalance={walletBalance} />
				</div>

				<div className='col-12'>
					<Tabs setActiveTab={setActiveTab} activeTab={activeTab} />
				</div>
			</div>

			<div className={classNames('row mt-3', styles.listContainer)}>
				{activeTab === 'TRANSACTIONS' ? (
					<div className='col-12'>
						<TransactionList
							list={transactions}
							isLoading={isLoading.transactions}
							hasMore={hasMore.transactions}
							getMoreData={() => getTransactionList(currentPage + 1)}
						/>
					</div>
				) : (
					<div className='col-12'>
						<PaymentMethods
							list={paymentMethods}
							isLoading={isLoading.paymentMethods}
							hasMore={hasMore.paymentMethods}
							getMoreData={(lastId: string) => getPaymentMethodsList(lastId)}
						/>
					</div>
				)}
			</div>
		</>
	);
};

export default Wallet;
