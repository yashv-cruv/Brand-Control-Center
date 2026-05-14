import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import classNames from 'classnames';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardBody } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { getBrandProfileAPI, loginIntoAdreelsAPI } from '@lib/api/brand';
import Button from '@components/bootstrap/Button';
import { updateBrandSettingsAPI } from '@lib/api/v2/brand';
import { dashboardPagesMenu } from '../../../../menu';

type TAdreelsData = {
	access_token: string;
	customer_type: string;
	first_login: boolean;
	frontend_tour: boolean;
	is_genuine_login: boolean;
	is_google_login: boolean;
	is_profile_complete: boolean;
	is_subscribe: boolean;
	name: string;
	profile_image: string;
	reset_token: string;
	role: number;
};

type TBrandProfile = {
	monitization_url?: string;
	brand_id?: string;
	uuid?: string;
	nickname?: string;
	phone?: string;
	name?: string;
	email?: string;
	[key: string]: any;
};

const Index: NextPage = () => {
	const [brandProfile, setBrandProfile] = useState<TBrandProfile | null>(null);
	const [adreelsData, setAdreelsData] = useState<TAdreelsData | null>(null);
	const [isFetching, setIsFetching] = useState(true);

	const loginIntoAdreels = (brand: any) => {
		const payload = {
			headers: {
				'x-auth-brand-profile-token': brand.profile_token,
				Authorization: 'bdb85f0fc743dc51d861f6ea459b023dd80cd06aa1c942169e4a34292f5ebc45',
			},
			data: {
				brand_id: brand?.brand_id,
				brand_name: brand.name ?? '',
				master_user_email: brand?.email,
				master_user_nickname: brand.nickname,
				master_user_uuid: brand.uuid,
				phone_no: brand.phone_no,
			},
		};
		loginIntoAdreelsAPI(payload)
			.then(async (data) => {
				await updateBrandSettingsAPI({
					ad_creative_ssai_tag_id: data?.ssai_tag_id,
					ad_creative_vast_tag_id: data?.vast_tag_id,
					monetization_config: data?.monetization_config,
				});

				if (data.access_token) {
					setAdreelsData(data);
				}
			})
			.catch((error) => {
				console.error('LOGIN INTO ADREELS ERROR::', error);
				setAdreelsData(null);
			})
			.finally(() =>
				setTimeout(() => {
					setIsFetching(false);
				}, 1000),
			);
	};

	const getBrandProfile = () => {
		getBrandProfileAPI({ want_cb_user_token: true })
			.then((data) => {
				if (!data.data.monitization_url) {
					loginIntoAdreels({
						uuid: data.data.user_id,
						nickname: data.data.nickname,
						phone_no: data.data.phone,
						name: data.data.name,
						profile_token: data.brand_profile_token,
						email: data.data.email,
						brand_id: data.data.brand_id,
					});
				} else {
					// If monitization_url exists, we can stop loading
					setIsFetching(false);
				}
				setBrandProfile(data.data);
			})
			.catch((error) => {
				console.error('GET BRAND PROFILE ERROR::', error);
				setIsFetching(false);
			});
	};

	const cacheBuster = new Date().getTime();

	const adreelsLoginURL = `${process.env.NEXT_PUBLIC_ADREELS_URL}?access_token=${adreelsData?.access_token}&customer_type=${adreelsData?.customer_type}&first_login=${adreelsData?.first_login}&frontend_tour=${adreelsData?.frontend_tour}&is_genuine_login=${adreelsData?.is_genuine_login}&is_google_login=${adreelsData?.is_google_login}&is_profile_complete=${adreelsData?.is_profile_complete}&is_subscribe=${adreelsData?.is_subscribe}&name=${adreelsData?.name}&profile_image=${adreelsData?.profile_image}&reset_token=${adreelsData?.reset_token}&role=${adreelsData?.role}&cb=${cacheBuster}`;
	const monitizationUrl = brandProfile?.monitization_url || '';
	useEffect(() => {
		getBrandProfile();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>{dashboardPagesMenu.monetize.text}</title>
			</Head>

			<Page container='fluid'>
				<Card stretch className='rounded-4'>
					<CardBody
						className={classNames('p-0', {
							'rounded-1 bg-gray-100':
								!brandProfile?.monitization_url && !adreelsData?.access_token,
						})}
						isScrollable>
						{isFetching && (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						)}

						{!brandProfile?.monitization_url &&
							!adreelsData?.access_token &&
							!isFetching && (
								<div className='h-100 d-flex flex-column align-items-center justify-content-center gap-2'>
									<p>Oops, Something went wrong. Please try again.</p>
									<Button
										color='primary'
										onClick={() => {
											setIsFetching(true);
											loginIntoAdreels(brandProfile);
										}}>
										Try Again
									</Button>
								</div>
							)}

						{(brandProfile?.monitization_url || adreelsData?.access_token) && (
							<iframe
								className='h-100 w-100'
								src={monitizationUrl || adreelsLoginURL}
								title='Adreels Dashboard'
								allow='clipboard-write'
							/>
						)}
					</CardBody>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
