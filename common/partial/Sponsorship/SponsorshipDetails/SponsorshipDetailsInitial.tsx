'use client';

import Card, { CardBody, CardFooter, CardHeader, CardTitle } from '@components/bootstrap/Card';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import MonetizeIcon from '@assets/icons/sponsorship-logo.svg';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../menu';
import MonetizeVideoSlider from './MonetizeVideoSlider';

const SponsorshipDetailsInitial = () => {
	const router = useBrandRouter();

	return (
		<Card stretch className='rounded-1'>
			<CardHeader>
				<CardTitle className='fs-24px fw-semibold'>
					Get Started to Monetize with Sponsorship
				</CardTitle>
			</CardHeader>
			<CardBody>
				<div className='row'>
					<div className='col-12'>
						<div className='row'>
							<div className='col'>
								<div className='d-flex align-items-center gap-3'>
									<img
										src={MonetizeIcon}
										style={{ width: 60, height: 60 }}
										alt='Sponsoerships'
									/>
									<div className='d-flex flex-column'>
										<p className='fs-24px fw-semibold m-0'>Monetize</p>
										<p className='fs-16px fw-medium text-gray-600 m-0'>
											Unified revenue strategies
										</p>
									</div>
								</div>
							</div>
							<div className='col-auto'>
								<Button
									color='primary'
									icon='Add'
									onClick={() => {
										router.push(
											`${dashboardPagesMenu.monetize.subMenu.sponsorship.path}/new/configuration`,
										);
									}}
									isDisable={!hasPermission('sponsorship', 'create')}>
									New Sponsorship
								</Button>
							</div>
						</div>
					</div>

					<div className='col-12 mt-4'>
						<MonetizeVideoSlider />
					</div>
				</div>
			</CardBody>
			<CardFooter className='justify-content-start'>
				<Button
					color='primary'
					isLink
					tag='a'
					target='_blank'
					href='https://begenuin.com/developers/monetization/sponsored-access/community-sponsorship/takeover/how-do-sponsored-posts-and-takeovers-work-in-placements'>
					Explore Use Cases
					<Icon icon='ArrowForward' />
				</Button>
				<Button
					color='primary'
					isLink
					tag='a'
					target='_blank'
					href='https://begenuin.com/developers/monetization/sponsored-access/community-sponsorship/campaign/how-do-i-create-a-sponsorship-campaign-in-the-brand-control-center'>
					Learn More
					<Icon icon='ArrowForward' />
				</Button>
			</CardFooter>
		</Card>
	);
};

export { SponsorshipDetailsInitial };
