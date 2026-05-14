import { logout } from '@common/auth';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/router';
import { ReactNode, useEffect } from 'react';

// eslint-disable-next-line consistent-return
const RedirectHandler = ({ children, redirectTo }: { children: ReactNode; redirectTo: string }) => {
	const router = useRouter();
	const pathname = usePathname();

	useEffect(() => {
		//* If from_username is exists in param and public path "/signup" so logour and redirect to signup
		if (router.query.from_username || router.query.utm_campaign === 'user_invite') {
			logout({ redirectTo: '' });
		} else {
			router.replace(redirectTo);
		}

		//* BEFORE
		// router.replace(redirectTo);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (pathname === redirectTo)
		// eslint-disable-next-line react/jsx-no-useless-fragment
		return <>{children}</>;
};

export default RedirectHandler;
