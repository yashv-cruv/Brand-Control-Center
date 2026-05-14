import React from 'react';
import Link from 'next/link';
import Accordion, { AccordionItem } from '@components/bootstrap/Accordion';
import Icon from '@components/icon/Icon';

const WhiteLabelGuide = ({ currentDomain }: { currentDomain: string }) => {
	return (
		<Accordion
			id='white-label-guide'
			activeItemId='white-label-guide'
			shadow='none'
			color='warning'
			className='warning-accordion'>
			<AccordionItem
				id='white-label-guide'
				title={
					(
						<>
							<Icon icon='StickyNote2' color='warning' size='2x' className='me-2' />
							Steps to White-Label Your Subdomain
						</>
					) as any
				}
				headerTag='h4'
				overWriteColor='warning'>
				<div>
					<p className='text-gray-900 fw-medium mb-2'>Update your DNS record :</p>
					<ul className='text-gray-600 fw-medium small'>
						<li>
							Sign in to your domain host account and navigate to your DNS or name
							server settings.
						</li>
						<li>Add a record of type CNAME.</li>
						<li>Choose a name for your CNAME record (e.g., community).</li>
						<li>
							Point this record to{' '}
							<Link
								className='text-decoration-none'
								href={`https://${currentDomain}?utm_source=bcc`}
								rel='noreferrer'
								target='_blank'>
								{currentDomain}
							</Link>{' '}
							as the value.
						</li>
					</ul>
				</div>

				<p className='text-gray-600 small fw-medium mb-2'>
					Add the final whitelabeled URL (e.g., community.yourdomain.com) below and click
					Save.
				</p>
			</AccordionItem>
		</Accordion>
	);
};

export default WhiteLabelGuide;
