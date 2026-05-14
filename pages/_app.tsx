import React, { useEffect, useState } from 'react';
import type { AppProps } from 'next/app';
import { ThemeProvider } from 'react-jss';
import { ToastContainer } from 'react-toastify';
import { ReactNotifications } from 'react-notifications-component';
import { appWithTranslation } from 'next-i18next';
import 'react-phone-number-input/style.css';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { OptionsProvider } from '@providers/optionsProvider';
import Mounted from '@components/Mounted';
import deviceType from '@common/function/deviceDetect';
import { useOptionsStore } from '@providers/store';
import COLORS from '@common/data/enumColors';
import { ToastCloseButton } from '@components/bootstrap/Toasts';
import App from '@layout/App/App';
import AsideRoutes from '@layout/Aside/AsideRoutes';
import Portal from '@layout/Portal/Portal';
import Wrapper from '@layout/Wrapper/Wrapper';
import initLogRocket from '@lib/logrocket';
import PermissionHandler from '@providers/permissionHandler';
import { AuthProvider } from '@providers/authProvider';
import AgreementPreviewModal from '@common/partial/OnboardSteps/ServicesAgreement/AgreementPreviewModal';
import { updateTimeStampInSession } from '@common/auth';
import { RudderAnalyticsProvider } from '@providers/RudderAnalyticsProvider';
import CreateCommunityDrawer from '@common/partial/Manage/Communities/CreateCommunityDrawer';
import CreateGroupDrawer from '@common/partial/Manage/Loops/CreateGroupDrawer';
import { CurateActivityProvider } from '@common/partial/Curate/Context/Activity';
import { PermissionsProvider } from '../context/permissionsContext';
import { ThemeContextProvider } from '../context/themeContext';
import { WalletProvider } from '../context/walletContext';
import { ModalProvider } from '../context/modalHandlerContext';
import { getOS } from '../helpers/helpers';
import useDarkMode from '../hooks/useDarkMode';
import '../styles/styles.scss';

const MyApp = ({ Component, pageProps }: AppProps) => {
	const { isVisitorAdded, setIsVisitorAdded, setDeviceId, brand, user, role } = useOptionsStore();
	const [isAgreementOpen, setIsAgreementOpen] = useState(false);
	const router = useBrandRouter();
	const brandId = useOptionsStore.getState().brand?.brand_id;
	getOS();

	/**
	 * Dark Mode
	 */
	const { themeStatus } = useDarkMode();
	const theme = {
		theme: themeStatus,
		primary: COLORS.PRIMARY.code,
		secondary: COLORS.SECONDARY.code,
		success: COLORS.SUCCESS.code,
		info: COLORS.INFO.code,
		warning: COLORS.WARNING.code,
		danger: COLORS.DANGER.code,
		dark: COLORS.DARK.code,
		light: COLORS.LIGHT.code,
	};

	useEffect(() => {
		const { migrate_session_id: qGaiSessionId } = router.query;
		if (qGaiSessionId) {
			localStorage.setItem('qGaiSessionId', qGaiSessionId as string);
		}
	}, [router.query]);

	useEffect(() => {
		const loadFingerprint = async () => {
			const fp = await FingerprintJS.load();
			const result = await fp.get();
			if (!isVisitorAdded) {
				setIsVisitorAdded(true);
				await setDeviceId(result.visitorId);
			}
		};

		loadFingerprint();
		initLogRocket();
		updateTimeStampInSession();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (brand?.terms_detail === null && brandId && role === 'Owner') {
			setTimeout(() => {
				setIsAgreementOpen(true);
			}, 2000);
		}
	}, [brand, brandId, role]);

	// effect for tab focus handling
	useEffect(() => {
		// Helper function for navigation logic
		const reloadOrNavigateToRoot = () => {
			setTimeout(() => {
				const currentPath = window.location.pathname;
				if (currentPath === '/') {
					window.location.reload();
				} else {
					try {
						window.location.replace('/');
					} catch (navError) {
						window.location.href = '/';
					}
				}
			}, 200);
		};

		const handleTabFocus = () => {
			try {
				// Check for brand changes
				const lastBrandChangeTime = localStorage.getItem('lastBrandChangeTime');
				const lastProcessedBrandChangeTime = sessionStorage.getItem(
					'lastProcessedBrandChangeTime',
				);

				// NEW: Check for authentication changes
				const lastAuthChangeTime = localStorage.getItem('lastAuthChangeTime');
				const lastProcessedAuthChangeTime = sessionStorage.getItem(
					'lastProcessedAuthChangeTime',
				);

				// Process brand changes if needed
				if (
					lastBrandChangeTime &&
					(!lastProcessedBrandChangeTime ||
						lastProcessedBrandChangeTime < lastBrandChangeTime)
				) {
					// console.log('[Tab Focus] Processing brand change');
					sessionStorage.setItem('lastProcessedBrandChangeTime', lastBrandChangeTime);

					// Rest of your brand handling code...
					// const storedBrandString = localStorage.getItem('selectedBrand');
					const storedBrand = brandId;
					if (!storedBrand || !user) return;

					// Your existing brand change handling
					try {
						if (user) {
							// Force reload/navigation
							reloadOrNavigateToRoot();
						}
					} catch (parseError) {
						// console.error('[Tab Focus] Error parsing stored brand:', parseError);
					}
				}

				// NEW: Process authentication changes
				if (
					lastAuthChangeTime &&
					(!lastProcessedAuthChangeTime ||
						lastProcessedAuthChangeTime < lastAuthChangeTime)
				) {
					// console.log('[Tab Focus] Processing authentication change');
					sessionStorage.setItem('lastProcessedAuthChangeTime', lastAuthChangeTime);

					// Force reload to reflect the new authentication state
					reloadOrNavigateToRoot();
				}
			} catch (error) {
				// console.error('[Tab Focus] Error checking application consistency:', error);
			}
		};

		// Add event listener for when the tab gains focus
		window.addEventListener('focus', handleTabFocus);

		// Clean up the event listener on component unmount
		return () => {
			window.removeEventListener('focus', handleTabFocus);
		};
	}, [user, brandId]);
	// setUser

	return (
		// <SessionProvider>
		<AuthProvider>
			<OptionsProvider deviceType={deviceType()}>
				<RudderAnalyticsProvider>
					<PermissionsProvider>
						<WalletProvider>
							<ThemeContextProvider>
								<ThemeProvider theme={theme}>
									{/* <TourProvider
						steps={steps}
						styles={styles}
						showNavigation={false}
						showBadge={false}> */}
									<ModalProvider>
										<CurateActivityProvider>
											<Mounted>
												<App>
													<AsideRoutes />
													<PermissionHandler>
														<Wrapper>
															<Component {...pageProps} />
														</Wrapper>
													</PermissionHandler>
												</App>
											</Mounted>

											<Portal id='portal-notification'>
												<ReactNotifications />
											</Portal>
											<ToastContainer
												closeButton={ToastCloseButton}
												toastClassName='toast show'
											/>
											<AgreementPreviewModal
												isOpen={isAgreementOpen}
												setIsOpen={setIsAgreementOpen}
											/>
											<CreateCommunityDrawer />
											<CreateGroupDrawer />
										</CurateActivityProvider>
									</ModalProvider>
									{/* </TourProvider> */}
								</ThemeProvider>
							</ThemeContextProvider>
						</WalletProvider>
					</PermissionsProvider>
				</RudderAnalyticsProvider>
			</OptionsProvider>
		</AuthProvider>
		// </SessionProvider>
	);
};

export default appWithTranslation(MyApp /* , nextI18NextConfig */);
