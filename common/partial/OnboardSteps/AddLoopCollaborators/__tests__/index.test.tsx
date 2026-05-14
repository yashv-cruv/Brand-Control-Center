import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AddLoopCollaborators from '../index';
import { bccCbCollaboratorInviteAPI, getLoopsAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';

const mockTrackCommunityMembersAdded = vi.fn();

vi.mock('@lib/api/onbordingstep', () => ({
	bccCbCollaboratorInviteAPI: vi.fn(),
	getLoopsAPI: vi.fn(),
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

vi.mock('@common/partial/NotificationTemplate/AddGroupMembers', () => ({
	appPushTemplateGroupMembers: '<p>push</p>',
	smsTemplateGroupMembers: '<p>sms</p>',
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterRight = ({ children }: any) => <div>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardLabel = ({ children }: any) => <div>{children}</div>;
	const CardTitle = ({ children }: any) => <h5>{children}</h5>;
	return {
		default: Card,
		CardBody,
		CardFooter,
		CardFooterRight,
		CardHeader,
		CardLabel,
		CardTitle,
	};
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
	const Checks = ({ id, label, name, value, onChange, checked, disabled, type }: any) => (
		<label>
			<input
				type={type || 'radio'}
				id={id}
				name={name}
				value={value}
				aria-label={label || id}
				checked={checked === value}
				disabled={!!disabled}
				onChange={onChange}
			/>
			{label}
		</label>
	);
	const ChecksGroup = ({ children }: any) => <div>{children}</div>;
	return { default: Checks, ChecksGroup };
});

vi.mock('@components/post-onboard/EmailTag', () => ({
	default: ({ onChipAdd, disabled }: any) => (
		<button
			type='button'
			data-testid='add-email-chip'
			disabled={!!disabled}
			onClick={() => onChipAdd([{ value: 'group@example.com' }])}>
			Add email chip
		</button>
	),
}));

vi.mock('@components/post-onboard/PhoneTag', () => ({
	default: ({ onChipAdd }: any) => (
		<button
			type='button'
			data-testid='add-phone-chip'
			onClick={() => onChipAdd([{ value: '+15559876543' }])}>
			Add phone chip
		</button>
	),
}));

vi.mock('@components/post-onboard/UsernameTags', () => ({
	default: ({ onChipAdd }: any) => (
		<button
			type='button'
			data-testid='add-username-chip'
			onClick={() => onChipAdd([{ value: 'group_member_one' }])}>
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
			onClick={() => onFileAdd([{ timeStampName: 'groups.csv', file: { name: 'raw.csv' } }])}>
			Add csv file
		</button>
	),
}));

const makeLoop = (overrides: Partial<any> = {}) => ({
	id: 'loop-1',
	group: { group_name: 'Launch Group' },
	...overrides,
});

const defaultProps = {
	onStepCompleted: vi.fn(),
	onSuccessStep: vi.fn().mockResolvedValue(undefined),
};

const renderLoaded = async (props = {}) => {
	render(<AddLoopCollaborators {...defaultProps} {...props} />);
	await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
};

describe('AddLoopCollaborators', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
		(getLoopsAPI as any).mockResolvedValue({
			code: 200,
			data: { loops: [makeLoop()] },
		});
		(bccCbCollaboratorInviteAPI as any).mockResolvedValue({
			code: 200,
			message: 'Group members invited',
		});
	});

	it('shows loading state while groups are loading', async () => {
		(getLoopsAPI as any).mockReturnValue(new Promise(() => {}));
		await act(async () => {
			render(<AddLoopCollaborators {...defaultProps} />);
		});
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});

	it('fetches and renders group summary chips', async () => {
		await renderLoaded();
		expect(getLoopsAPI).toHaveBeenCalledWith({ is_loop_names_only: true });
		expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
		expect(screen.getByText('Add group members')).toBeInTheDocument();
		expect(screen.getByText('Groups (1)')).toBeInTheDocument();
		expect(screen.getByText('Launch Group')).toBeInTheDocument();
	});

	it('toggles expanded group list when more than eight groups exist', async () => {
		(getLoopsAPI as any).mockResolvedValue({
			code: 200,
			data: {
				loops: Array.from({ length: 10 }, (_, index) =>
					makeLoop({
						id: `loop-${index}`,
						group: { group_name: `Group ${index}` },
					}),
				),
			},
		});
		await renderLoaded();
		expect(screen.queryByText('Group 9')).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: '2+ More' }));
		expect(screen.getByText('Group 9')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'View Less' })).toBeInTheDocument();
	});

	it('shows empty state and allows skipping when no groups exist', async () => {
		const onStepCompleted = vi.fn();
		(getLoopsAPI as any).mockResolvedValue({ code: 200, data: { loops: [] } });
		await renderLoaded({ onStepCompleted });
		expect(screen.getByText('No groups found.')).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: /skip for now/i }));
		expect(onStepCompleted).toHaveBeenCalledWith('TAB_SIGN_CONTRACT', 'SUBSCRIPTION');
	});

	it('shows validation feedback when continuing without invite values', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));
		expect(await screen.findByText('Please enter at least one value')).toBeInTheDocument();
		expect(bccCbCollaboratorInviteAPI).not.toHaveBeenCalled();
	});

	it('invites group members by email and advances to sign contract', async () => {
		const onStepCompleted = vi.fn();
		const onSuccessStep = vi.fn().mockResolvedValue(undefined);
		await renderLoaded({ onStepCompleted, onSuccessStep });
		fireEvent.click(screen.getByTestId('add-email-chip'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbCollaboratorInviteAPI).toHaveBeenCalledWith({
				invitation_type: 1,
				invitation_to: ['group@example.com'],
			}),
		);
		expect(onSuccessStep).toHaveBeenCalledTimes(1);
		expect(onStepCompleted).toHaveBeenCalledWith('TAB_SIGN_CONTRACT', 'SUBSCRIPTION');
		expect(showNotification).toHaveBeenCalledWith('Success!', 'Group members invited');
		expect(mockTrackCommunityMembersAdded).toHaveBeenCalledWith('GroupMembersAdded', {
			invitation_type: 1,
			invitation_to: ['group@example.com'],
		});
	});

	it('supports Genuin id invites', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('Genuin id'));
		fireEvent.click(screen.getByTestId('add-username-chip'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbCollaboratorInviteAPI).toHaveBeenCalledWith({
				invitation_type: 3,
				invitation_to: ['group_member_one'],
			}),
		);
	});

	it('supports CSV import invites with the group members upload path', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('Import List'));
		expect(screen.getByTestId('add-csv-file')).toHaveAttribute(
			'data-upload-path',
			'uploads/brands/loop_collaborators_invitation/',
		);
		fireEvent.click(screen.getByTestId('add-csv-file'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbCollaboratorInviteAPI).toHaveBeenCalledWith({
				invitation_type: 4,
				csv_file_name: ['groups.csv'],
			}),
		);
	});

	it('opens notification template preview with group member workflow details', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /preview template/i }));
		expect(screen.getByTestId('notification-modal')).toHaveTextContent('added-as-group-member');
		expect(screen.getByTestId('notification-modal')).toHaveTextContent('Fixture Brand');
	});

	it('disables controls when group member permissions are read-only or denied', async () => {
		(isReadOnlyField as any).mockReturnValue(true);
		(hasPermission as any).mockReturnValue(false);
		await renderLoaded();
		expect(screen.getByLabelText('Email')).toBeDisabled();
		expect(screen.getByTestId('add-email-chip')).toBeDisabled();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});
});
