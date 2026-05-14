import React, { FC } from 'react';
import { useFormik } from 'formik';
import PropTypes from 'prop-types';
import Handlebars from 'handlebars';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import Checks from '@components/bootstrap/forms/Checks';
import smsInput from '@assets/images/sms-input.jpg';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import LiveEmailPreview from '../LiveEmailPreview';
import { workflowEvents } from './helpers';

interface IDeactivateProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	workflowName: (typeof workflowEvents)[number];
	smsHTMLTemplate?: string;
	appPushHTMLTemplate?: string;
	brand: any;
}

const InviteBrandModal: FC<IDeactivateProps> = ({
	isOpen,
	setIsOpen,
	workflowName, // For Email
	smsHTMLTemplate,
	appPushHTMLTemplate,
	brand,
}) => {
	const compileTemplate = (template: string, data: any): string =>
		Handlebars.compile(template)(data);

	const smsHTML = compileTemplate(smsHTMLTemplate || '', {
		brand,
		smsInput,
	});
	const appPushHTML = compileTemplate(appPushHTMLTemplate || '', { brand });

	const availableMethods = [
		{ id: 'email', label: 'Email', template: workflowName },
		{ id: 'sms', label: 'SMS', template: smsHTMLTemplate },
		{ id: 'appPush', label: 'In-App Push', template: appPushHTMLTemplate },
	].filter((method) => method.template);

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			methods: availableMethods[0]?.id || '',
		},
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: () => {
			// TODO: Add submit function
		},
	});

	return (
		<Modal
			size='xl'
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			isScrollable
			titleId='notification-template-modal'
			isAnimation={false}>
			<ModalHeader
				setIsOpen={setIsOpen}
				className='align-items-start ps-4 pt-4 pb-0 padding-right-30'>
				<div className='col-12 mb-3'>
					<ModalTitle
						tag='h4'
						className='fw-semibold mt-2 mb-5 text-black fs-18px'
						id='notification-template-modal'>
						Preview Template
					</ModalTitle>
					<ChecksGroup
						className='d-flex gap-4 mb-0'
						isValid={formik.isValid}
						isTouched={formik.touched.methods}
						invalidFeedback={formik.errors.methods}>
						{availableMethods.map((method) => (
							<Checks
								key={method.id}
								type='radio'
								id={method.id}
								label={method.label}
								name='methods'
								value={method.id}
								onChange={formik.handleChange}
								checked={formik.values.methods}
								isInline
							/>
						))}
					</ChecksGroup>
				</div>
			</ModalHeader>
			<ModalBody
				className='p-4 pt-0'
				style={{
					borderBottomLeftRadius: '16px',
					borderBottomRightRadius: '16px',
				}}>
				{formik.values.methods === 'email' && (
					<>
						<Alert
							isLight
							color='warning'
							className='d-flex flex-nowrap align-items-center m-0 gap-2 py-2 bg-l10-warning small text-gray-700 border-radius-8'>
							<Icon icon='Info' color='warning' size='lg' className='flex-shrink-0' />
							{`Note: The {{if-else}} condition you see is used to control dynamic content. This text won’t be visible to your end users, so please avoid editing it to keep the logic working correctly.`}
						</Alert>
						<div
							className='d-flex align-items-center justify-content-center col-12 border-radius-12 pb-0 mt-3 position-relative'
							style={{ minHeight: 400 }}>
							<LiveEmailPreview workflowName={workflowName} />
						</div>
					</>
				)}
				{formik.values.methods === 'sms' && (
					<div
						className='col-12 bg-gray-100 border-radius-12 pt-3 pb-0 position-relative overflow-scroll'
						style={{ maxHeight: '650px' }}>
						<div dangerouslySetInnerHTML={{ __html: smsHTML }} />
					</div>
				)}
				{formik.values.methods === 'appPush' && (
					<div
						className='col-12 bg-gray-100 border-radius-12 pt-3 pb-0 position-relative overflow-scroll'
						style={{ maxHeight: '650px' }}>
						<div dangerouslySetInnerHTML={{ __html: appPushHTML }} />
					</div>
				)}
			</ModalBody>
		</Modal>
	);
};

InviteBrandModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	smsHTMLTemplate: PropTypes.string.isRequired,
	appPushHTMLTemplate: PropTypes.string.isRequired,
};

export default InviteBrandModal;
