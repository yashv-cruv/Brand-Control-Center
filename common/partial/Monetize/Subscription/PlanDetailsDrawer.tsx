'use client';

import React, { useEffect, useState } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Spinner from '@components/bootstrap/Spinner';
import { getPlanDetailsAPI } from '@lib/api/goServices';
import { PlanDetails } from './PlanDetails/PlanDetails';

interface PlanDetailsDrawerProps {
	planId: string | null;
	open: boolean;
	setOpen: (open: boolean) => void;
}

type PlanDetailsState = Record<string, any> | null;

const PlanDetailsDrawer: React.FC<PlanDetailsDrawerProps> = ({ planId, open, setOpen }) => {
	const controller = new AbortController();
	const [isFetching, setIsFetching] = useState(true);
	const [planDetails, setPlanDetails] = useState<PlanDetailsState>(null);
	const handleClose = () => {
		setOpen(false);
	};

	const transformPlanDetails = (planData: Record<string, any>) => {
		const getFeatureAccess = (featureType: string) =>
			planData.plan_access.find((feature: any) => feature.access_type === featureType) || {};

		const postCreationAccess = getFeatureAccess('post_creation');
		const importVideosAccess = getFeatureAccess('import_videos');
		const generateAIVideosAccess = getFeatureAccess('generate_ai_videos');

		return {
			name: planData.name,
			color: planData.color,
			groupNames: planData.groups.map((group: any) => group.name),
			pricingModel: planData.pricing_model === 'pay_as_you_go' ? 'payAsYouGo' : 'recurring',

			// Post Creation Feature
			isUploadVideoAndPost: Boolean(postCreationAccess.access_type),
			postPrice: postCreationAccess.price ?? null,
			postFrequencyLimit: postCreationAccess?.quota ?? null,
			postFrequency: !postCreationAccess?.is_unlimited,

			// Social Import Feature
			isSocialImport: Boolean(importVideosAccess.access_type),
			socialPrice: importVideosAccess.price ?? null,
			socialFrequencyLimit: importVideosAccess?.quota ?? null,
			socialFrequency: !importVideosAccess.is_unlimited,

			// AI Video Generation Feature
			isAIGenerate: Boolean(generateAIVideosAccess.access_type),
			aiPrice: generateAIVideosAccess.price ?? null,
			aiQuota: generateAIVideosAccess.quota ?? null,
			aiFrequencyLimit: generateAIVideosAccess.quota ?? null,
			aiFrequency: !generateAIVideosAccess.is_unlimited,

			price: planData.price,
			billingCycle: planData.billing_cycle,

			paymentType: planData.payment_type,
			creditPoints: planData.credit_points,
		};
	};

	const fetchPlanDetails = () => {
		if (!planId) return;
		setIsFetching(true);
		getPlanDetailsAPI(planId, controller.signal)
			.then(({ code, data }) => {
				if (code === 200) {
					const mappedPlanDetails = transformPlanDetails(data);
					setPlanDetails(mappedPlanDetails);
				} else {
					setPlanDetails(null);
				}
			})
			.catch((error) => {
				console.error('Error in fetch plan details api::', error);
				setPlanDetails(null);
			})
			.finally(() => setIsFetching(false));
	};

	useEffect(() => {
		if (open) {
			fetchPlanDetails();
		}
		return () => {
			setPlanDetails(null);
			controller.abort();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [planId, open]);

	return (
		<OffCanvas setOpen={handleClose} isOpen={open} customWidth='560px'>
			<OffCanvasHeader setOpen={handleClose} className='px-4'>
				<OffCanvasTitle id='planDetails' className='fw-semibold text-gray-900'>
					Plan Details
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='p-4'>
				{isFetching ? (
					<div className='w-100 h-100 d-flex align-items-center justify-content-center'>
						<Spinner color='primary' />
					</div>
				) : (
					// eslint-disable-next-line react/jsx-no-useless-fragment
					<>
						{!planDetails ? (
							<div className='w-100 h-100 d-flex align-items-center justify-content-center'>
								<p className='fw-medium text-gray-500 text-center'>
									Failed to fetch plan details.
								</p>
							</div>
						) : (
							<PlanDetails variant={planDetails.pricingModel} plan={planDetails} />
						)}
					</>
				)}
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default PlanDetailsDrawer;
