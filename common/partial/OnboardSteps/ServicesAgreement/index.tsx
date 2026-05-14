import { useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { hasPermission } from '@common/function/permissionUtils';
import { getAgreementDetailsAPI, getAgreementStatusAPI } from '@lib/api/v2/agreement';
import { useOptionsStore } from '@providers/store';
import Alert from '@components/bootstrap/Alert';
import { agreementDetailsAPI, agreementPdfAPI } from '@lib/api/onbordingstep';
import { TAgreementDetails } from './typs';
import SignContract from './SignContract';
import UploadContractModal from './UploadContract';
import ContractCard from './ContractCard';
import CurrentPlanCard from './PlanCard';
import HeaderBar from './HeaderBar';
import DocSignModal from './SignContract/DocSignModal';

interface IServicesAgreement {
	becomeCMN?: (step: string, grp: string) => void;
	brandName: string;
	showShareComponent?: boolean;
	isInSettings?: boolean;
	onSuccessStep?: () => void;
}

const ServicesAgreement = ({
	becomeCMN,
	brandName,
	showShareComponent = true,
	isInSettings,
	onSuccessStep,
}: IServicesAgreement) => {
	const { brandInfo, role } = useOptionsStore();

	const DEFAULT_SHARE = '50';

	const isSuperAdmin = role === 'superadmin';

	const DOC_SIGN_COPY: string = `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/genuin_service_agreement.pdf`;

	const [status, setStatus] = useState<string>('');
	const [agreementDetails, setAgreementDetails] = useState<TAgreementDetails>({
		genuin: DEFAULT_SHARE,
		brand: DEFAULT_SHARE,
		signedAt: '',
		acceptBy: '',
		costPerMinute: 0.02,
		isRevShareWaived: false,
		notes: '',
	});

	const [docURL, setDocURL] = useState<string>('');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isRequestSignModal, setIsRequestSignModal] = useState(false);
	const [isViewModal, setIsViewModal] = useState(false);
	const [isSignNow, setIsSignNow] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isDownloadLoading, setIsDownloadLoading] = useState(false);
	const [offlinePDF, setOfflinePDF] = useState('');
	const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

	const getAgreementDetails = async () => {
		const res = await getAgreementDetailsAPI();

		if (res) {
			setAgreementDetails((prev) => ({
				...prev,
				genuin: res.genuin_share?.toString(),
				brand: res.brand_share?.toString(),
				costPerMinute: res?.cost_per_minute,
				isRevShareWaived: res?.is_rev_share_waived,
				notes: res?.notes,
			}));
		}
	};

	const handleAgreementStatus = () => {
		getAgreementStatusAPI()
			.then((res) => {
				const agreementStaus = res.data.genuin_contract?.status;
				if (res.data.offline_agreement?.signer_details) {
					setAgreementDetails((prev) => ({
						...prev,
						signedAt: res?.data?.offline_agreement?.signer_details?.signed_at,
						acceptBy: res?.data?.offline_agreement?.signer_details?.email,
					}));
					setOfflinePDF(res?.data?.offline_agreement?.pdf_link);
					setStatus('completed');
				} else if (agreementStaus) {
					if (agreementStaus === 'completed') {
						setAgreementDetails((prev) => ({
							...prev,
							signedAt: res?.data?.genuin_contract?.signer_details?.signed_at,
							acceptBy: res?.data?.genuin_contract?.signer_details?.email,
						}));
					}
					if (agreementStaus === 'delivered' || agreementStaus === 'sent') {
						setAgreementDetails((prev) => ({
							...prev,
							receivedBy: res?.data?.genuin_contract?.signer_details?.email,
						}));
					}
					setStatus(agreementStaus);
				} else {
					getAgreementDetails();
				}
			})
			.catch((error) => {
				console.log('AGREEMENT DETAILS ERROR::', error);
			})
			.finally(() => setIsLoading(false));
	};

	const handleAgreementDetails = (signModalStatus?: boolean) => {
		const payload = {
			params: {
				return_url: process.env.NEXT_PUBLIC_DOC_SIGN_RETURN_URL,
			},
		};

		agreementDetailsAPI(payload)
			.then((res) => {
				setDocURL(res.data.url);
				setStatus(res.data.status);

				if (res.data.status === 'completed') {
					handleAgreementStatus();
					setIsRequestSignModal(false);
				}
				if (res.data.status === 'delivered' && !signModalStatus) {
					setTimeout(handleAgreementDetails, 5000);
				}
			})
			.catch((error) => {
				console.log('AGREEMENT DETAILS ERROR::', error);
				setStatus('');
			})
			.finally(() => setIsLoading(false));
	};

	const getAgreementPDF = () => {
		if (offlinePDF) {
			const link = document.createElement('a');
			link.href = offlinePDF;
			link.setAttribute('download', 'agreement.pdf');
			link.setAttribute('target', '_blank');
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
		} else {
			setIsDownloadLoading(true);
			agreementPdfAPI()
				.then((data: any) => {
					const blob = new Blob([data], { type: 'application/pdf' });
					const url = window.URL.createObjectURL(blob);

					window.open(url, '_blank');

					setTimeout(() => window.URL.revokeObjectURL(url), 1000);
				})
				.catch((err) => {
					console.error('Failed to download PDF from API:', err);
				})
				.finally(() => setIsDownloadLoading(false));
		}
	};

	const startStatusPolling = () => {
		// Clear any existing polling
		if (pollingInterval) {
			clearInterval(pollingInterval);
		}

		let pollCount = 0;
		const MAX_POLLS = 5;

		// Start new polling
		const interval = setInterval(() => {
			if (pollCount >= MAX_POLLS) {
				clearInterval(interval);
				setPollingInterval(null);
				return;
			}

			// eslint-disable-next-line no-plusplus
			pollCount++;

			getAgreementStatusAPI()
				.then((res) => {
					const agreementStaus = res.data.genuin_contract?.status;
					const previousStatus = status; // Store current status for comparison

					if (res.data.offline_agreement?.signer_details) {
						setAgreementDetails((prev) => ({
							...prev,
							signedAt: res?.data?.offline_agreement?.signer_details?.signed_at,
							acceptBy: res?.data?.offline_agreement?.signer_details?.email,
						}));
						setOfflinePDF(res?.data?.offline_agreement?.pdf_link);
						setStatus('completed');
						// Stop polling when completed
						clearInterval(interval);
						setPollingInterval(null);
					} else if (agreementStaus) {
						if (agreementStaus === 'completed') {
							setAgreementDetails((prev) => ({
								...prev,
								signedAt: res?.data?.genuin_contract?.signer_details?.signed_at,
								acceptBy: res?.data?.genuin_contract?.signer_details?.email,
							}));
							// Stop polling when completed
							clearInterval(interval);
							setPollingInterval(null);
						}
						if (agreementStaus === 'delivered' || agreementStaus === 'sent') {
							setAgreementDetails((prev) => ({
								...prev,
								receivedBy: res?.data?.genuin_contract?.signer_details?.email,
							}));
						}
						// Only update status if it's different
						if (previousStatus !== agreementStaus) {
							setStatus(agreementStaus);
							if (agreementStaus === 'completed') {
								clearInterval(interval);
								setPollingInterval(null);
							}
						}
					} else {
						getAgreementDetails();
					}
				})
				.catch((error) => {
					console.log('AGREEMENT STATUS POLLING ERROR::', error);
					// Stop polling on error
					clearInterval(interval);
					setPollingInterval(null);
				});
		}, 5000); // Poll every 5 seconds

		setPollingInterval(interval);

		// Initial check
		handleAgreementStatus();
	};

	// Clear interval on component unmount
	useEffect(() => {
		return () => {
			if (pollingInterval) {
				clearInterval(pollingInterval);
			}
		};
	}, [pollingInterval]);

	useEffect(() => {
		setIsLoading(true);
		handleAgreementStatus();
		getAgreementDetails();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<SignContract
				isOpen={isRequestSignModal}
				setIsOpen={(open) => {
					setIsRequestSignModal(open);
					if (!open) {
						startStatusPolling();
						setPollingInterval(null);
					}
				}}
				setDocURL={setDocURL}
				onResponse={() => handleAgreementDetails()}
				isSignNow={isSignNow}
				status={status}
				docURL={docURL}
			/>

			<DocSignModal
				setIsOpen={(open) => {
					setIsViewModal(open);
					if (!open) {
						startStatusPolling();
						setPollingInterval(null);
					}
				}}
				isOpen={isViewModal}
				offlinePDF={offlinePDF}
			/>

			<UploadContractModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onResponse={() => {
					setStatus('completed');
					handleAgreementStatus();
				}}
				onOfflinePDF={(link) => setOfflinePDF(link)}
			/>

			<Card className='mb-0 rounded-4' stretch>
				<CardHeader className='pb-0'>
					{isInSettings ? (
						<HeaderBar
							isLoading={isLoading}
							status={status}
							agreementDetails={agreementDetails}
							title='Contract'
							isInSettings
							isPolling={!!pollingInterval}
						/>
					) : (
						<HeaderBar
							isLoading={isLoading}
							status={status}
							agreementDetails={agreementDetails}
							title='Sign a contract'
							isPolling={!!pollingInterval}
							subTitle='Review and sign the term sheet below to proceed with
										launching your Community Media Network.'
						/>
					)}
				</CardHeader>

				<CardBody>
					{isLoading ? (
						<div className='d-flex align-items-center justify-content-center h-100'>
							<Spinner color='primary' />
						</div>
					) : (
						<div className='row h-100'>
							<div className='col-6'>
								<ContractCard
									status={status}
									isSuperAdmin={isSuperAdmin}
									setIsModalOpen={(open: boolean) => {
										setIsModalOpen(open);
										if (!open) {
											handleAgreementStatus();
										}
									}}
									setIsRequestSignModal={(val: boolean) => {
										setIsRequestSignModal(val);
										setIsSignNow(val);
										if (!val) {
											handleAgreementStatus();
										}
									}}
									handleAgreementDetails={() => handleAgreementDetails(isSignNow)}
									setIsViewModal={(open: boolean) => {
										setIsViewModal(open);
										if (!open) {
											handleAgreementStatus();
										}
									}}
									getAgreementPDF={getAgreementPDF}
									setIsSignNow={(val) => setIsSignNow(val)}
									setIsS3Link={() => {
										setIsViewModal(true);
										setOfflinePDF(DOC_SIGN_COPY);
									}}
									offlinePDF={offlinePDF}
									downloadLoading={isDownloadLoading}
									isPolling={!!pollingInterval}
								/>
							</div>
							<div className='col-6'>
								<CurrentPlanCard
									isSuperAdmin={isSuperAdmin}
									showShareComponent={showShareComponent}
									agreementDetails={agreementDetails}
									brandName={brandName}
									brandInfo={brandInfo}
									becomeCMN={becomeCMN}
								/>
							</div>
						</div>
					)}
				</CardBody>

				<div className='px-4'>
					<div className='border-top w-100' />
				</div>

				<CardFooter>
					<CardFooterLeft>
						{status === 'completed' && (
							<div className='col-12 '>
								<Alert
									color='success'
									isLight
									borderWidth={1}
									className='text-black px-2 py-2 flex-nowrap border-radius-8 m-0'>
									<Icon
										icon='CheckCircle'
										color='success'
										size='lg'
										className='me-2 flex-shrink-0'
									/>
									<small className='m-0 fw-medium text-gray-800'>
										<b className='fw-semibold'>{agreementDetails?.acceptBy}</b>{' '}
										has signed the contract. You can now continue to publish
										brand communities within your Community Media Network.
									</small>
								</Alert>
							</div>
						)}
						{(status === 'sent' || status === 'delivered') && (
							<div className='col-12 '>
								<Alert
									color='warning'
									isLight
									borderWidth={1}
									className='text-black px-2 py-2 flex-nowrap border-radius-8 m-0'>
									<Icon
										icon='Info'
										color='warning'
										size='lg'
										className=' me-2 flex-shrink-0'
									/>

									<small className='m-0 fw-medium text-gray-800'>
										This contract has been already sent to{' '}
										<b className='fw-semibold'>
											{agreementDetails?.receivedBy}
										</b>
									</small>
								</Alert>
							</div>
						)}
					</CardFooterLeft>
					<CardFooterRight>
						{!isInSettings && (
							<Button
								color='primary'
								onClick={() => {
									if (onSuccessStep) onSuccessStep();
								}}
								className='ms-3'
								isDisable={
									status === 'pending' &&
									!hasPermission('term_sheet', ['create', 'edit'], true)
								}>
								Continue
							</Button>
						)}
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default ServicesAgreement;
