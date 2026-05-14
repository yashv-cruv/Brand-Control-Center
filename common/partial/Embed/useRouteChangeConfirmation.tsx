import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useEmbedStore } from '@common/partial/Embed/store';

interface UseRouteChangeConfirmationReturn {
	isOpen: boolean;
	handleProceed: () => void;
	handleCancel: () => void;
	type: string | undefined;
}

const useRouteChangeConfirmation = (): UseRouteChangeConfirmationReturn => {
	const router = useRouter();
	const { query } = router;
	const type = Array.isArray(query?.type) ? query.type[0] : query?.type;

	const { IsRedirection, setIsRedirection, IsFormikDirty } = useEmbedStore();

	const [isOpen, setIsOpen] = useState(false);
	const [pendingRoute, setPendingRoute] = useState<string | null>(null);
	const [allowNavigation, setAllowNavigation] = useState(false);

	useEffect(() => {
		const handleRouteChangeStart = (url: string) => {
			if (IsRedirection || !IsFormikDirty) {
				return;
			}

			if (allowNavigation) {
				setAllowNavigation(false);
				return;
			}

			setPendingRoute(url);
			setIsOpen(true);

			router.events.emit('routeChangeError');
			throw `Route change to ${url} was cancelled by the user.`;
		};

		router.events.on('routeChangeStart', handleRouteChangeStart);

		return () => {
			router.events.off('routeChangeStart', handleRouteChangeStart);
		};
	}, [router, allowNavigation, IsRedirection, IsFormikDirty]);

	const handleProceed = () => {
		if (pendingRoute) {
			setAllowNavigation(true);
			router.push(pendingRoute).catch((err) => {
				console.error('Navigation failed:', err);
			});
			setIsOpen(false);
			setIsRedirection(false);
		}
	};

	const handleCancel = () => {
		setIsOpen(false);
		setPendingRoute(null);
	};

	return { isOpen, handleProceed, handleCancel, type };
};

export default useRouteChangeConfirmation;
