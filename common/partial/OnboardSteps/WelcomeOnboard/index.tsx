import React from 'react';
import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import Icon from '@components/icon/Icon';
import Card, { CardBody, CardLabel, CardTitle } from '@components/bootstrap/Card';
import Alert from '@components/bootstrap/Alert';
import Avatar from '@components/Avatar';
import WelcomeOnboardImg from '@assets/img/welcome-onboard.png';
import { useOptionsStore } from '@providers/store';
import { defaultImg } from '@common/function/onImageError';
import { dashboardPagesMenu } from '../../../../menu';

// TODO: Handle redirect to Manage Loops when path is created.

const WelcomeOnboard = () => {
	const { brand, user } = useOptionsStore();

	return (
		<>
			<Card className='w-100 p-4 rounded-1'>
				<CardBody className='h-100 p-0'>
					<div className='row'>
						<div className='col-12'>
							<Alert
								isLight
								color='success'
								borderWidth={0}
								className='justify-content-between'>
								<div>
									<CardLabel className='mb-2'>
										<CardTitle tag='h4' className='h3 text-black'>
											Welcome to community reimagined!
											<Icon
												icon='CheckCircleFilled'
												color='success'
												size='lg'
												className='ms-2'
											/>
										</CardTitle>
									</CardLabel>
									<p className='m-0 text-gray-900 fw-medium'>
										Your community is successfully created and ready to go.
									</p>
								</div>

								<div className='d-flex py-1 px-2 bg-body rounded-1 gap-2 flex-nowrap'>
									<Avatar
										size={48}
										color='light'
										src={brand?.logo || defaultImg('user')}
									/>
									<div className='d-flex flex-column flex-nowrap justify-content-center'>
										<span className='text-gray-900 fs-6 fw-semibold'>
											{brand?.name}
										</span>
										<span className='text-gray-800 small'>{user?.email}</span>
									</div>
								</div>
							</Alert>
						</div>
					</div>
					<div className='row mt-3'>
						<div className='col-12 d-flex gap-3 justify-content-center'>
							<div>
								<CardLabel className='mb-3'>
									<CardTitle className='h text-black fw-semibold'>
										Here are some ways you can start engaging with us:
									</CardTitle>
								</CardLabel>

								<ul className='row g-4 ms-1'>
									<li className='fw-semibold text-gray-900 col-12'>
										Share your excitement on social media:{' '}
										<span className='fw-normal'>
											Let your friends and followers know you've joined us!
											Use the hastags #OurCommunity and #WelcomOnboard.
										</span>
									</li>
									<li className='fw-semibold text-gray-900 col-12'>
										Spread the community through email:{' '}
										<span className='fw-normal'>
											Tell your contacts about our community. Feel free to use
											the email template we’ve provided [here].
										</span>
									</li>
									<li className='fw-semibold text-gray-900 col-12'>
										Promote to join the community:{' '}
										<span className='fw-normal'>
											Invite others to join us and be part of this amazing
											journey.
										</span>
									</li>
								</ul>
							</div>

							<div>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={WelcomeOnboardImg} alt='welcome-onboard' width={400} />
							</div>
						</div>
					</div>
				</CardBody>
			</Card>

			<Card className='p-4 rounded-1'>
				<CardBody className='w-100 p-0'>
					<CardLabel className='mb-3'>
						<CardTitle className='h text-black fw-semibold'>Start now !</CardTitle>
					</CardLabel>

					<div className='row'>
						<div className='col'>
							<Link
								href={generatePath(dashboardPagesMenu.grow.subMenu.onSite.path)}
								// href='/grow/on-site'
								className='text-decoration-none'>
								<Card className='d-flex align-items-center justify-content-center rounded-1 border p-4 gap-3 fw-medium m-0'>
									<Icon icon='ScreenShare' color='success' size='4x' />
									Embed Community
								</Card>
							</Link>
						</div>
						<div className='col'>
							<Link
								href={generatePath(dashboardPagesMenu.manage.subMenu.users.path)}
								// href='/manage/users'
								className='text-decoration-none'>
								<Card className='d-flex align-items-center justify-content-center rounded-1 border p-4 gap-3 fw-medium m-0'>
									<Icon icon='Mail' size='4x' style={{ color: '#6C5DD3' }} />
									Add Members
								</Card>
							</Link>
						</div>
						<div className='col'>
							<Link
								href={generatePath(dashboardPagesMenu.manage.subMenu.groups.path)}
								// href='/manage/groups'
								className='text-decoration-none'>
								<Card className='d-flex align-items-center justify-content-center rounded-1 border p-4 gap-3 fw-medium m-0'>
									<Icon icon='Explore' size='4x' style={{ color: '#7187FB' }} />
									Manage Groups
								</Card>
							</Link>
						</div>
						<div className='col'>
							<Link
								href={generatePath(
									dashboardPagesMenu.manage.subMenu.communities.path,
								)}
								// href='/manage/communities'
								className='text-decoration-none'>
								<Card className='d-flex align-items-center justify-content-center rounded-1 border p-4 gap-3 fw-medium m-0'>
									<Icon icon='BubbleChart' color='secondary' size='4x' />
									Manage Community
								</Card>
							</Link>
						</div>
					</div>
				</CardBody>
			</Card>
		</>
	);
};

export default WelcomeOnboard;
