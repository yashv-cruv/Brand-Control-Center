import React from 'react';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';
import Spinner from '@components/bootstrap/Spinner';

interface ContractCardProps {
	status: string;
	isSuperAdmin: boolean;
	isPolling?: boolean;
	setIsModalOpen: (val: boolean) => void;
	setIsRequestSignModal: (val: boolean) => void;
	setIsSignNow: (val: boolean) => void;
	setIsViewModal: (val: boolean) => void;
	handleAgreementDetails: () => void;
	getAgreementPDF: () => void;
	setIsS3Link: () => void;
	offlinePDF: string;
	downloadLoading: boolean;
}

const ContractCard: React.FC<ContractCardProps> = ({
	status,
	isSuperAdmin,
	isPolling = false,
	setIsModalOpen,
	setIsRequestSignModal,
	setIsSignNow,
	setIsViewModal,
	handleAgreementDetails,
	getAgreementPDF,
	setIsS3Link,
	offlinePDF,
	downloadLoading,
}) => {
	return (
		<Card stretch className='shadow-none border border-radius-10 mb-0 h-100'>
			<CardHeader className='border-bottom p-3'>
				<SubHeaderLeft>
					<h6 className='fw-semibold'>Contract</h6>
				</SubHeaderLeft>
				{isSuperAdmin && status !== 'completed' && (
					<SubHeaderRight>
						<Button
							isOutline
							type='button'
							color='primary'
							icon='upload'
							onClick={() => setIsModalOpen(true)}>
							Upload Contract
						</Button>
					</SubHeaderRight>
				)}
			</CardHeader>

			<CardBody isScrollable>
				<div
					className='position-relative bg-gray-100 w-100 h-100'
					style={{ padding: '60px' }}>
					<div
						className='sign-contract-preview d-flex align-items-center justify-content-center flex-column gap-3'
						style={{
							maxWidth: '280px',
							margin: '0 auto',
							maxHeight: '364px',
						}}>
						{status === '' && !isSuperAdmin && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={() => {
									setIsRequestSignModal(true);
									setIsSignNow(true);
								}}
								isDisable={
									!hasPermission('contract', ['create', 'edit'], true) ||
									isPolling
								}>
								Sign Now
							</Button>
						)}
						{(status === '' || status === 'sent') && isSuperAdmin && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={() => setIsS3Link()}
								isDisable={!hasPermission('contract', ['create', 'edit'], true)}>
								View
							</Button>
						)}
						{status === '' && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={() => {
									setIsRequestSignModal(true);
									setIsSignNow(false);
									handleAgreementDetails();
								}}
								isDisable={!hasPermission('contract', ['create', 'edit'], true)}>
								Request to Sign
							</Button>
						)}
						{status === 'completed' && offlinePDF && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={() => setIsViewModal(true)}
								isDisable={!hasPermission('contract', ['create', 'edit'], true)}>
								View
							</Button>
						)}
						{(status === 'sent' || status === 'delivered') && !isSuperAdmin && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={() => {
									setIsRequestSignModal(true);
									handleAgreementDetails();
								}}
								isDisable={
									!hasPermission('contract', ['create', 'edit'], true) ||
									isPolling
								}>
								Sign Now
							</Button>
						)}
						{status === 'completed' && (
							<Button
								type='button'
								color='primary'
								className='px-4'
								onClick={getAgreementPDF}
								isDisable={downloadLoading && offlinePDF === ''}>
								{downloadLoading && offlinePDF === '' && (
									<Spinner inButton isSmall />
								)}
								Download
							</Button>
						)}
					</div>
				</div>
			</CardBody>
		</Card>
	);
};

export default ContractCard;
