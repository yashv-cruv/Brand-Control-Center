import React, { useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, {
	CardHeader,
	CardLabel,
	CardTitle,
	CardActions,
	CardBody,
	CardSubTitle,
} from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Checks from '@components/bootstrap/forms/Checks';
import { getAdCreativeDetailAPI, updateAdCreativeAPI } from '@lib/api/adCreative';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { hasPermission } from '@common/function/permissionUtils';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useAdCreativeStore } from './store';
import DeactivateModal from './DeactivateModal';
import { dashboardPagesMenu } from '../../../menu';

interface AdCardProps {
	item: any;
	id: number;
	title: string;
	posts: number;
	dimensions: string;
	isDeactivate: boolean;
	isSelected: boolean;
	onDeactivateChange: (id: number, checked: boolean) => void;
	onClick: () => void;
	onResponse: () => void;
}

const AdCard: React.FC<AdCardProps> = ({
	item,
	id,
	title,
	posts,
	dimensions,
	isDeactivate,
	isSelected,
	onDeactivateChange,
	onClick,
	onResponse,
}) => {
	const router = useBrandRouter();
	const { track } = useRudderEvents();
	const { setSelectedDetails, setSelectedPost } = useAdCreativeStore();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isLoadingModal, setIsLoadingModal] = useState(false);
	const [deleteItemModal, setDeleteItemModal] = useState<any>({
		id: '',
		isDeactivate,
	});
	const [isLoading, setIsLoading] = useState(false);

	const handleModal = (id: any, status: boolean) => {
		setIsLoadingModal(true);
		onDeactivateChange(id, status);

		const payload = {
			adCreative_id: id,
			status: status === true ? 'activate' : 'deactivated',
		};
		updateAdCreativeAPI(payload)
			.then((res: any) => {
				if (res.code) {
					showNotification('Success', 'Ad creative updated successfully!');
					onResponse();
					setIsModalOpen(false);
				}
				if (status) {
					track('CreativeActivated', {
						creative_id: id,
					});
				} else {
					track('CreativeDeactivated', {
						creative_id: id,
					});
				}
			})
			.catch((error) => {
				console.log('error', error);
			})
			.finally(() => setIsLoadingModal(false));
	};

	const handleRedirect = () => {
		setSelectedPost([]);
		const payload: any = {
			id,
		};
		setIsLoading(true);
		getAdCreativeDetailAPI(payload)
			.then((res: any) => {
				setSelectedDetails(res.data);
				router.push(`${dashboardPagesMenu.grow.subMenu.offSite.path}/${id}`);
			})
			.catch((err: any) => {
				console.log('Error fetching posts:', err);
			})
			.finally(() => setIsLoading(false));
	};

	return (
		<>
			<DeactivateModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				items={deleteItemModal}
				isLoadingDeleted={isLoadingModal}
				onSubmit={(id: string, status: boolean) => handleModal(id, status)}
			/>
			<Card
				className={`border-radius-10 shadow-none ad-card ${isSelected ? 'isSelected' : ''}`}
				onClick={onClick}>
				<CardHeader className='bg-transparent pb-3 pt-3 px-3 min-h-auto'>
					<CardLabel>
						<div className='d-flex align-items-center'>
							<CardTitle
								tag='h5'
								className='h5 fw-semibold text-truncate'
								style={{
									width: isDeactivate ? '100px' : '190px',
								}}>
								{title}
							</CardTitle>
							{isDeactivate && (
								<CardSubTitle className='ms-2 bg-light-100 d-inline-block px-2 py-1 small border-radius-8 mt-0 border-darken3 border'>
									Deactivated
								</CardSubTitle>
							)}
						</div>
					</CardLabel>
					<CardActions>
						<Button className='border-0 p-0'>
							<Dropdown direction='start'>
								<DropdownToggle hasIcon={false}>
									<Button className='ad-card-action'>
										<Icon
											icon='MoreHoriz'
											className='ad-card-menu fs-4 border-0'
										/>
									</Button>
								</DropdownToggle>
								<DropdownMenu className='py-2'>
									{!isDeactivate && (
										<DropdownItem className='px-2'>
											<Button
												isLight
												className='px-3 py-0'
												isDisable={!hasPermission('offsite', 'edit')}
												onClick={handleRedirect}>
												{isLoading ? (
													<Spinner
														isSmall
														className='me-3 ad-card-edit text-gray-600'
													/>
												) : (
													<Icon
														icon='Create'
														className='me-3 ad-card-edit text-gray-600'
													/>
												)}

												<small className='text-gray-600'>Edit Ad</small>
											</Button>
										</DropdownItem>
									)}

									<DropdownItem className='px-2'>
										<div>
											<Checks
												id={`checkedHideButton-${id}`}
												type='switch'
												disabled={!hasPermission('offsite', 'edit')}
												onChange={() => {
													setIsModalOpen(true);
													setDeleteItemModal({ id, isDeactivate });
												}}
												checked={isDeactivate}
											/>
											<small className='text-gray-600'>
												{isDeactivate ? 'Reactivate' : 'Deactivate'}
											</small>
										</div>
									</DropdownItem>
								</DropdownMenu>
							</Dropdown>
						</Button>
					</CardActions>
				</CardHeader>
				<CardBody className='pt-0 px-3 pb-3'>
					<p className='text-gray-900'>
						{posts} Posts &#8226; <span>{dimensions}</span>
					</p>
				</CardBody>
			</Card>
		</>
	);
};

export default AdCard;
