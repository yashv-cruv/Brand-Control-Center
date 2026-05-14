import { NextPage } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import { createUseStyles } from 'react-jss';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import PaymentSuccess from '@assets/img/success.svg';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import Button from '@components/bootstrap/Button';
import { useOptionsStore } from '@providers/store';
import { useEffect } from 'react';

const useStyles = createUseStyles({
	brandLogo: {
		margin: '16px auto 32px',
	},
});

const Index: NextPage = () => {
	const { isMobile } = useOptionsStore();
	const classes = useStyles();

	const deepLink = localStorage.getItem('deeplink') || null;

	useEffect(() => {
		if (!isMobile) {
			window.location.replace('/');
		}
	}, [isMobile]);

	if (isMobile) {
		return (
			<PageWrapper>
				<Head>
					<title>Payment success</title>
					<meta
						name='viewport'
						content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
					/>
					<meta name='description' content='' key='desc' />
				</Head>
				<Page>
					<GenuinLogo className={classes.brandLogo} />

					<div className='row mt-5'>
						<div className='col-md-12 text-center'>
							<Image src={PaymentSuccess} width={140} height={120} alt='Success' />

							<h5 className='fw-semibold mt-4'>Payment successfull!</h5>
							<p>
								You can use the Brand Control Center on your desktop to build,
								manage and market your communities. And also build communities on
								the go using Genuin App.
							</p>
						</div>
						<div className='col-md-12 mt-3 text-center'>
							<Button
								type='button'
								color='dark'
								tag='a'
								href={deepLink || '/'}
								icon={deepLink ? '' : 'HolidayVillage'}>
								{deepLink ? 'Open Genuin App' : 'Homepage'}
							</Button>
						</div>
					</div>
				</Page>
			</PageWrapper>
		);
	}

	return null;
};

export default Index;
