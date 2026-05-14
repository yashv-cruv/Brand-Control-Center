import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bccCbMemberInviteAPI, getCommunitiesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import AddCommunityMembers from '../index';

const mockTrackCommunityMembersAdded = vi.fn();

vi.mock('@lib/api/onbordingstep', () => ({
	bccCbMemberInviteAPI: vi.fn(),
	getCommunitiesAPI: vi.fn(),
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

vi.mock('@common/function/getWebpUrlForImage', () => ({
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: {
		getState: vi.fn(() => ({
			brand: { name: 'Fixture Brand', logo: 'brand.png' },
		})),
	},
}));

vi.mock('@assets/images/community-placeholder.png', () => ({
	default: 'community-placeholder.png',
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

vi.mock('@common/partial/NotificationTemplate/AddCommunityMembers', () => ({
	appPushTemplateCommunityMember: '<p>push</p>',
	smsTemplateCommunityMember: '<p>sms</p>',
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

vi.mock('@components/Avatar', () => ({
	default: ({ src }: any) => <img data-testid='avatar' src={src} alt='community' />,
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
			onClick={() => onChipAdd([{ value: 'member@example.com' }])}>
			Add email chip
		</button>
	),
}));

vi.mock('@components/post-onboard/PhoneTag', () => ({
	default: ({ onChipAdd }: any) => (
		<button
			type='button'
			data-testid='add-phone-chip'
			onClick={() => onChipAdd([{ value: '+15557654321' }])}>
			Add phone chip
		</button>
	),
}));

vi.mock('@components/post-onboard/UsernameTags', () => ({
	default: ({ onChipAdd }: any) => (
		<button
			type='button'
			data-testid='add-username-chip'
			onClick={() => onChipAdd([{ value: 'member_one' }])}>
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
				onFileAdd([{ timeStampName: 'members.csv', file: { name: 'raw.csv' } }])
			}>
			Add csv file
		</button>
	),
}));

const makeCommunity = (overrides: Partial<any> = {}) => ({
	community_id: 'community-1',
	name: 'Alpha Community',
	dp_s: 'alpha.png',
	...overrides,
});

const defaultProps = {
	onStepCompleted: vi.fn(),
	onSuccessStep: vi.fn().mockResolvedValue(undefined),
};

const renderLoaded = async (props = {}) => {
	render(<AddCommunityMembers {...defaultProps} {...props} />);
	await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
};

describe('AddCommunityMembers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
		(getCommunitiesAPI as any).mockResolvedValue({
			code: 200,
			data: { communities: [makeCommunity()] },
		});
		(bccCbMemberInviteAPI as any).mockResolvedValue({ code: 200, message: 'Members invited' });
	});

	it('shows loading state while communities are loading', async () => {
		(getCommunitiesAPI as any).mockReturnValue(new Promise(() => {}));
		await act(async () => {
			render(<AddCommunityMembers {...defaultProps} />);
		});
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});

	it('fetches and renders community summary chips', async () => {
		await renderLoaded();
		expect(getCommunitiesAPI).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
		expect(screen.getByText('Add community members')).toBeInTheDocument();
		expect(screen.getByText('Communities (1)')).toBeInTheDocument();
		expect(screen.getByText('Alpha Community')).toBeInTheDocument();
	});

	it('toggles expanded community list when more than eight communities exist', async () => {
		(getCommunitiesAPI as any).mockResolvedValue({
			code: 200,
			data: {
				communities: Array.from({ length: 10 }, (_, index) =>
					makeCommunity({
						community_id: `community-${index}`,
						name: `Community ${index}`,
					}),
				),
			},
		});
		await renderLoaded();
		expect(screen.queryByText('Community 9')).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: '2+ More' }));
		expect(screen.getByText('Community 9')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'View Less' })).toBeInTheDocument();
	});

	it('shows empty state and allows skipping when no communities exist', async () => {
		const onStepCompleted = vi.fn();
		(getCommunitiesAPI as any).mockResolvedValue({ code: 200, data: { communities: [] } });
		await renderLoaded({ onStepCompleted });
		expect(screen.getByText('No communities found.')).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: /skip for now/i }));
		expect(onStepCompleted).toHaveBeenCalledWith('TAB_ADD_LOOP_COLLABORATORS', 'ADD_USERS');
	});

	it('shows validation feedback when continuing without invite values', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));
		expect(await screen.findByText('Please enter at least one value')).toBeInTheDocument();
		expect(bccCbMemberInviteAPI).not.toHaveBeenCalled();
	});

	it('invites members by email and advances to loop collaborators', async () => {
		const onStepCompleted = vi.fn();
		const onSuccessStep = vi.fn().mockResolvedValue(undefined);
		await renderLoaded({ onStepCompleted, onSuccessStep });
		fireEvent.click(screen.getByTestId('add-email-chip'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbMemberInviteAPI).toHaveBeenCalledWith({
				invitation_type: 1,
				invitation_to: ['member@example.com'],
			}),
		);
		expect(onSuccessStep).toHaveBeenCalledTimes(1);
		expect(onStepCompleted).toHaveBeenCalledWith('TAB_ADD_LOOP_COLLABORATORS', 'ADD_USERS');
		expect(showNotification).toHaveBeenCalledWith('Success!', 'Members invited');
		expect(mockTrackCommunityMembersAdded).toHaveBeenCalledWith('CommunityMembersAdded', {
			invitation_type: 1,
			invitation_to: ['member@example.com'],
		});
	});

	it('normalizes phone invites by removing the plus sign', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('Phone'));
		fireEvent.click(screen.getByTestId('add-phone-chip'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbMemberInviteAPI).toHaveBeenCalledWith({
				invitation_type: 2,
				invitation_to: ['15557654321'],
			}),
		);
	});

	it('supports CSV import invites with the community members upload path', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByLabelText('Import List'));
		expect(screen.getByTestId('add-csv-file')).toHaveAttribute(
			'data-upload-path',
			'uploads/brands/community_members_invitation/',
		);
		fireEvent.click(screen.getByTestId('add-csv-file'));
		fireEvent.click(screen.getByRole('button', { name: /continue/i }));

		await waitFor(() =>
			expect(bccCbMemberInviteAPI).toHaveBeenCalledWith({
				invitation_type: 4,
				csv_file_name: ['members.csv'],
			}),
		);
	});

	it('opens notification template preview with community member workflow details', async () => {
		await renderLoaded();
		fireEvent.click(screen.getByRole('button', { name: /preview template/i }));
		expect(screen.getByTestId('notification-modal')).toHaveTextContent(
			'added-as-community-member',
		);
		expect(screen.getByTestId('notification-modal')).toHaveTextContent('Fixture Brand');
	});

	it('disables controls when community member permissions are read-only or denied', async () => {
		(isReadOnlyField as any).mockReturnValue(true);
		(hasPermission as any).mockReturnValue(false);
		await renderLoaded();
		expect(screen.getByLabelText('Email')).toBeDisabled();
		expect(screen.getByTestId('add-email-chip')).toBeDisabled();
		expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
	});
});
