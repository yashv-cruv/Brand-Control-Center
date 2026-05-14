import Head from 'next/head';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Card, { CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import Button from '@components/bootstrap/Button';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { brandOwnershipTransferAcceptAPI, brandOwnershipTransferDetailsAPI } from '@lib/api/roles';
import { useEffect, useState } from 'react';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';

const TransferOwnership: NextPage = () => {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingBtn, setIsLoadingBtn] = useState(false);
	const [isLinkExpired, setLinkExpired] = useState(false);
	const [brand, setBrand] = useState({
		name: '',
		logo: '',
		community: 0,
		email: '',
	});

	const title = isLinkExpired ? 'Link Expired' : 'Join As Brand Owner';
	const subtitle = isLinkExpired
		? 'This ownership transfer request has expired. Please contact the current brand owner to resend a new request.'
		: 'Accept ownership and get full access to manage the brand’s settings, users, content, and more.';
	const buttonText = isLinkExpired ? 'Log In' : 'Accept and Continue';

	useEffect(() => {
		const { token }: any = router.query;

		if (token) {
			const modifiedToken = token.replace(/ /g, '+');
			brandOwnershipTransferDetailsAPI(decodeURIComponent(modifiedToken))
				.then((data: any) => {
					if (data.code === 200) {
						setBrand({
							name: data.data.brand.name,
							logo: data.data.brand.logo,
							community: data.data.brand.no_of_community,
							email: data.data.user.email,
						});
					}
					setLinkExpired(false);
				})
				.catch((error) => {
					if (error.response.data.code === '5296') {
						showNotification('', error.response.data.message);
					} else if (error.response.data.code === '5297') {
						showNotification('', error.response.data.message);
					} else {
						showNotification('Error', 'Something went wrong. Please try again later.');
					}
					setLinkExpired(true);
				})
				.finally(() => setIsLoading(false));
		}
		setIsLoading(true);
	}, [router.query]);

	const handleButtonClick = () => {
		const { token }: any = router.query;
		const modifiedToken = token.replace(/ /g, '+');
		if (modifiedToken) {
			setIsLoadingBtn(true);
			brandOwnershipTransferAcceptAPI(modifiedToken)
				.then((data) => {
					if (data.code === 200) {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Brand Ownership Transferred Successfully
							</>,
							'',
						);
						router.push('/login');
					}
				})
				.finally(() => setIsLoadingBtn(false));
		}
	};

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Transfer Ownership</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>

			<Page>
				<GenuinLogo className='logo' />

				<Card className='m-sm-auto main-card'>
					{isLoading ? (
						<div className='d-flex align-items-center justify-content-center h-100'>
							<Spinner />
						</div>
					) : (
						<div className='row g-4'>
							<div className='col-lg-12 px-0 text-center'>
								<CardTitle tag='h5' className='text-gray-900 fw-semibold mb-3'>
									{title}
								</CardTitle>
								<CardSubTitle tag='p' className='text-gray-700 fw-normal py-3'>
									{subtitle}
								</CardSubTitle>
							</div>

							{!isLinkExpired && (
								<>
									<div className='col-lg-12 px-0 text-center'>
										<CardSubTitle tag='p' className='text-gray-700 fw-normal'>
											Log in with{' '}
											<span className='fw-semibold'>{brand.email}.</span>
										</CardSubTitle>
									</div>

									<div className='choose-brand-card d-flex align-items-center justify-content-between cursor-default'>
										<div className='choose-brand-col d-flex align-items-center'>
											<Avatar
												src={brand.logo || defaultImg('user')}
												size={40}
												placeholder=''
												onError={(e) => onImageError(e, 'user')}
											/>
											<div>
												<h6 className='h6 text-capitalize fw-semibold'>
													{brand.name}
												</h6>
												<p className='m-0'>{brand.community} communities</p>
											</div>
										</div>
									</div>
								</>
							)}

							<div className='col-12 d-flex justify-content-center mb-4 px-0'>
								<Button
									color='dark'
									className='w-100'
									type='submit'
									isDisable={isLoadingBtn}
									tag={isLinkExpired ? 'a' : 'button'}
									to={isLinkExpired ? '/login' : undefined}
									onClick={isLinkExpired ? undefined : handleButtonClick}>
									{isLoadingBtn && <Spinner isSmall className='me-2' />}
									{buttonText}
								</Button>
							</div>
						</div>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default TransferOwnership;
