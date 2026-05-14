import React, { FC } from 'react';
import { FormikProps } from 'formik';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { TEmailServiceProvider, TPushServiceProvider, TSmsServiceProvider } from './types';
import EmailServiceProvidersForm from './EmailSpForm';
import SmsServiceProvidersForm from './SmsSpForm';
import PushServiceProvidersForm from './PushSpForm';

interface EditDetailsModalProps {
	selectProvider: TPushServiceProvider;
	isOpenEditSender: boolean;
	setIsOpenEditSender(val: boolean): void;
	activeTab: string;
	formik: FormikProps<{ [key: string]: any }>;
	outboundDetails: { [key: string]: any };
}

const EditDetailsModal: FC<EditDetailsModalProps> = ({
	selectProvider,
	isOpenEditSender,
	setIsOpenEditSender,
	activeTab,
	formik,
	outboundDetails,
}) => {
	const onClose = () => {
		setIsOpenEditSender(false);
		formik.resetForm();
	};

	const isObjectUpdated = () => {
		const { identifier, novuIdentifier, ...previousObj } = outboundDetails[activeTab];
		const currentObj = formik.values;
		/* Handle special case for 'push' tab and serviceAccount */
		if (activeTab === 'push' && previousObj?.serviceAccount) {
			previousObj.serviceAccount = JSON.stringify(previousObj.serviceAccount);
		}
		/* Compare objects: if number of keys differ or any key-value mismatch occurs */
		return (
			Object.entries(currentObj).some(([key, value]) => value !== previousObj[key]) ||
			Object.keys(currentObj).length !== Object.keys(previousObj).length
		);
	};

	return (
		<OffCanvas
			setOpen={onClose}
			isOpen={isOpenEditSender}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={onClose}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					Edit Details
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='consumer'>
				{activeTab === 'email' && (
					<EmailServiceProvidersForm
						serviceProvider={selectProvider as TEmailServiceProvider}
						formik={formik}
						isInDrawer
					/>
				)}

				{activeTab === 'sms' && (
					<SmsServiceProvidersForm
						serviceProvider={selectProvider as TSmsServiceProvider}
						formik={formik}
						isInDrawer
					/>
				)}

				{activeTab === 'push' && (
					<PushServiceProvidersForm
						serviceProvider={selectProvider as TPushServiceProvider}
						formik={formik}
						isInDrawer
					/>
				)}
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-auto p-3'>
					<Button
						type='button'
						color='primary'
						isDisable={formik.isSubmitting || !formik.isValid || !isObjectUpdated()}
						onClick={() => {
							formik.handleSubmit();
							setIsOpenEditSender(false);
						}}>
						{formik.isSubmitting && <Spinner isSmall inButton />}
						Update
					</Button>
					<Button
						type='button'
						isLink
						color='primary'
						className='ms-3'
						isDisable={formik.isSubmitting}
						onClick={onClose}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default EditDetailsModal;
