import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import React from 'react';

const OutboundAlerts = ({
	type,
	email,
}: {
	type: 'email-sender-info' | 'sender-verification';
	email?: string;
}) => {
	if (type === 'email-sender-info') {
		return (
			<div className='col-12'>
				<Alert className='border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
					<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
					All emails will be sent from updates@begenuin.com. White label your email sender
					to have your brand elements in all communications.
				</Alert>
			</div>
		);
	}

	if (type === 'sender-verification') {
		return (
			<div className='col-12 mt-4'>
				<Alert className='border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
					<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
					<span>
						To verify your sender identity, check your inbox at <b>{email}</b> and
						forward the verification email to support@begenuin.com
					</span>
				</Alert>
			</div>
		);
	}

	return null;
};

export default OutboundAlerts;
