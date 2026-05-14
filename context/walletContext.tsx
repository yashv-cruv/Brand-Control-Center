import React, {
	createContext,
	useContext,
	useEffect,
	useState,
	ReactNode,
	useMemo,
	useCallback,
} from 'react';
import { useOptionsStore } from '@providers/store';
import { getWalletBalanceAPI } from '@lib/api/wallet';

// Define wallet types
interface WalletData {
	balance: number;
	// Add other wallet properties as needed from the API response
}

interface WalletContextType {
	walletData: WalletData | null;
	isLoading: boolean;
	error: string | null;
	hasWalletPermission: boolean;
	refreshWallet: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

interface WalletProviderProps {
	children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
	const [walletData, setWalletData] = useState<WalletData | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Get permissions from options store
	const { permissions } = useOptionsStore();

	// Check if user has wallet permission (view permission for wallet)
	const hasWalletPermission = Boolean(permissions?.wallet?.view);

	const fetchWalletData = useCallback(async () => {
		if (!hasWalletPermission) {
			return;
		}

		setIsLoading(true);
		setError(null);

		try {
			const data = await getWalletBalanceAPI();
			if (data.code === 200) {
				const { balance } = data.data;
				setWalletData({
					balance: balance / 100, // Convert from cents to dollars, same as CommonWalletDrawer
				});
			} else {
				throw new Error('Failed to fetch wallet data');
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred');
		} finally {
			setIsLoading(false);
		}
	}, [hasWalletPermission]);

	const refreshWallet = useCallback(async () => {
		await fetchWalletData();
	}, [fetchWalletData]);

	// Fetch wallet data when permissions change and user has wallet permission
	useEffect(() => {
		if (hasWalletPermission) {
			fetchWalletData();
		} else {
			// Clear wallet data if permission is revoked
			setWalletData(null);
			setError(null);
		}
	}, [hasWalletPermission, fetchWalletData]);

	const contextValue = useMemo<WalletContextType>(
		() => ({
			walletData,
			isLoading,
			error,
			hasWalletPermission,
			refreshWallet,
		}),
		[walletData, isLoading, error, hasWalletPermission, refreshWallet],
	);

	return <WalletContext.Provider value={contextValue}>{children}</WalletContext.Provider>;
};

// Custom hook to use wallet context
export const useWallet = (): WalletContextType => {
	const context = useContext(WalletContext);
	if (context === undefined) {
		throw new Error('useWallet must be used within a WalletProvider');
	}
	return context;
};
