import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('next/link', () => ({
	default: ({ children, onClick, href, className }: any) => (
		<a href={href} onClick={onClick} className={className}>
			{children}
		</a>
	),
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children, className }: any) => <div className={className}>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, color, className }: any) => (
		<span data-testid={`icon-${icon}`} className={className} />
	),
}));

vi.mock('@components/GenericModal', () => ({
	default: ({ isOpen, config, onClose }: any) =>
		isOpen ? (
			<div data-testid='generic-modal'>
				<button onClick={onClose} data-testid='modal-close'>
					Close
				</button>
				{config?.message}
			</div>
		) : null,
}));

vi.mock('@common/data/modalConfigs', () => ({
	modalConfigs: {
		JSONFormat: { title: 'JSON Format', size: 'xl' },
	},
}));

vi.mock('../data', () => ({
	videoFields: [
		{
			field: 'id',
			required: true,
			type: 'String',
			description: 'Unique ID used for deduplication',
		},
		{
			field: 'video_url',
			required: true,
			type: 'String',
			description: 'Video URL for deduplication',
		},
		{ field: 'title', required: false, type: 'String', description: 'Title of the video' },
	],
}));

import FormatModal from '../FormatModal';

describe('FormatModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders the info alert on initial load', () => {
		render(<FormatModal />);
		expect(screen.getByText(/view the system fields/i)).toBeInTheDocument();
	});

	it('renders the "here" link in the alert', () => {
		render(<FormatModal />);
		expect(screen.getByText('here')).toBeInTheDocument();
	});

	it('renders the Info icon in the alert', () => {
		render(<FormatModal />);
		expect(screen.getByTestId('icon-Info')).toBeInTheDocument();
	});

	it('does not show the generic modal on initial render', () => {
		render(<FormatModal />);
		expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
	});

	it('opens the generic modal when the "here" link is clicked', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
	});

	it('renders video fields table rows inside the modal', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		expect(screen.getByText('id')).toBeInTheDocument();
		expect(screen.getByText('video_url')).toBeInTheDocument();
		expect(screen.getByText('title')).toBeInTheDocument();
	});

	it('shows Required badge for required fields in modal', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		const requiredBadges = screen.getAllByText('Required');
		expect(requiredBadges.length).toBeGreaterThan(0);
	});

	it('shows Optional badge for optional fields in modal', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		expect(screen.getByText('Optional')).toBeInTheDocument();
	});

	it('shows field type badges (String/Number) in modal', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		const stringBadges = screen.getAllByText('String');
		expect(stringBadges.length).toBeGreaterThan(0);
	});

	it('closes the modal when onClose is called', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
		await userEvent.click(screen.getByTestId('modal-close'));
		expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
	});

	it('shows the field mapping alert inside the modal', async () => {
		render(<FormatModal />);
		await userEvent.click(screen.getByText('here'));
		expect(screen.getByText(/field names don't have to match exactly/i)).toBeInTheDocument();
	});

	it('prevents default link navigation when clicking "here"', async () => {
		render(<FormatModal />);
		const link = screen.getByText('here');
		const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
		const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault');
		link.dispatchEvent(clickEvent);
		expect(preventDefaultSpy).toHaveBeenCalled();
	});
});
