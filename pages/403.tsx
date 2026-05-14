import React, { useState } from 'react';
import Head from 'next/head';
import Icon from '@components/icon/Icon';
import { logout } from '@common/auth';
import Spinner from '@components/bootstrap/Spinner';
import PageWrapper from '../layout/PageWrapper/PageWrapper';
import { publicPagesMenu } from '../menu';
import Page from '../layout/Page/Page';
import Button from '../components/bootstrap/Button';
import { useTabSynchronization } from '../hooks/useTabSynchronization';

const Page403 = () => {
	const [isLoading, setIsLoading] = useState(false);
	const { triggerActionAcrossTabs } = useTabSynchronization('logout');

	const handleLogout = async () => {
		setIsLoading(true);
		try {
			await logout();
			triggerActionAcrossTabs('/login');
			localStorage.clear();
		} catch (error) {
			console.log('Error in logout function in unauthorized page::', error);
			setIsLoading(false);
		}
	};

	return (
		<PageWrapper>
			<Head>
				<title>{publicPagesMenu.page403.text}</title>
			</Head>
			<Page>
				<div className='row d-flex align-items-center g-2 h-100'>
					<div className='col-12 d-flex flex-column justify-content-center align-items-center gap-3'>
						<div className='d-flex align-items-center justify-content-center rounded-circle bg-info w-50px h-50px'>
							<Icon icon='LockOutline' color='light' size='2x' />
						</div>
						<div
							className='text-dark fw-bold text-center'
							style={{ fontSize: 'calc(1rem + 1vw)' }}>
							Access Denied
						</div>
						<div
							className='text-dark fw-medium text-gray-700 text-center'
							style={{ fontSize: 'calc(0.5rem + 0.5vw)' }}>
							You don’t have permission to access this page
							<br />
							Please contact your Admin for assistance.
						</div>
						<Button
							className='py-2 border-radius-12'
							color='primary'
							isLight
							isDisable={isLoading}
							onClick={() => handleLogout()}>
							{isLoading && <Spinner inButton isSmall />}
							Login as a different user
						</Button>
					</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default Page403;
