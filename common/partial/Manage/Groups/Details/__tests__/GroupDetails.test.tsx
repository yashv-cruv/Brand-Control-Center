import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupDetails from '../GroupDetails';

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/loop', () => ({
	__esModule: true,
	updateLoopAPI: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@common/function/privacyConfig', () => ({
	__esModule: true,
	publicCommunityLoopconfig: [
		{
			title: 'Visibility',
			id: 3,
			access_types: [
				{
					id: 5,
					title: 'Everyone',
					icon: 'Public',
					description: 'Everyone can see this group.',
				},
				{
					id: 6,
					title: 'Group Members Only',
					icon: 'Lock',
					description: 'Only members can see this group.',
					disabled_access_types: [7],
				},
			],
		},
		{
			title: 'Who Can Post',
			id: 5,
			access_types: [
				{
					id: 7,
					title: 'All Members',
					icon: 'Group',
					description: 'All members can post.',
				},
				{
					id: 8,
					title: 'Admins Only',
					icon: 'AdminPanelSettings',
					description: 'Only admins can post.',
				},
			],
		},
	],
	privateCommunityLoopConfig: [
		{
			title: 'Visibility',
			id: 4,
			access_types: [
				{
					id: 5,
					title: 'Everyone',
					icon: 'Public',
					description: 'Everyone can see this group.',
				},
				{
					id: 6,
					title: 'Group Members Only',
					icon: 'Lock',
					description: 'Only members can see this group.',
					disabled_access_types: null,
				},
			],
		},
		{
			title: 'Who Can Post',
			id: 6,
			access_types: [
				{
					id: 7,
					title: 'All Members',
					icon: 'Group',
					description: 'All members can post.',
				},
				{
					id: 8,
					title: 'Admins Only',
					icon: 'AdminPanelSettings',
					description: 'Only admins can post.',
				},
			],
		},
	],
}));

vi.mock('../../../../../helpers/helpers', () => ({
	__esModule: true,
	splitStringByHash: vi.fn((s: string) => [s]),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		groupPrivacySwitch: {
			title: 'Switch Group Privacy',
			description: 'Are you sure?',
			confirmLabel: 'Switch',
		},
	},
}));

// ─── GenericModal mock ────────────────────────────────────────────────────────
let capturedPrivacyModalProceed: (() => void) | null = null;
let capturedPrivacyModalClose: (() => void) | null = null;

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onProceed,
		onClose,
	}: {
		isOpen: boolean;
		config: any;
		onClose: () => void;
		onProceed: () => void;
		isLoading?: boolean;
	}) => {
		capturedPrivacyModalProceed = onProceed;
		capturedPrivacyModalClose = onClose;
		return isOpen ? (
			<div data-testid='privacy-switch-modal'>
				<button data-testid='privacy-modal-confirm' onClick={onProceed}>
					Switch
				</button>
				<button data-testid='privacy-modal-close' onClick={onClose}>
					Cancel
				</button>
			</div>
		) : null;
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children, tag, onSubmit }: any) => {
		const Tag = tag ?? 'div';
		return (
			<Tag data-testid='group-details-form' onSubmit={onSubmit}>
				{children}
			</Tag>
		);
	},
	CardBody: ({ children }: any) => <div>{children}</div>,
	CardFooter: ({ children }: any) => <div>{children}</div>,
	CardFooterRight: ({ children }: any) => <div>{children}</div>,
	CardHeader: ({ children }: any) => <div>{children}</div>,
	CardLabel: ({ children }: any) => <div>{children}</div>,
	CardTitle: ({ children }: any) => <h5>{children}</h5>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder, disabled, id, name, onBlur }: any) => (
		<input
			data-testid={`input-${placeholder ?? id ?? 'unknown'}`}
			placeholder={placeholder}
			name={name ?? id}
			value={value ?? ''}
			onChange={onChange}
			onBlur={onBlur}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder, disabled, name, onBlur }: any) => (
		<textarea
			data-testid={`textarea-${placeholder}`}
			placeholder={placeholder}
			name={name}
			value={value ?? ''}
			onChange={onChange}
			onBlur={onBlur}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/CustomChecks', () => ({
	__esModule: true,
	default: ({ label, name, value, onChange, checked, disabled }: any) => (
		<div>
			<input
				type='radio'
				data-testid={`radio-${name}-${value}`}
				name={name}
				value={value}
				checked={checked === value}
				onChange={onChange}
				disabled={disabled}
			/>
			<label>{label}</label>
		</div>
	),
	ChecksGroup: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick, isDisable, type, icon }: any) => {
		const label = Array.isArray(children)
			? children
					.filter((c: any) => typeof c === 'string')
					.join('')
					.trim() ||
				(icon ?? 'icon-btn')
			: typeof children === 'string'
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button
				data-testid={`button-${label}`}
				disabled={isDisable}
				onClick={onClick}
				type={type}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { updateLoopAPI } from '@lib/api/loop';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockUpdateLoopAPI = updateLoopAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const makeGroupDetails = (overrides: Partial<any> = {}): any => ({
	chat_id: 'group-1',
	is_welcome_loop: false,
	type: 1,
	share_url: 0,
	settings: { discoverable: true },
	slug: 'test-group',
	is_ai_generated: false,
	position: 1,
	group: {
		group_id: 'g-1',
		group_name: 'Test Group',
		group_description: 'Test description',
		color_code: '#000',
		text_color_code: '#fff',
		dp: '',
		dp_s: '',
		dp_m: '',
		dp_l: '',
		no_of_views: 0,
		no_of_videos: 5,
		no_of_members: 3,
		no_of_subscribers: 10,
		no_of_comments: 0,
		no_of_reactions: 0,
		created_at: '2024-01-01T00:00:00Z',
	},
	logged_in_user_status: 1,
	owner: {
		member_id: 'owner-1',
		name: 'Owner Name',
		bio: '',
		username: 'owneruser',
		phone: '',
		is_avatar: false,
		is_brand_system_user: false,
		brand: { brand_user_logo: 0, brand_id: 1, brand_slug: 'brand' },
		profile_image: '',
		profile_image_s: '',
		profile_image_m: '',
		profile_image_l: '',
	},
	actions: [
		{ action_id: 3, access_type_id: 5 },
		{ action_id: 5, access_type_id: 7 },
	],
	community: {
		community_id: 'com-1',
		slug: 'test-community',
		handle: 'test-community',
		name: 'Test Community',
		description: 'A test community',
		color_code: '#000',
		text_color_code: '#fff',
		dp: '',
		dp_s: '',
		dp_m: '',
		dp_l: '',
		share_url: 'https://example.com/community',
		type: 1,
		pinned_groups_count: 0,
	},
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupDetails', () => {
	const mockSetGroupDetails = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		capturedPrivacyModalProceed = null;
		capturedPrivacyModalClose = null;
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders Details title', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByText('Details')).toBeInTheDocument();
		});

		it('renders group name input', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('input-Enter group name')).toBeInTheDocument();
		});

		it('renders description textarea', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('textarea-Enter description')).toBeInTheDocument();
		});

		it('renders Save button', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('button-Save')).toBeInTheDocument();
		});

		it('renders privacy section headers', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByText('Visibility')).toBeInTheDocument();
			expect(screen.getByText('Who Can Post')).toBeInTheDocument();
		});
	});

	// ─── Initial values ───────────────────────────────────────────────────────
	describe('Initial values', () => {
		it('shows group name as initial value', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('input-Enter group name')).toHaveValue('Test Group');
		});

		it('shows group description as initial value', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('textarea-Enter description')).toHaveValue(
				'Test description',
			);
		});
	});

	// ─── Save button state ────────────────────────────────────────────────────
	describe('Save button state', () => {
		it('Save button is disabled when form is not dirty', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});

		it('Save button is disabled without edit permission', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});

		it('Save button is enabled after changing group name', async () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.change(screen.getByTestId('input-Enter group name'), {
				target: { value: 'Updated Group Name', name: 'name' },
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Save')).not.toBeDisabled();
			});
		});
	});

	// ─── Form submission ──────────────────────────────────────────────────────
	describe('Form submission', () => {
		it('calls updateLoopAPI with chat_id on submit', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			await act(async () => {
				fireEvent.submit(screen.getByTestId('group-details-form'));
			});
			expect(mockUpdateLoopAPI).toHaveBeenCalledWith(expect.any(Object), 'group-1');
		});

		it('includes changed name in payload', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.change(screen.getByTestId('input-Enter group name'), {
				target: { value: 'Updated Name', name: 'name' },
			});
			await act(async () => {
				fireEvent.submit(screen.getByTestId('group-details-form'));
			});
			expect(mockUpdateLoopAPI).toHaveBeenCalledWith(
				expect.objectContaining({ name: 'Updated Name' }),
				'group-1',
			);
		});

		it('includes changed description in payload', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.change(screen.getByTestId('textarea-Enter description'), {
				target: { value: 'Updated description text', name: 'description' },
			});
			await act(async () => {
				fireEvent.submit(screen.getByTestId('group-details-form'));
			});
			expect(mockUpdateLoopAPI).toHaveBeenCalledWith(
				expect.objectContaining({ description: 'Updated description text' }),
				'group-1',
			);
		});

		it('calls setGroupDetails after successful update', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.change(screen.getByTestId('input-Enter group name'), {
				target: { value: 'New Name', name: 'name' },
			});
			await act(async () => {
				fireEvent.submit(screen.getByTestId('group-details-form'));
			});
			await waitFor(() => {
				expect(mockSetGroupDetails).toHaveBeenCalled();
			});
		});

		it('shows success notification after update', async () => {
			mockUpdateLoopAPI.mockResolvedValue({ code: 200 });
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			await act(async () => {
				fireEvent.submit(screen.getByTestId('group-details-form'));
			});
			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith(
					'Success!',
					'Group has been updated successfully.',
				);
			});
		});
	});

	// ─── Privacy switch modal ─────────────────────────────────────────────────
	describe('Privacy switch modal', () => {
		it('opens privacy switch modal when switching to private on a public community', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails({
						community: {
							type: 1,
							name: 'Test Community',
							community_id: 'com-1',
							slug: 'test',
							handle: 'test',
							description: '',
							color_code: '',
							text_color_code: '',
							dp: '',
							dp_s: '',
							dp_m: '',
							dp_l: '',
							share_url: '',
							pinned_groups_count: 0,
						},
					})}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.click(screen.getByTestId('radio-accessTypeOne-6'));
			expect(screen.getByTestId('privacy-switch-modal')).toBeInTheDocument();
		});

		it('closes privacy switch modal when close button is clicked', () => {
			render(
				<GroupDetails
					groupDetails={makeGroupDetails()}
					setGroupDetails={mockSetGroupDetails}
				/>,
			);
			fireEvent.click(screen.getByTestId('radio-accessTypeOne-6'));
			expect(screen.getByTestId('privacy-switch-modal')).toBeInTheDocument();
			fireEvent.click(screen.getByTestId('privacy-modal-close'));
			expect(screen.queryByTestId('privacy-switch-modal')).not.toBeInTheDocument();
		});
	});
});
