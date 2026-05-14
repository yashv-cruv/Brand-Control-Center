import classNames from 'classnames';
import React, { useState } from 'react';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { hasPermission } from '@common/function/permissionUtils';
import Checks from '@components/bootstrap/forms/Checks';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { planDeactivateAPI } from '@lib/api/goServices';
import { TSubscriptionCardProps } from './types';
import { PlanIcon, PriceTag, PayAsYouGoTag } from './Components';
import { formatLargeNumber } from '../../../../helpers/helpers';

type ActionsProps = {
	isDeactivate?: boolean;
	onToggleDeactivate: () => void;
	onViewDetails?: () => void;
};

const Actions = ({ isDeactivate, onToggleDeactivate, onViewDetails }: ActionsProps) => {
	return (
		<Dropdown direction='start'>
			<DropdownToggle hasIcon={false}>
				<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
			</DropdownToggle>
			<DropdownMenu className='py-2'>
				<DropdownItem className='px-2'>
					<Button
						isLight
						className='px-3 py-0'
						isDisable={!hasPermission('subscription', 'view')}
						onClick={(e: any) => {
							e.stopPropagation();
							if (onViewDetails) onViewDetails();
						}}>
						<Icon icon='RemoveRedEye' />
						View Details
					</Button>
				</DropdownItem>
				{isDeactivate && (
					<DropdownItem className='px-2'>
						<Button
							isLight
							className='px-3 py-0'
							isDisable={!hasPermission('subscription', 'view')}
							onClick={(e: any) => {
								e.stopPropagation();
							}}>
							<Checks
								id={`checkedHideButton-${null}`}
								type='switch'
								disabled={!hasPermission('offsite', 'edit')}
								onChange={(e: any) => {
									e.stopPropagation();
									onToggleDeactivate();
								}}
								checked={isDeactivate}
							/>
							Deactivate Plan
						</Button>
					</DropdownItem>
				)}
			</DropdownMenu>
		</Dropdown>
	);
};

const StatusIndicator = () => (
	<div className='d-flex gap-2 align-items-center'>
		<div className='rounded bg-success' style={{ height: 8, width: 8 }} />
		<small className='text-gray-900'>Active</small>
	</div>
);

const SubscriptionCard = (props: TSubscriptionCardProps) => {
	const { subscription, selectedPlan, setSelectedPlan, onViewDetails, onResponse } = props;

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isLoadingModal, setIsLoadingModal] = useState(false);
	const [saveItemModal, setSaveItemModal] = useState({
		id: '',
	});

	const handleToggleDeactivate = () => {
		setIsModalOpen(true);
		setSaveItemModal({
			id: subscription.id,
		});
	};

	const handleModal = (id: any) => {
		setIsLoadingModal(true);
		planDeactivateAPI(id)
			.then((res: any) => {
				if (res.code) {
					onResponse();
					setIsModalOpen(false);
				}
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => setIsLoadingModal(false));
	};

	return (
		<>
			<GenericModal
				isOpen={isModalOpen}
				config={{
					...modalConfigs.deactivatePlan,
					message: (
						<>
							This plan is in use by{' '}
							{formatLargeNumber(Number(subscription.no_of_subscribers))} subscribers.
							This action will apply from the <b>next billing cycle</b>. Are you sure
							you want to deactivate it?
						</>
					),
				}}
				items={saveItemModal}
				isLoading={isLoadingModal}
				onClose={() => setIsModalOpen(false)}
				onProceed={(id: any) => {
					handleModal(id);
				}}
			/>
			<div
				className={classNames('card p-3 rounded-1 border d-flex gap-2 shadow-none mb-3', {
					'border-primary': subscription.id === selectedPlan,
				})}
				role='button'
				tabIndex={0}
				onClick={() => setSelectedPlan(subscription.id)}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						setSelectedPlan(subscription.id);
					}
				}}>
				<div className='d-flex align-items-start gap-2 mb-2 justify-content-between'>
					<div className='d-flex align-items-start gap-2'>
						<PlanIcon color={subscription.color || ''} />
						<div className='d-flex flex-column flex-fill'>
							<span
								className='fw-semibold mb-0 name text-overflow-clamp-1 w-100 wb-break-all'
								aria-label={subscription.name}>
								{subscription.name}
							</span>
							{subscription.status === 'active' && <StatusIndicator />}
						</div>
					</div>
					<div className='d-flex gap-2 align-items-start'>
						{subscription.pricing_model === 'recurring_payment' ? (
							<PriceTag price={subscription?.price} cycle={subscription?.cycle} />
						) : (
							<PayAsYouGoTag />
						)}
						<Actions
							isDeactivate={subscription?.status === 'active'}
							onToggleDeactivate={handleToggleDeactivate}
							onViewDetails={onViewDetails}
						/>
					</div>
				</div>
				<div className='d-flex gap-2 align-items-center justify-content-between'>
					<div className='me-2'>
						<p className='text-gray-600 mb-0 fs-10px'>Earnings</p>
						<p className='text-gray-900 mb-0 fw-semibold fs-10px'>
							{formatLargeNumber(Number(subscription.earnings))}
						</p>
					</div>
					<div>
						<p className='text-gray-600 mb-0 fs-10px'>Subscribers</p>
						<p className='text-gray-900 mb-0 fw-semibold fs-10px'>
							{formatLargeNumber(Number(subscription.no_of_subscribers))}
						</p>
					</div>
					<div>
						<p className='text-gray-600 mb-0 fs-10px'>Access</p>
						<p className='text-gray-900 mb-0 fw-semibold fs-10px'>
							{subscription.access}
						</p>
					</div>
				</div>
			</div>
		</>
	);
};

export default SubscriptionCard;
