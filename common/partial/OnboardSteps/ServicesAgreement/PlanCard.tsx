import React from 'react';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import WatchTimeRateInput from './WatchTimeRateInput';
import ShareSplit from './ShareSplit';
import { TAgreementDetails } from './typs';

interface CurrentPlanCardProps {
	isSuperAdmin: boolean;
	showShareComponent: boolean;
	agreementDetails: TAgreementDetails;
	brandName: string;
	brandInfo: { traffic?: string } | null;
	becomeCMN?: (key: string, value: string) => void;
}

const CurrentPlanCard: React.FC<CurrentPlanCardProps> = ({
	isSuperAdmin,
	showShareComponent,
	agreementDetails,
	brandName,
	brandInfo,
	becomeCMN,
}) => {
	return (
		<Card stretch className='shadow-none border border-radius-10 mb-0 h-100'>
			<CardHeader className='border-bottom p-3'>
				<SubHeaderLeft>
					<h6 className='fw-semibold'>Your Plan</h6>
				</SubHeaderLeft>
				<SubHeaderRight>
					<Button isOutline type='button' color='primary' isDisable>
						Buy Credit
					</Button>
				</SubHeaderRight>
			</CardHeader>

			<CardBody isScrollable>
				<WatchTimeRateInput
					isSuperAdmin={isSuperAdmin}
					agreementDetails={agreementDetails}
				/>

				<hr className='text-gray-300 opacity-100' />

				{showShareComponent && (
					<>
						<div className='mb-3'>
							<h6 className='fw-semibold text-gray-900'>Revenue Share</h6>
							<small className='text-gray-700 fw-medium'>
								View the percentage split between your brand and our platform.
							</small>
						</div>

						<div className='d-flex flex-column gap-3 position-relative'>
							<ShareSplit
								shares={{
									genuin: agreementDetails.genuin,
									brand: agreementDetails.brand,
								}}
								brandName={brandName}
								isSuperAdmin={isSuperAdmin}
							/>

							{isSuperAdmin && brandInfo?.traffic === 'under 1M' && (
								<div className='align-items-center bg-white d-flex end-0 h-100 justify-content-center opacity-75 position-absolute start-0 w-100'>
									<Button
										onClick={() =>
											becomeCMN?.('TAB_BRAND_TYPE', 'COMMUNITY_MEDIA')
										}
										color='primary'
										isOutline
										className='h-35px'>
										BecomeCMN
									</Button>
								</div>
							)}
						</div>
					</>
				)}
			</CardBody>
		</Card>
	);
};

export default CurrentPlanCard;
