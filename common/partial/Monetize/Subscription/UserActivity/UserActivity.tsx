import { useState } from 'react';
import { NavButton, PlanCard } from './PlanCard';
import { UsageStat } from './UsageStat';
import { UserInfo } from './UserInfo';
import PlansSample from './sample.json';

const usageStats = [
	{ label: 'Videos uploaded', usedCount: 4, totalCount: 5, suffix: 'posts' },
	{
		label: 'Videos Imported and posted from connected social accounts this month',
		usedCount: 4,
		totalCount: 5,
		suffix: 'posts',
	},
	{
		label: 'Minutes Generated with AI this month',
		usedCount: 50,
		totalCount: 100,
		suffix: 'mins',
	},
];

export const UserActivity = () => {
	const [showCardDetails, setShowCardDetails] = useState<number | null>(null);

	return (
		<div className='row g-3'>
			<div className='col-12'>
				<UserInfo
					avatar={`${process.env.NEXT_PUBLIC_MEDIA_URL}/uploads/profile_images/s/webp/99BA15CB-93CE-405A-85B1-F473F37E8315_1720758058258.webp`}
					name='John Paul'
					bio='Chairman of VaynerX, CEO of VeeFriends & Vaynermedia & 5x NYT Bestselling author'
					username='user'
				/>
			</div>

			<div className='col-12'>
				<div className='border-bottom' />
			</div>

			<div className='col-12 d-flex flex-column gap-2'>
				<div>
					<p className='text-gray-800 fw-medium mb-1'>Plans in use</p>
				</div>

				{PlansSample.map((plan, index) => (
					<PlanCard
						name={plan.name}
						joiningDate={plan.joining_date}
						color={plan.color}
						// variant={plan.type === 'pay_as_you_go' ? 'payAsYouGo' : 'recurring'}
						renewedCount={plan.renewed_count}
						earnings={plan.earnings}
						plan={{
							price: plan.plan_price || 0,
							cycle: plan.plan_frequency || '',
							pricing_model: plan.type as 'pay_as_you_go' | 'recurring_payment',
						}}
						open={showCardDetails === index}
						setOpen={() =>
							setShowCardDetails((prev) => (prev === index ? null : index))
						}
						className='overflow-hidden'>
						<div className='d-flex flex-column gap-2 p-2'>
							{usageStats.map((usage, idx) => (
								<UsageStat
									key={idx?.toString()}
									label={usage.label}
									usedCount={usage.usedCount}
									totalCount={usage.totalCount}
									statSuffix={usage.suffix}
								/>
							))}
						</div>
						{plan.type === 'recurring_payment' && <NavButton />}
					</PlanCard>
				))}
			</div>
		</div>
	);
};
