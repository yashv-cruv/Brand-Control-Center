import { FC } from 'react';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import { CountPill, PlanNameWithIconTag } from './Components';

interface PlanInUseComponentProps {
	remainingPlans: Array<{
		name: string;
		color: string;
	}>;
	remainingCount: number;
}

const PlanInUseComponent: FC<PlanInUseComponentProps> = ({ remainingPlans, remainingCount }) => {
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
									Additional Plans In Use
								</span>
							</div> */}
							<div
								className='d-flex flex-wrap gap-2 overflow-hidden overflow-y-auto'
								style={{
									maxHeight: '200px',
								}}>
								{remainingPlans.map((plan) => (
									<div
										key={`remaining-plan-${plan.name}-${plan.color}`}
										className='d-flex align-items-center'>
										<PlanNameWithIconTag name={plan.name} color={plan.color} />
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

export default PlanInUseComponent;
