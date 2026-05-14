import { useState, useEffect } from 'react';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Icon from '@components/icon/Icon';
import {
	getModalQueryParam,
	deleteQueryParams,
	updateQueryParams,
} from '@common/function/handleQueryParam';
import { USDformatCurrency } from '../../helpers/helpers';
import { useWallet } from '../../context/walletContext';
import Wallet from './Wallet';
import AddFundsForm from './Wallet/AddFundsForm';

const CommonWalletDrawer = () => {
	const [isDrawerOpen, setIsDrawerOpen] = useState(getModalQueryParam({ modalName: 'wallet' }));
	const [step, setStep] = useState<'DEFAULT' | 'ADD_FUNDS'>('DEFAULT');

	// Use wallet context instead of local state
	const { walletData, hasWalletPermission, refreshWallet } = useWallet();
	const walletBalance = walletData?.balance ?? 0;
	// const formattedWalletBalance =
	// 	walletBalance > 1000 ? formatLargeNumber(walletBalance) : walletBalance.toString();
	const onClose = () => {
		setIsDrawerOpen(false);
		setStep('DEFAULT');
		deleteQueryParams({ paramsToDelete: ['modal', 'wallet_tab'] });
	};

	// Refresh wallet data when drawer opens
	useEffect(() => {
		if (isDrawerOpen && hasWalletPermission) {
			refreshWallet();
		}
	}, [isDrawerOpen, hasWalletPermission, refreshWallet]);

	// Don't render if user doesn't have wallet permission
	if (!hasWalletPermission) {
		return null;
	}

	return (
		<>
			<Button
				icon='AccountBalanceWallet'
				color='success'
				isLight
				onClick={() => {
					updateQueryParams([
						{ key: 'modal', value: 'wallet' },
						{ key: 'wallet_tab', value: 'transactions' },
					]);
					setIsDrawerOpen(true);
				}}>
				{USDformatCurrency(walletBalance)}
			</Button>

			{isDrawerOpen && (
				<OffCanvas
					setOpen={onClose}
					isOpen={isDrawerOpen}
					titleId='wallet'
					style={{ minWidth: '460px' }}>
					<OffCanvasHeader setOpen={onClose}>
						<OffCanvasTitle id='wallet' className='fw-semibold text-gray-900'>
							{step === 'ADD_FUNDS' && (
								<Icon
									icon='ArrowBack'
									size='lg'
									className='me-3 cursor-pointer'
									onClick={() => setStep('DEFAULT')}
								/>
							)}
							{step === 'DEFAULT' ? 'Wallet' : 'Add funds to Genuin'}
						</OffCanvasTitle>
					</OffCanvasHeader>
					<OffCanvasBody>
						{step === 'DEFAULT' && (
							<Wallet
								onAddFunds={() => setStep('ADD_FUNDS')}
								walletBalance={walletBalance ?? 0}
							/>
						)}
						{step === 'ADD_FUNDS' && <AddFundsForm goBack={() => setStep('DEFAULT')} />}
					</OffCanvasBody>
				</OffCanvas>
			)}
		</>
	);
};

export default CommonWalletDrawer;
