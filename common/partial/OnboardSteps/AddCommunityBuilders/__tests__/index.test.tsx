import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AddCommunityBuilders from '../index';
import { bccCbInviteAPI } from '@lib/api/onbordingstep';
import { getBecomeCreatorAPI, updateBecomeCreatorAPI } from '@lib/api/v2/brand';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';

const mockTrackCommunityMembersAdded = vi.fn();

vi.mock('@lib/api/onbordingstep', () => ({
	bccCbInviteAPI: vi.fn(),
}));

vi.mock('@lib/api/v2/brand', () => ({
	getBecomeCreatorAPI: vi.fn(),
	updateBecomeCreatorAPI: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/events', () => ({
	useTrackCommunityMembersAdded: () => mockTrackCommunityMembersAdded,
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: {
		getState: vi.fn(() => ({
			brand: { name: 'Fixture Brand', logo: 'brand.png' },
		})),
	},
}));

vi.mock('@common/partial/NotificationTemplate/Modal', () => ({
	default: ({ isOpen, workflowName, brand }: any) =>
		isOpen ? (
			<div data-testid='notification-modal'>
				<span>{workflowName}</span>
				<span>{brand.name}</span>
			</div>
		) : null,
}));

vi.mock('@common/partial/NotificationTemplate/AddCreators', () => ({
	appPushTemplateCreators: '<p>push</p>',
	smsTemplateCreators: '<p>sms</p>',
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterLeft = ({ children }: any) => <div>{children}</div>;
	const CardFooterRight = ({ children }: any) => <div>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	return { default: Card, CardBody, CardFooter, CardFooterLeft, CardFooterRight, CardHeader };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button type={type || 'button'} disabled={!!isDisable} onClick={onClick}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children }: any) => <div data-testid='alert'>{children}</div>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/bootstrap/forms/Checks', () => {
	const Checks = ({ id, label, name, value, onChange, checked, disabled, type }: any) => {
		const inputType = type === 'switch' ? 'checkbox' : type || 'radio';
		return (
			<label>
				<input
					type={inputType}
					id={id}
					name={name}
					value={value}
					aria-label={label || id}
					checked={inputType === 'radio' ? checked === value : !!checked}
					disabled={!!disabled}
					onChange={onChange}
				/>
				{label}
			</label>
		);
	};
	const ChecksGroup = ({ children }: any) => <div>{children}</div>;
	return { default: Checks, ChecksGroup };
});

vi.mock('@components/post-onboard/EmailTag', () => ({
	default: ({ onChipAdd, disabled }: any) => (
		<button
			type='button'
			data-testid='add-email-chip'
			disabled={!!disabled}
			onClick={() => onChipAdd([{ value: 'creator@example.com' }])}>
			Add email chip
		</button>
	),
}));

vi.mock('@components/post-onboard/PhoneTag', () => ({
	default: ({ onChipAdd }: any) => (
		<button
			type='button'
			data-testid='add-phone-chip'
			onClick={() => onChipAdd([{ value: '+15551234567' }])}>
			Add phone chip
		</button>
	),
}));

vi.mock('@components/post-onboard/UsernameTags', () => ({
	default: ({ onChipAdd, metadata }: any) => (
		<button
			type='button'
			data-testid='add-username-chip'
			data-metadata={JSON.stringify(metadata || {})}
			onClick={() => onChipAdd([{ value: 'creator_one' }])}>
			Add username chip
		</button>
	),
}));

vi.mock('../../../../../components/MultipleFileUpload', () => ({
	default: ({ onFileAdd, uploadPath }: any) => (
		<button
			type='button'
			data-testid='add-csv-file'
			data-upload-path={uploadPath}
			onClick={() =>
				onFileAdd([{ timeStampName: 'creators.csv', file: { name: 'raw.csv' } }])
			}>
			Add csv file
		</button>
	),
}));

const defaultProps = {
	onStepCompleted: vi.fn(),
	isStepCompleted: false,
};

const renderLoaded = async (props = {}) => {
	render(<AddCommunityBuilders {...defaultProps} {...props} />);
	await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
};

describe('AddCommunityBuilders', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
		(getBecomeCreatorAPI as any).mockResolvedValue({
			code: 200,
			data: { show_become_creator: false },
		});
		(updateBecomeCreatorAPI as any).mockResolvedValue({ code: 200 });
		(bccCbInviteAPI as any).mockResolvedValue({ code: 200, message: 'Invites sent' });
	});

	it('shows loading state while creator program details are loading', async () => {
		(getBecomeCreatorAPI as any).mockReturnValue(new Promise(() => {}));
		await act(async () => {
			render(<AddCommunityBuilders {...defaultProps} />);
		});
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});

	it('fetches creator program details and renders the onboarding header', async () => {
		await renderLoaded();
		expect(getBecomeCreatorAPI).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
		expect(screen.getByText('Add Creators')).toBeInTheDocument();
		expect(screen.getByTestId('icon-ManageAccounts')).toBeInTheDocument();
	});

	it('shows validation feedback when continuing without any invite values', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));
		expect(await screen.findByText('Please enter at least one value')).toBeInTheDocument();
		expect(bccCbInviteAPI).not.toHaveBeenCalled();
	});

	it('invites creators by email and completes the next onboarding step', async () => {
		const onStepCompleted = vi.fn();
		await renderLoaded({ onStepCompleted });
		fireEvent.click(screen.getByTestId('add-email-chip'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbInviteAPI).toHaveBeenCalledWith({
				invitation_type: 1,
				invitation_to: ['creator@example.com'],
			}),
		);
		expect(showNotification).toHaveBeenCalledWith('Success!', 'Invites sent');
		expect(onStepCompleted).toHaveBeenCalledWith('TAB_ADD_COMMUNITY_MEMBERS', 'ADD_USERS');
		expect(mockTrackCommunityMembersAdded).toHaveBeenCalledWith('CreatorsAdded', {
			invitation_type: 1,
			invitation_to: ['creator@example.com'],
		});
	});

	it('supports CSV import invites with the creator upload path', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('Import List'));
		expect(screen.getByTestId('add-csv-file')).toHaveAttribute(
			'data-upload-path',
			'uploads/brands/cb_invitation/',
		);
		fireEvent.click(screen.getByTestId('add-csv-file'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbInviteAPI).toHaveBeenCalledWith({
				invitation_type: 4,
				csv_file_name: ['creators.csv'],
			}),
		);
	});

	it('updates creator program banner state', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('isBannerEnabled'));
		await waitFor(() =>
			expect(updateBecomeCreatorAPI).toHaveBeenCalledWith({ show_become_creator: true }),
		);
		expect(showNotification).toHaveBeenCalledWith(
			'Enabled!',
			'Creator program successfully enabled.',
		);
	});

	it('opens notification template preview with creator workflow details', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /preview template/i }));
		expect(screen.getByTestId('notification-modal')).toHaveTextContent('added-as-creator');
		expect(screen.getByTestId('notification-modal')).toHaveTextContent('Fixture Brand');
	});

	it('disables invite controls when creator permissions are read-only or denied', async () => {
		(isReadOnlyField as any).mockReturnValue(true);
		(hasPermission as any).mockReturnValue(false);
		await renderLoaded();
		expect(screen.getByLabelText('Email')).toBeDisabled();
		expect(screen.getByTestId('add-email-chip')).toBeDisabled();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});
});
