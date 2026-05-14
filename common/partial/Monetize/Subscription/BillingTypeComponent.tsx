import { FC } from 'react';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import { CountPill, PriceTag, PayAsYouGoTag } from './Components';

interface BillingTypeComponentProps {
	remainingPlans: Array<{
		price: number;
		cycle: string;
		name: string;
		pricing_model: 'pay_as_you_go' | 'recurring_payment';
	}>;
	remainingCount: number;
}

const BillingTypeComponent: FC<BillingTypeComponentProps> = ({
	remainingPlans,
	remainingCount,
}) => {
	return (
		<>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
			<div
				className='position-relative'
				onClick={(e) => {
					e.stopPropagation();
				}}>
				<Dropdown>
					<DropdownToggle hasIcon={false} hoverEnabled>
						<CountPill>+{remainingCount}</CountPill>
					</DropdownToggle>
					<DropdownMenu size='lg' style={{ transform: 'translateX(-80%)' }}>
						<div className='px-3 py-2'>
							{/* <div className='mb-2'>
								<span className='text-gray-800 fw-medium fs-6'>
									Additional Billing Types
								</span>
							</div> */}
							<div
								className='d-flex flex-wrap gap-2 overflow-hidden overflow-y-auto'
								style={{
									maxHeight: '200px',
								}}>
								{remainingPlans.map((plan) => (
									<div
										key={`remaining-billing-${plan.name}-${plan.price}-${plan.cycle}-${plan.pricing_model}`}
										className='d-flex align-items-center'>
										{plan.pricing_model === 'pay_as_you_go' ? (
											<PayAsYouGoTag />
										) : (
											<PriceTag price={plan.price} cycle={plan.cycle} />
										)}
									</div>
								))}
							</div>
						</div>
					</DropdownMenu>
				</Dropdown>
			</div>
		</>
	);
};

export default BillingTypeComponent;
