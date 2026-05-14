import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import EmailWhiteLabelGuide from '../EmailWhiteLabelGuide';

vi.mock('@components/bootstrap/Accordion', () => {
	const Accordion = ({ children }: any) => <div data-testid='accordion'>{children}</div>;
	const AccordionItem = ({ children, title }: any) => (
		<div data-testid='accordion-item'>
			<div data-testid='accordion-title'>{title}</div>
			{children}
		</div>
	);
	return { default: Accordion, AccordionItem };
});

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('next/link', () => ({
	default: ({ children, href, target }: any) => (
		<a href={href} target={target}>
			{children}
		</a>
	),
}));

vi.mock('react-jss', () => ({
	createUseStyles: () => () => ({ accordion: 'accordion' }),
}));

describe('EmailWhiteLabelGuide', () => {
	const domain = 'mail.testbrand.com';

	it('renders accordion', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByTestId('accordion')).toBeInTheDocument();
		expect(screen.getByTestId('accordion-item')).toBeInTheDocument();
	});

	it('renders StickyNote2 icon in title', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByTestId('icon-StickyNote2')).toBeInTheDocument();
	});

	it('renders guide title text', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('Steps to White-Label Your Sender Email')).toBeInTheDocument();
	});

	it('renders DNS record section heading', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('To update your DNS records :')).toBeInTheDocument();
	});

	it('renders CNAME instruction with domain link', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText(/Sign in to your domain host account/)).toBeInTheDocument();
		const domainLink = screen.getByRole('link', { name: `${domain}.` });
		expect(domainLink).toHaveAttribute('href', `https://${domain}?utm_source=bcc`);
		expect(domainLink).toHaveAttribute('target', '_blank');
	});

	it('renders no-reply section heading', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('Avoid Using "No-Reply" Email Addresses:')).toBeInTheDocument();
	});

	it('renders no-reply warning text', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(
			screen.getByText(/do not use email addresses that contain terms like "no-reply"/i),
		).toBeInTheDocument();
	});

	it('renders SendGrid no-reply link with correct href', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		const link = screen.getByRole('link', { name: /sendgrid.*official guide/i });
		expect(link).toHaveAttribute('href', EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_NOREPLY);
		expect(link).toHaveAttribute('target', '_blank');
	});

	it('renders DMARC section heading', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('Check Your DMARC Record:')).toBeInTheDocument();
	});

	it('renders DMARC guidance text', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText(/Ensure the DMARC record under your DNS/)).toBeInTheDocument();
		expect(screen.getByText(/p=none/)).toBeInTheDocument();
	});

	it('renders SendGrid DMARC link with correct href', () => {
		render(<EmailWhiteLabelGuide currentDomain={domain} />);
		const link = screen.getByRole('link', { name: 'SendGrid article.' });
		expect(link).toHaveAttribute('href', EXTERNAL_LINKS.EMAIL_DOCS.SENDGRID_DMARC);
		expect(link).toHaveAttribute('target', '_blank');
	});

	it('renders different domain correctly', () => {
		render(<EmailWhiteLabelGuide currentDomain='mail.other.com' />);
		const link = screen.getByRole('link', { name: 'mail.other.com.' });
		expect(link).toHaveAttribute('href', 'https://mail.other.com?utm_source=bcc');
	});
});
