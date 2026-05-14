import React from 'react';
import Link from 'next/link';
import Accordion, { AccordionItem } from '@components/bootstrap/Accordion';
import Icon from '@components/icon/Icon';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const EmailSenderGuide = () => {
	return (
		<Accordion
			id='email-sender-guide'
			shadow='none'
			color='warning'
			className='warning-accordion'>
			<AccordionItem
				id='email-sender-guide'
				title={
					(
						<>
							<Icon icon='StickyNote2' color='warning' className='me-2 fs-3' />
							Steps to White-Label Your Email Sender
						</>
					) as any
				}
				headerTag='h4'
				overWriteColor='warning'>
				<div>
					<ul className='text-gray-600 small mb-0'>
						<li className='fw-medium'>Fill in the SMTP details below.</li>

						<li className='fw-medium'>
							Do not use email addresses that contain terms like “no-reply” or
							“do-not-reply.” For best practices, refer to{' '}
							<Link
								className='text-decoration-none'
								href={EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_NOREPLY}
								target='_blank'>
								SendGrid’s official guide.
							</Link>
						</li>

						<li className='fw-medium'>Check Your DMARC Record:</li>
					</ul>
					<ul className='text-gray-600 small mb-0 padding-left-50'>
						<li className='fw-medium'>
							Ensure the DMARC record in your DNS is not blocking emails.
						</li>
						<li className='fw-medium'>
							We recommend setting the ‘p=none’ parameter to avoid email rejection by
							receiving mail servers. For detailed guidance on configuring DMARC
							settings, refer to
							<Link
								className='text-decoration-none'
								href={EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_DMARC}
								target='_blank'>
								{' '}
								SendGrid's official article.
							</Link>
						</li>
					</ul>
				</div>
			</AccordionItem>
		</Accordion>
	);
};

export default EmailSenderGuide;
