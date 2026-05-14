/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable react/no-unused-prop-types */
/* eslint-disable react/no-array-index-key */
import React, { FC, useEffect, useState } from 'react';
import * as Yup from 'yup';
import { Form, Formik } from 'formik';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { agreementAPI } from '@lib/api/onbordingstep';
import LegalTeamFormArray from './legalTeamCC';
import LegalNotificationFormArray from './legalNotificationCC';
import PrimaryContactField from './PrimaryContactField';
import { errorMessages } from '../../../../../public/locales/errors';

// Define interface for props
interface ISignContract {
	params?: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	setDocURL(val: any): void;
	onResponse(): void;
	isSignNow: boolean;
	status: string;
	docURL: string;
}

const SignContract: FC<ISignContract> = ({
	isOpen,
	setIsOpen,
	params,
	setDocURL,
	onResponse,
	isSignNow,
	status,
	docURL,
}) => {
	const { user } = useOptionsStore();

	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [iframeLoaded, setIframeLoaded] = useState(false);

	useEffect(() => {
		window.addEventListener('message', function (event) {
			// Check if the message is from the iframe
			if (event.data === 'DOC Screen') {
				setIsOpen(false);
			}
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		setIframeLoaded(false);
	}, [isOpen]);

	const handleIframeLoad = () => {
		setIframeLoaded(true);
	};

	// Define validation schema for the form
	const MsaSignSchema = Yup.object().shape({
		msa: Yup.array().of(
			Yup.object().shape({
				signerName: Yup.string().required('Enter your name'),
				signerEmail: Yup.string().email('Invalid Email.').required('Enter your Email'),
			}),
		),
	});

	// Function to initiate the Agreement signing process
	const initiateMSAsign = (e: any) => {
		const filteredLegalTeamCC = e?.msa[0]?.legalTeamCC?.filter((cc: any) => {
			if (Object.keys(cc).length === 0) return false;
			return cc.name !== '' && cc.email !== '';
		});

		const filteredNotificationCC = e?.msa[0]?.legalNotificationCC?.filter((cc: any) => {
			if (Object.keys(cc).length === 0) return false;
			return cc.name !== '' && cc.email !== '';
		});

		const payload = {
			signer_email: e?.msa[0]?.signerEmail,
			signer_name: e?.msa[0]?.signerName,
			...(filteredLegalTeamCC.length > 0 ? { legal_team_cc: filteredLegalTeamCC } : {}),
			...(filteredNotificationCC.length > 0
				? { notification_cc: filteredNotificationCC }
				: {}),
			return_url: process.env.NEXT_PUBLIC_DOC_SIGN_RETURN_URL,
			...(params === 'rmn_term_sheet' ? { agreement_type: params } : {}),
		};
		setIsLoading(true);
		agreementAPI(payload)
			.then((res) => {
				if (res.data) {
					setDocURL(res.data.url);
					setIsLoading(false);
					if (!isSignNow) {
						setIsOpen(false);
					}
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Email
							has been sent to contacts
						</>,
						'',
					);
					onResponse();
				}
			})
			.catch((error) => {
				const errorCode = error?.response?.data?.code;
				if (errorCode === '1011') {
					showNotification('Oops, something went wrong!', errorMessages['1013']);
				}
				if (errorCode === '1015') {
					showNotification('Oops, something went wrong!', errorMessages['1015']);
				}
				console.log('error', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	const commonClasses =
		'border-radius-8 align-items-start gap-2 flex-nowrap fw-medium text-gray-700 py-2 small mt-4';
	const iconSizeClass = 'flex-shrink-0 fs-4';

	return (
		<OffCanvas
			customWidth='800px'
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpen}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					{isSignNow ? 'Sign Now' : 'Request to Sign'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			{status === '' ? (
				<Formik
					validationSchema={MsaSignSchema}
					initialValues={{
						msa: [
							{
								signerName: '',
								signerEmail: isSignNow ? user?.email : '',
								legalTeamCC: [
									{
										name: '',
										email: '',
									},
								],
								legalNotificationCC: [
									{
										name: '',
										email: '',
									},
								],
							},
						],
					}}
					validateOnChange
					validateOnBlur
					onSubmit={(e) => {
						initiateMSAsign(e);
					}}>
					{({ errors, touched, values }: any) => (
						<Form>
							<OffCanvasBody
								style={{
									height: 'calc(100vh - 110px)',
								}}>
								<>
									{values.msa.map((_msa: any, index: number) => (
										<div key={index}>
											{/* Add PrimaryContactField component */}
											<PrimaryContactField
												index={index}
												values={values}
												errors={errors}
												touched={touched}
												isSignNow={isSignNow}
											/>

											{!isSignNow && (
												<hr className='my-4 text-gray-300 opacity-50' />
											)}

											{/* Add LegalTeamFormArray component */}
											{!isSignNow &&
												values.msa.map((_: any, _index: any) => (
													<LegalTeamFormArray
														key={_index}
														values={values}
														index={_index}
													/>
												))}

											{!isSignNow && (
												<hr className='my-4 text-gray-300 opacity-50' />
											)}

											{/* Add LegalNotification component */}
											{!isSignNow &&
												values.msa.map((_: any, _index: any) => (
													<LegalNotificationFormArray
														key={_index}
														values={values}
														index={_index}
													/>
												))}
										</div>
									))}
								</>
								{!isSignNow && (
									<Alert
										className={`${commonClasses} bg-l10-warning border-warning-subtle`}>
										<Icon
											icon='info'
											color='warning'
											size='2x'
											className={iconSizeClass}
										/>
										Notes: Once you click ‘Request’, we will generate a term
										sheet, and you will receive an email from DocuSign for your
										electronic signature.
									</Alert>
								)}
							</OffCanvasBody>

							<div className='d-flex p-3 gap-3'>
								<Button
									type='submit'
									color='primary'
									isDisable={
										isLoading ||
										values?.msa[0]?.signerName === '' ||
										values?.msa[0]?.signerEmail === '' ||
										Object.keys(errors).length > 0
									}>
									{isLoading && <Spinner isSmall inButton />} Request
								</Button>
								<Button
									type='button'
									color='primary'
									isOutline
									onClick={() => setIsOpen(false)}>
									Cancel
								</Button>
							</div>
						</Form>
					)}
				</Formik>
			) : (
				<>
					<OffCanvasBody
						style={{
							height: 'calc(100vh - 120px)',
						}}>
						{!iframeLoaded && (
							<div className='text-center w-100 h-100 d-flex align-items-center justify-content-center'>
								<Spinner />
							</div>
						)}
						<iframe
							src={docURL}
							title='Embedded Content'
							style={{
								display: iframeLoaded ? 'block' : 'none',
							}}
							id='myIframe'
							className='w-100 h-100'
							onLoad={handleIframeLoad}
						/>
					</OffCanvasBody>
					<div className='d-flex p-3 gap-3'>
						<Button
							type='button'
							color='primary'
							isOutline
							onClick={() => {
								onResponse();
								setIsOpen(false);
							}}>
							Cancel
						</Button>
					</div>
				</>
			)}
		</OffCanvas>
	);
};

export default SignContract;
