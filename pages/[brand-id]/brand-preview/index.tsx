import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { HomeIcon, LatestIcon, MoreIcon, PopularIcon } from '@assets/icons/brandPreviewIcon';
import { dashboardPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	const [brandObject, setBrandObject] = useState<any>({});

	useEffect(() => {
		const brandData = localStorage.getItem('brand_elements');
		if (brandData) {
			setBrandObject(JSON.parse(brandData));
		}
	}, []);

	return (
		<PageWrapper className='p-0'>
			<Head>
				<title>{brandObject?.title || dashboardPagesMenu.brandPreview.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<link
					href='https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&family=Montserrat:ital,wght@0,100..900;1,100..900&family=Open+Sans:ital,wght@0,300..800;1,300..800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Roboto:ital,wght@0,100;0,300;0,400;0,500;0,700;0,900;1,100;1,300;1,400;1,500;1,700;1,900&display=swap'
					rel='stylesheet'
				/>
				{brandObject?.favicon && (
					<link rel='icon' href={brandObject?.favicon} sizes='any' />
				)}

				{brandObject?.description && (
					<meta name='description' content={brandObject?.description} />
				)}
			</Head>
			<div
				className='d-flex z-2 border-bottom bg-gray-100'
				style={{
					height: '76px',
				}}>
				<nav className='brand-container d-flex w-100 align-items-center justify-content-between'>
					<div
						className='h-42px overflow-hidden w-100'
						style={{
							maxWidth: '148px',
						}}>
						{brandObject?.brandLogo ? (
							<>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={brandObject?.brandLogo}
									alt='brand_logo'
									className='object-fit-cover h-42px'
								/>
							</>
						) : (
							<p>Brand Logo</p>
						)}
					</div>
					<div>
						{brandObject?.sloganImage ? (
							<div
								className='h-36px w-100 overflow-hidden'
								style={{
									maxWidth: '314px',
								}}>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={brandObject?.sloganImage}
									alt='brand_slogan'
									className='w-100 object-fit-cover'
								/>
							</div>
						) : (
							<h1
								style={{
									fontFamily: brandObject?.slogan?.font,
									fontWeight: brandObject?.slogan?.fontWeight,
								}}>
								{brandObject?.slogan?.text}
							</h1>
						)}
					</div>

					<div />
				</nav>
			</div>
			<section
				className='brand-container'
				style={{
					overflow: 'clip',
					height: 'calc(100% - 74px)',
				}}>
				<div className='row'>
					<div className='col-3'>
						<div className='d-flex flex-column w-100 '>
							<span className='brand-sidenav-button'>
								<HomeIcon />
								Home
							</span>
							<span className='brand-sidenav-button'>
								<PopularIcon /> Popular
							</span>
							<span className='brand-sidenav-button'>
								<LatestIcon />
								Latest
							</span>
							<span className='brand-sidenav-button'>
								<MoreIcon />
								More
							</span>
						</div>
					</div>
					<div className='col-4 brand-post'>
						<p>Your posts would appear here</p>
					</div>
					<div
						className='col-5 position-relative'
						style={{
							height: 'calc(100vh - 74px)',
						}}>
						<div className='d-flex flex-column mb-4 mt-3'>
							<div className='d-flex gap-3 align-items-center'>
								<div className='brand-grey h-36px w-36px rounded-circle' />
								<div
									className='brand-grey h-12px border-radius-10'
									style={{ width: '120px' }}
								/>
								<div
									className='brand-grey  h-12px border-radius-10'
									style={{ width: '80px' }}
								/>
							</div>
							<div className='d-flex flex-column w-100 gap-2 mt-2'>
								<div className='brand-grey h-12px border-radius-10 w-100' />
								<div className='brand-grey w-100  h-12px border-radius-10 w-100' />
							</div>
						</div>

						<hr />

						<div className='d-flex flex-column mb-4'>
							<div
								className='brand-grey ms-3 h-12px border-radius-10 '
								style={{ width: '84px' }}
							/>
							<div className='ms-3 me-4 mt-3 d-flex align-items-center justify-content-between'>
								<div className='d-flex gap-3 align-items-center'>
									<div className='brand-grey h-30px w-30px rounded-circle' />
									<div
										className='brand-grey h-12px border-radius-10'
										style={{
											width: '84px',
										}}
									/>
								</div>
								<div className='d-flex gap-2'>
									<div
										className='brand-grey h-22px border-radius-4'
										style={{
											width: '120px',
										}}
									/>
									<div
										className='brand-grey h-22px border-radius-4'
										style={{
											width: '22px',
										}}
									/>
								</div>
							</div>

							<div className='d-flex justify-content-between border-radius-8 border margin-top-10 margin-left-48 p-4'>
								<div
									className='brand-grey h-12px border-radius-10'
									style={{
										width: '84px',
									}}
								/>
								<div
									className='brand-grey h-12px border-radius-10'
									style={{
										width: '48px',
									}}
								/>
							</div>
						</div>

						<hr />

						<div className='d-flex'>
							<div
								className='brand-grey h-12px border-radius-10'
								style={{ width: '144px' }}
							/>
						</div>

						<hr />

						<div className='d-flex flex-column gap-4 overflow-y-auto'>
							<div className='d-flex flex-column w-100 gap-2'>
								<div className='d-flex gap-2 align-items-center'>
									<div className='brand-grey h-22px w-22px rounded-circle' />
									<div
										className='brand-grey h-12px border-radius-10'
										style={{
											width: '84px',
										}}
									/>
								</div>
								<div className='brand-grey h-12px border-radius-4 w-100' />
								<div className='brand-grey h-12px border-radius-4 w-100' />
							</div>

							<div className='d-flex flex-column w-100 gap-2'>
								<div className='d-flex gap-2 align-items-center'>
									<div className='brand-grey h-22px w-22px rounded-circle' />
									<div
										className='brand-grey h-12px border-radius-10'
										style={{
											width: '84px',
										}}
									/>
								</div>
								<div className='brand-grey h-12px border-radius-4 w-100' />
								<div className='brand-grey h-12px border-radius-4 w-100' />
							</div>

							<div className='d-flex flex-column w-100 gap-2'>
								<div className='d-flex gap-2 align-items-center'>
									<div className='brand-grey h-22px w-22px rounded-circle' />
									<div
										className='brand-grey h-12px border-radius-10'
										style={{
											width: '84px',
										}}
									/>
								</div>
								<div className='brand-grey h-12px border-radius-4 w-100' />
								<div className='brand-grey h-12px border-radius-4 w-100' />
							</div>
						</div>
						<div className='bg-white border-top bottom-0 d-flex gap-3 p-3 position-absolute start-0 w-100'>
							<div className='d-flex w-100 border-radius-12 border p-2'>
								<div
									className='brand-grey h-8px border-radius-4'
									style={{
										width: '120px',
									}}
								/>
							</div>

							<div className='brand-grey h-22px w-22px border-radius-4' />
							<div className='brand-grey h-22px w-22px border-radius-4' />
						</div>
					</div>
				</div>
			</section>
		</PageWrapper>
	);
};

export default Index;
