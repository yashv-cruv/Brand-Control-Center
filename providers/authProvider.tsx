import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';
import { autoBrandSwitch } from '@common/auth/autoBrandSwitch';
import Spinner from '@components/bootstrap/Spinner';
import GenericModal from '@components/GenericModal';
import { PUBLIC_PATHS } from './optionsProvider';
import { useOptionsStore } from './store';

/**
 * AUTH PROVIDER – LOGIC FLOW
 *
 * Purpose:
 * - Automatically switch brand based on `brand-id` in the URL
 * - Protect private routes
 * - Show loader while checking / switching brand
 */

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const router = useRouter();
	const optionStore = useOptionsStore.getState();

	const [isLoading, setIsLoading] = useState(true);
	const [showNoAccessModal, setShowNoAccessModal] = useState(false);

	const handleAutoSwitch = useCallback(() => {
		const brandIdFromPath = router.query['brand-id'] as string | undefined;
		const isBrandIdValid = Number.isNaN(brandIdFromPath);
		setIsLoading(true);

		// Allow PUBLIC PATHS without any checks
		if (PUBLIC_PATHS.includes(router.pathname)) {
			setIsLoading(false);
			return;
		}

		// If no brand-id or invalid brand-id → allow page
		if (!brandIdFromPath || isBrandIdValid) {
			setIsLoading(false);
			return;
		}

		const currentBrandId = optionStore.brand?.brand_id;
		const accessToken = optionStore.user?.access_token;

		// If already on the same brand → allow page
		if (currentBrandId === Number(brandIdFromPath)) {
			setIsLoading(false);
			return;
		}

		// If user is not logged in → allow page (no switch possible)
		if (!accessToken) {
			setIsLoading(false);
			return;
		}

		// Attempt AUTO BRAND SWITCH
		autoBrandSwitch({
			targetBrandId: brandIdFromPath,
			userToken: accessToken,
			callback: (status) => {
				if (status === 'success') {
					// Todo: Add success scenario logic here if needed
					return;
				}
				// Auto brand switch failed — show no-access modal, navigation happens on user confirmation
				setIsLoading(false);
				setShowNoAccessModal(true);
			},
		});
	}, [optionStore, router]);

	useEffect(() => {
		if (!router.isReady) return;

		handleAutoSwitch();
	}, [router.isReady, router.query]);

	if (isLoading) {
		return (
			<div className='min-vh-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	return (
		<>
			{children}
			<GenericModal
				isOpen={showNoAccessModal}
				isStaticBackdrop
				config={{
					id: 'no-brand-access',
					title: 'Access Denied',
					message: 'You do not have permission to access this brand.',
					buttons: [{ name: 'Go Back', action: 'close', color: 'primary' }],
				}}
				onClose={() => {
					setShowNoAccessModal(false);
					router.replace('/');
				}}
			/>
		</>
	);
};
