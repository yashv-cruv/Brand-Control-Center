import React from 'react';
import Link from 'next/link';
import { createUseStyles } from 'react-jss';
import Accordion, { AccordionItem } from '@components/bootstrap/Accordion';
import Icon from '@components/icon/Icon';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const useStyles = createUseStyles({
	accordion: {
		'& .accordion-item': {
			margin: 0,

			'& .accordion-header': {
				padding: 0,
				margin: 0,
				border: 'none',

				'& .accordion-button': {
					borderRadius: '0 0 0 0',
					backgroundColor: '#FFFAEE',
					borderBottom: '1px solid transparent !important',
					border: '1px solid #FFF1CB !important',
					fontSize: 14,
					fontWeight: 600,
					color: '#212529',
					outline: 'none !important',

					'&.collapsed': {
						borderRadius: '13px !important',
						borderBottom: '1px solid #FFF1CB !important',
					},
				},
			},

			'& .accordion-collapse': {
				backgroundColor: '#FFFAEE',
				outline: 'none !important',

				'&.show': {
					outlineColor: '#FFF1CB',
				},

				'&.collapsing': {
					outline: 'none !important',
				},

				'&.collapse': {
					outline: 'none !important',
				},
			},

			'& .accordion-body': {
				border: '1px solid #FFF1CB',
				borderTop: '1px solid transparent',

				'&:focus-visible': {
					border: '1px solid transparent !important',
					outline: 'none !important',
				},
			},
		},
	},
});

const EmailWhiteLabelGuide = ({ currentDomain }: { currentDomain: string }) => {
	const classes = useStyles();
	return (
		<Accordion
			id='white-label-guide'
			shadow='none'
			color='warning'
			className={classes.accordion}>
			<AccordionItem
				id='white-label-guide'
				title={
					(
						<>
							<Icon icon='StickyNote2' color='warning' size='2x' className='me-2' />
							Steps to White-Label Your Sender Email
						</>
					) as any
				}
				headerTag='h4'
				overWriteColor='warning'>
				<div>
					<p className='text-gray-900 fw-medium mb-2'>To update your DNS records :</p>
					<ul className='text-gray-600 small'>
						<li className='fw-medium'>
							Sign in to your domain host account and go to your DNS or name server
							settings.
						</li>
						<li className='fw-medium'>
							Update your CNAME and point it to{' '}
							<Link
								className='text-decoration-none'
								href={`https://${currentDomain}?utm_source=bcc`}
								rel='noreferrer'
								target='_blank'>
								{currentDomain}.
							</Link>
						</li>
					</ul>
				</div>

				<div>
					<p className='text-gray-900 fw-medium mb-2'>
						Avoid Using "No-Reply" Email Addresses:
					</p>
					<ul className='text-gray-600 small'>
						<li className='fw-medium'>
							Do not use email addresses that contain terms like "no-reply" or
							"do-not-reply".
						</li>
						<li className='fw-medium'>
							For best practices, refer to{' '}
							<Link
								className='text-decoration-none'
								href={EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_NOREPLY}
								target='_blank'>
								SendGrid’s official guide.
							</Link>
						</li>
					</ul>
				</div>

				<div>
					<p className='text-gray-900 fw-medium mb-2'>Check Your DMARC Record:</p>
					<ul className='text-gray-600 small'>
						<li className='fw-medium'>
							Ensure the DMARC record under your DNS is not blocking emails.
						</li>
						<li className='fw-medium'>
							We recommend to set the “p=none” parameter to avoid email rejection by
							receiving mail servers.
						</li>
						<li className='fw-medium'>
							For detailed guidance on configuring DMARC settings, refer to this
							official{' '}
							<Link
								className='text-decoration-none'
								href={EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_DMARC}
								target='_blank'>
								SendGrid article.
							</Link>
						</li>
					</ul>
				</div>
			</AccordionItem>
		</Accordion>
	);
};

export default EmailWhiteLabelGuide;
