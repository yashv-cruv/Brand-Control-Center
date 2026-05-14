import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Button from '@components/bootstrap/Button';
import Head from 'next/head';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import Card from '@components/bootstrap/Card';
import { verifyEmailTokenAPI } from '@lib/api/onbording';
import SuccessIcon from '@assets/icons/success.png';
import { useOptionsStore } from '@providers/store';

const Index: NextPage = () => {
	const router = useRouter();
	const { pathname } = router;
	const { token } = router.query;
	const [verifyData, setVerifyData] = useState<any>({});
	const { user } = useOptionsStore();

	useEffect(() => {
		const fetchData = async () => {
			if (token) {
				try {
					const data = await verifyEmailTokenAPI(token as string);
					if (data) {
						setVerifyData(data);
					}
				} catch (error) {
					console.error('Error fetching data:', error);
				}
			}
		};

		fetchData();
	}, [token]);

	useEffect(() => {
		if (!user?.access_token && pathname !== '/signup' && pathname !== '/login') {
			router.replace('/verify-email');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleButtonClick = () => {
		if (user?.access_token && !verifyData.error) {
			router.replace('/');
		} else {
			router.replace('/login');
		}
	};

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>{verifyData.title}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<div className='m-sm-auto'>
					<Card className='main-card'>
						<div className='row'>
							<div className='col-md-12 text-center'>
								<p className='fw-semibold'>{verifyData.title}</p>
								<img
									src={SuccessIcon}
									width={184}
									height={200}
									className='my-4'
									alt='Success'
								/>
								<p className='mt-3'>{verifyData.subtitle}</p>
								<Button
									type='button'
									color='primary'
									className='mt-4'
									onClick={handleButtonClick}>
									{!verifyData.error && user?.access_token
										? 'Let’s get started'
										: 'Go to Login'}
								</Button>
							</div>
						</div>
					</Card>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default Index;
