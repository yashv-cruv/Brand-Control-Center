import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import WhiteLabelGuide from '../WhiteLabelGuide';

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

describe('WhiteLabelGuide', () => {
	const domain = 'community.testbrand.com';

	it('renders accordion', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByTestId('accordion')).toBeInTheDocument();
		expect(screen.getByTestId('accordion-item')).toBeInTheDocument();
	});

	it('renders StickyNote2 icon in title', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByTestId('icon-StickyNote2')).toBeInTheDocument();
	});

	it('renders guide title text', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('Steps to White-Label Your Subdomain')).toBeInTheDocument();
	});

	it('renders DNS record update heading', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText('Update your DNS record :')).toBeInTheDocument();
	});

	it('renders CNAME instruction steps', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText(/Sign in to your domain host account/)).toBeInTheDocument();
		expect(screen.getByText(/Add a record of type CNAME/)).toBeInTheDocument();
		expect(screen.getByText(/Choose a name for your CNAME record/)).toBeInTheDocument();
	});

	it('renders link with currentDomain and correct href', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		const link = screen.getByRole('link', { name: domain });
		expect(link).toHaveAttribute('href', `https://${domain}?utm_source=bcc`);
		expect(link).toHaveAttribute('target', '_blank');
	});

	it('renders final instructions text', () => {
		render(<WhiteLabelGuide currentDomain={domain} />);
		expect(screen.getByText(/Add the final whitelabeled URL/)).toBeInTheDocument();
	});

	it('renders different domain correctly', () => {
		render(<WhiteLabelGuide currentDomain='other.brand.com' />);
		const link = screen.getByRole('link', { name: 'other.brand.com' });
		expect(link).toHaveAttribute('href', 'https://other.brand.com?utm_source=bcc');
	});
});
