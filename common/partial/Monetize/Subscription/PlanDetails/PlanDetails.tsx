'use client';

import Icon from '@components/icon/Icon';
import { GroupPill, PlanIcon } from '../Components';
import ManageAccess from '../PlanCreationForm/ManageAccess';
import ConfigurePayout from '../PlanCreationForm/ConfigurePayout';

type VariantType = 'recurring' | 'payAsYouGo';

interface PlanDetailsProps {
	variant: VariantType;
	plan: Record<string, any>;
}

const Divider = () => {
	return (
		<div className='col-12'>
			<div className='border-bottom my-1' />
		</div>
	);
};

const PaymentCard = ({ variant }: { variant: VariantType }) => {
	const variantDetails = {
		recurring: {
			title: 'Recurring Payment',
			subtitle: 'Split the full bundle price  over several monthly payments.',
			icon: 'CustomRecurring',
		},
		payAsYouGo: {
			title: 'Pay as you go',
			subtitle: 'Charge users a payment fee based on their actual usage.',
			icon: 'CustomPay',
		},
	};
	const data = variantDetails[variant];

	return (
		<div className='w-100 d-flex align-items-center gap-3 p-3 border border-radius-12'>
			<div className='w-40px h-40px border-radius-10 d-flex align-items-center justify-content-center bg-blue-200 flex-shrink-0'>
				<Icon icon={data.icon} color='primary' size='lg' />
			</div>
			<div className='d-flex flex-fill flex-column justify-content-between '>
				<p className='m-0 text-gray-900 fw-semibold'>{data.title}</p>
				<p className='fs-12px m-0 text-gray-600'>{data.subtitle}</p>
			</div>
		</div>
	);
};

export const PlanDetails = ({ variant = 'payAsYouGo', plan }: PlanDetailsProps) => {
	const formValuesMapping = {
		name: plan.name,
		pricingModel: variant === 'payAsYouGo' ? 'pay_as_you_go' : 'recurring_payment',
		// Post Creation Feature
		isUploadVideoAndPost: plan.isUploadVideoAndPost,
		postPrice: plan.postPrice,
		postFrequency: plan.postFrequency,
		postFrequencyLimit: plan.postFrequencyLimit,

		// Social Import Feature
		isSocialImport: plan.isSocialImport,
		socialPrice: plan.socialPrice,
		socialFrequency: plan.socialFrequency,
		socialFrequencyLimit: plan.socialFrequencyLimit,

		// AI Video Generation Feature
		isAIGenerate: plan.isAIGenerate,
		aiPrice: plan.aiPrice,
		aiQuota: plan.aiQuota,
		aiFrequency: plan.aiFrequency,
		aiFrequencyLimit: plan.aiFrequencyLimit,

		price: plan.price,
		billingCycle: plan.billingCycle,

		paymentType: plan.paymentType,
		creditPoints: plan.creditPoints,
	};

	return (
		<div className='row g-3'>
			{/* Icon & Name */}
			<div className='col-12'>
				<div className='row align-items-center'>
					<div className='col-auto pe-0'>
						<PlanIcon className='w-40px h-40px border-radius-12' color={plan.color} />
					</div>
					<div className='col'>
						<p className='fw-semibold m-0 text-gray-900'>{formValuesMapping.name}</p>
					</div>
				</div>
			</div>

			{/* Group Pills */}
			<div className='col-12'>
				<div className='d-flex flex-wrap align-items-center gap-2'>
					{plan.groupNames.map((group: string) => (
						<GroupPill>{group}</GroupPill>
					))}
				</div>
			</div>
			<Divider />

			{/* Pricing Model */}
			<div className='col-12'>
				<div className='row g-2'>
					<div className='col-12'>
						<p className='fw-medium m-0 text-gray-800'>Pricing Model</p>
					</div>
					<div className='col-12'>
						<PaymentCard variant={variant} />
					</div>
				</div>
			</div>
			<Divider />

			{/* Paid Access Forms */}
			<div className='col-12'>
				<ManageAccess
					viewMode='view'
					formik={{
						// @ts-ignore
						values: formValuesMapping,
						touched: {},
						errors: {},
					}}
				/>
			</div>
			<Divider />

			{/* Payment Type */}
			<div className='col-12'>
				<ConfigurePayout
					viewMode='view'
					formik={{
						// @ts-ignore
						values: formValuesMapping,
						touched: {},
						errors: {},
					}}
				/>
			</div>
		</div>
	);
};
