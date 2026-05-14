import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityGeneral from '../CommunityGeneral';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	updateCommunityAPI: vi.fn(),
	addCommunityModeratorsAPI: vi.fn(),
	leaveCommunityAPI: vi.fn(),
}));

vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── Permission mocks ─────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Options store mock ───────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	__esModule: true,
	useOptionsStore: {
		getState: vi.fn(() => ({ brand: { name: 'Test Brand' } })),
	},
}));

// ─── Communities store mock ───────────────────────────────────────────────────
const mockSetCommunity = vi.fn();
const mockSetCommunityMembers = vi.fn();

let mockCommunity: any = {
	community_id: 'com-1',
	name: 'Test Community',
	type: 1,
	moderators: [],
	guidelines: [],
	actions: [{ action_id: 1, access_type_id: 1 }],
};
let mockCommunityMembers: any[] = [];

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		community: mockCommunity,
		communityMembers: mockCommunityMembers,
		setCommunity: mockSetCommunity,
		setCommunityMembers: mockSetCommunityMembers,
	})),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedAddModeratorsOnAdd: ((list: any[]) => void) | null = null;

vi.mock('@common/partial/Moderators/AddModeratorsOffCanvas', () => ({
	__esModule: true,
	default: ({
		isCanvasOpen,
		setIsCanvasOpen,
		onAddModerators,
	}: {
		isCanvasOpen: boolean;
		setIsCanvasOpen: (v: boolean) => void;
		communityId: string;
		defaultModerators: any[];
		isAdding: boolean;
		onAddModerators: (list: any[]) => void;
	}) => {
		capturedAddModeratorsOnAdd = onAddModerators;
		return isCanvasOpen ? (
			<div data-testid='add-moderators-canvas'>
				<button
					data-testid='add-mod-submit'
					onClick={() =>
						onAddModerators([{ member_id: 'mod-1', name: 'New Moderator' }])
					}>
					Add
				</button>
				<button data-testid='add-mod-close' onClick={() => setIsCanvasOpen(false)}>
					Close
				</button>
			</div>
		) : null;
	},
}));

let capturedSwitchOnSwitch: ((type: number) => void) | null = null;

vi.mock('@common/partial/Manage/Communities/SwitchCommunityModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		setIsOpen,
		onSwitch,
		type,
	}: {
		type: number;
		isOpen: boolean;
		setIsOpen: (v: boolean) => void;
		onSwitch: (type: number) => void;
	}) => {
		capturedSwitchOnSwitch = onSwitch;
		return isOpen ? (
			<div data-testid='switch-modal'>
				<button data-testid='switch-confirm' onClick={() => onSwitch(type)}>
					Switch
				</button>
				<button data-testid='switch-cancel' onClick={() => setIsOpen(false)}>
					Cancel
				</button>
			</div>
		) : null;
	},
}));

let capturedGuidelinesOnSave: ((data: any) => Promise<void>) | null = null;

vi.mock('@common/partial/Manage/Communities/GeneralCommunityGuidelines', () => ({
	__esModule: true,
	default: ({
		guidelinesList,
		onSave,
	}: {
		guidelinesList: any[];
		onSave: (data: any) => Promise<void>;
	}) => {
		capturedGuidelinesOnSave = onSave;
		return (
			<div data-testid='community-guidelines'>
				<span data-testid='guidelines-count'>{guidelinesList.length}</span>
				<button
					data-testid='save-guideline'
					onClick={() => onSave({ guidelines: { added: [{ id: 'g1', title: 'G1' }] } })}>
					Save Guideline
				</button>
			</div>
		);
	},
}));

vi.mock('@common/partial/Manage/Communities/GeneralModeratorsCard', () => ({
	__esModule: true,
	default: ({
		item,
		onRemove,
	}: {
		item: any;
		onRemove: (id: string) => void;
		isRemovable?: boolean;
	}) => (
		<div data-testid={`moderator-card-${item.id}`}>
			<span>{item.name}</span>
			<button data-testid={`remove-mod-${item.id}`} onClick={() => onRemove(item.id)}>
				Remove
			</button>
		</div>
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({
		children,
		tag,
		onSubmit,
	}: {
		children: React.ReactNode;
		tag?: string;
		onSubmit?: (e: any) => void;
		stretch?: boolean;
		className?: string;
	}) =>
		tag === 'form' ? (
			<form data-testid='general-form' onSubmit={onSubmit}>
				{children}
			</form>
		) : (
			<div>{children}</div>
		),
	CardBody: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardFooterRight: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardLabel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CardTitle: ({ children }: { children: React.ReactNode }) => <h4>{children}</h4>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		type,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLight?: boolean;
		className?: string;
		type?: string;
	}) => {
		const text = Array.isArray(children)
			? children
					.filter((c) => typeof c === 'string')
					.join('')
					.trim() ||
				(icon ?? 'icon-btn')
			: typeof children === 'string'
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button
				data-testid={`button-${text}`}
				disabled={isDisable}
				type={(type as any) ?? 'button'}
				onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/forms/CustomChecks', () => ({
	__esModule: true,
	default: ({
		label,
		value,
		onChange,
		checked,
		name,
		disabled,
	}: {
		label: string;
		value: any;
		onChange?: () => void;
		checked?: any;
		name?: string;
		type?: string;
		icon?: string;
		description?: string;
		disabled?: boolean;
	}) => (
		<label>
			<input
				data-testid={`radio-${label.toLowerCase().replace(/\s+/g, '-')}`}
				type='radio'
				name={name}
				value={value}
				checked={checked === value}
				onChange={onChange ?? (() => {})}
				disabled={disabled}
			/>
			{label}
		</label>
	),
	ChecksGroup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import {
	updateCommunityAPI,
	addCommunityModeratorsAPI,
	leaveCommunityAPI,
} from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockUpdateCommunityAPI = updateCommunityAPI as ReturnType<typeof vi.fn>;
const mockAddCommunityModeratorsAPI = addCommunityModeratorsAPI as ReturnType<typeof vi.fn>;
const mockLeaveCommunityAPI = leaveCommunityAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityGeneral', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedAddModeratorsOnAdd = null;
		capturedSwitchOnSwitch = null;
		capturedGuidelinesOnSave = null;
		mockCommunity = {
			community_id: 'com-1',
			name: 'Test Community',
			type: 1,
			moderators: [],
			guidelines: [],
			actions: [{ action_id: 1, access_type_id: 1 }],
		};
		mockCommunityMembers = [];
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders General form card', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('general-form')).toBeInTheDocument();
		});

		it('shows "General" title', () => {
			render(<CommunityGeneral />);
			expect(screen.getByText('General')).toBeInTheDocument();
		});

		it('renders Public radio button', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('radio-public')).toBeInTheDocument();
		});

		it('renders Private radio button', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('radio-private')).toBeInTheDocument();
		});

		it('Public is selected when community type is 1', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('radio-public')).toBeChecked();
		});

		it('renders CommunityGuidelines component', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('community-guidelines')).toBeInTheDocument();
		});
	});

	// ─── Save button ──────────────────────────────────────────────────────────
	describe('Save button', () => {
		it('Save button is disabled when form is not dirty', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});

		it('Save button is disabled without edit permission', () => {
			mockHasPermission.mockReturnValue(false);
			render(<CommunityGeneral />);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});
	});

	// ─── Community type switch ────────────────────────────────────────────────
	describe('Community type switch', () => {
		it('opens SwitchCommunityModal when Public radio is clicked', async () => {
			mockCommunity = { ...mockCommunity, type: 2 };
			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-public'));
			});

			expect(screen.getByTestId('switch-modal')).toBeInTheDocument();
		});

		it('opens SwitchCommunityModal when Private radio is clicked', async () => {
			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-private'));
			});

			expect(screen.getByTestId('switch-modal')).toBeInTheDocument();
		});

		it('closes SwitchCommunityModal when Cancel is clicked', async () => {
			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-private'));
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('switch-cancel'));
			});

			expect(screen.queryByTestId('switch-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Admins section ───────────────────────────────────────────────────────
	describe('Admins section', () => {
		it('shows Admins section when user has community_members view permission', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('button-Add Admins')).toBeInTheDocument();
		});

		it('hides Admins section without community_members view permission', () => {
			mockHasPermission.mockImplementation((resource: string) =>
				resource === 'community_members' ? false : true,
			);
			render(<CommunityGeneral />);
			expect(screen.queryByTestId('button-Add Admins')).not.toBeInTheDocument();
		});

		it('renders Add Admins button', () => {
			render(<CommunityGeneral />);
			expect(screen.getByTestId('button-Add Admins')).toBeInTheDocument();
		});

		it('renders a moderator card for each moderator', () => {
			mockCommunity = {
				...mockCommunity,
				moderators: [
					{
						member_id: 'mod-1',
						name: 'Mod One',
						nickname: 'modone',
						profile_image: '',
						bio: '',
					},
					{
						member_id: 'mod-2',
						name: 'Mod Two',
						nickname: 'modtwo',
						profile_image: '',
						bio: '',
					},
				],
			};
			render(<CommunityGeneral />);
			expect(screen.getByTestId('moderator-card-mod-1')).toBeInTheDocument();
			expect(screen.getByTestId('moderator-card-mod-2')).toBeInTheDocument();
		});

		it('opens AddModeratorsOffCanvas when Add Admins is clicked', async () => {
			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Add Admins'));
			});

			expect(screen.getByTestId('add-moderators-canvas')).toBeInTheDocument();
		});
	});

	// ─── Add moderators API ───────────────────────────────────────────────────
	describe('Add moderators', () => {
		it('calls addCommunityModeratorsAPI when moderators are submitted', async () => {
			mockAddCommunityModeratorsAPI.mockResolvedValue({
				code: 200,
				data: { moderators_added: [{ member_id: 'mod-1', name: 'New Mod' }] },
			});

			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Add Admins'));
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('add-mod-submit'));
			});

			await waitFor(() => {
				expect(mockAddCommunityModeratorsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ community_id: 'com-1' }),
				);
			});
		});

		it('updates community with new moderators after successful add', async () => {
			mockAddCommunityModeratorsAPI.mockResolvedValue({
				code: 200,
				data: { moderators_added: [{ member_id: 'mod-1', name: 'New Mod' }] },
			});

			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Add Admins'));
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('add-mod-submit'));
			});

			await waitFor(() => {
				expect(mockSetCommunity).toHaveBeenCalledWith(
					expect.objectContaining({
						moderators: expect.arrayContaining([
							expect.objectContaining({ member_id: 'mod-1' }),
						]),
					}),
				);
			});
		});
	});

	// ─── Remove moderator ─────────────────────────────────────────────────────
	describe('Remove moderator', () => {
		it('calls leaveCommunityAPI when Remove is clicked', async () => {
			mockCommunity = {
				...mockCommunity,
				moderators: [
					{
						member_id: 'mod-1',
						name: 'Mod One',
						nickname: 'modone',
						profile_image: '',
						bio: '',
					},
				],
			};
			mockLeaveCommunityAPI.mockResolvedValue({ code: 200 });

			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('remove-mod-mod-1'));
			});

			expect(mockLeaveCommunityAPI).toHaveBeenCalledWith(
				expect.objectContaining({ community_id: 'com-1', leaving_user_id: 'mod-1' }),
			);
		});

		it('removes moderator from community after successful removal', async () => {
			mockCommunity = {
				...mockCommunity,
				moderators: [
					{
						member_id: 'mod-1',
						name: 'Mod One',
						nickname: 'modone',
						profile_image: '',
						bio: '',
					},
				],
			};
			mockLeaveCommunityAPI.mockResolvedValue({ code: 200 });

			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('remove-mod-mod-1'));
			});

			await waitFor(() => {
				expect(mockSetCommunity).toHaveBeenCalledWith(
					expect.objectContaining({
						moderators: [],
					}),
				);
			});
		});
	});

	// ─── Guidelines save ──────────────────────────────────────────────────────
	describe('Guidelines save', () => {
		it('passes community guidelines to CommunityGuidelines component', () => {
			mockCommunity = {
				...mockCommunity,
				guidelines: [{ id: 'g1', title: 'Be respectful' }],
			};
			render(<CommunityGeneral />);
			expect(screen.getByTestId('guidelines-count').textContent).toBe('1');
		});

		it('calls updateCommunityAPI when guidelines are saved', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({
				code: 200,
				data: { guidelines: { added: [{ id: 'g1', title: 'G1' }] } },
			});

			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-guideline'));
			});

			await waitFor(() => {
				expect(mockUpdateCommunityAPI).toHaveBeenCalledWith(
					expect.objectContaining({ community_id: 'com-1' }),
				);
			});
		});
	});

	// ─── Form submission ──────────────────────────────────────────────────────
	describe('Form submission', () => {
		it('shows notification when no changes are detected on submit', async () => {
			render(<CommunityGeneral />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('general-form'));
			});

			expect(showNotification).toHaveBeenCalledWith('Info', 'No changes detected.');
		});
	});
});
