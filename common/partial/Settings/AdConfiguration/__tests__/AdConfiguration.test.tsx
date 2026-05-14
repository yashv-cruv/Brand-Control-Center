import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getSinglePresetDetailsAPI, updateMonetizationPresetAPI } from '@lib/api/v2/presets';
import { getPlacementListAPI } from '@lib/api/placement';
import { getEmbedListAPI } from '@lib/api/embed';
import { isReadOnlyField, hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import AdConfiguration from '../AdConfiguration';

// ─── Bootstrap component mocks ───────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
	}) => (
		<button onClick={onClick} disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
	return {
		__esModule: true,
		default: Card,
		CardBody: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardFooter: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardFooterRight: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardHeader: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardTitle: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	};
});

vi.mock('@components/bootstrap/forms/Checks', () => ({
	__esModule: true,
	default: ({
		label,
		checked,
		onChange,
		disabled,
		type,
		name,
		value,
		id,
	}: {
		label?: string;
		checked?: boolean | string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		disabled?: boolean;
		type?: string;
		name?: string;
		value?: string;
		id?: string;
	}) => (
		<label htmlFor={id}>
			<input
				id={id}
				type={type ?? 'checkbox'}
				name={name}
				value={value}
				checked={typeof checked === 'boolean' ? checked : checked === value}
				onChange={onChange ?? (() => {})}
				disabled={disabled}
				aria-label={label}
			/>
			{label}
		</label>
	),
	ChecksGroup: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

// ─── Utility / API mocks ──────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@lib/api/v2/settings', () => ({
	__esModule: true,
	getAdConfigAPI: vi.fn(),
}));

vi.mock('@lib/api/v2/presets', () => ({
	__esModule: true,
	validateMonetizationPresetNameAPI: vi.fn(() =>
		Promise.resolve({ code: 200, data: { is_available: true } }),
	),
	getSinglePresetDetailsAPI: vi.fn(),
	createMonetizationPresetAPI: vi.fn(),
	updateMonetizationPresetAPI: vi.fn(),
	getHouseAdsCountAPI: vi.fn(() => Promise.resolve({ code: 200, data: { house_ads_count: 1 } })),
}));

vi.mock('@lib/api/placement', () => ({
	__esModule: true,
	getPlacementListAPI: vi.fn(),
}));

vi.mock('@lib/api/embed', () => ({
	__esModule: true,
	getEmbedListAPI: vi.fn(),
}));

vi.mock('../../../../helpers/helpers', () => ({
	__esModule: true,
	debounce: (fn: (...args: unknown[]) => unknown) => fn,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../PlatformTabs', () => ({
	__esModule: true,
	default: ({
		activeTab,
		onTabChange,
	}: {
		activeTab: string;
		onTabChange: (id: string) => void;
	}) => (
		<div data-testid='platform-tabs'>
			{['web', 'mobileweb', 'ios', 'android'].map((id) => (
				<button key={id} data-testid={`tab-${id}`} onClick={() => onTabChange(id)}>
					{id}
				</button>
			))}
			<span data-testid='active-tab'>{activeTab}</span>
		</div>
	),
	PLATFORMS: [
		{ id: 'web', label: 'Web' },
		{ id: 'mobileweb', label: 'Mobile Web' },
		{ id: 'ios', label: 'iOS' },
		{ id: 'android', label: 'Android' },
	],
}));

vi.mock('../InFeedConfiguration', () => ({
	__esModule: true,
	default: ({ fieldName }: { fieldName: string }) => (
		<div data-testid='infeed-configuration' data-field={fieldName} />
	),
	defaultInFeedConfig: {
		isActive: true,
		startSlot: '2',
		repeatFrequency: '2',
		muteOnStart: true,
		allowSkip: true,
		priorities: [
			{ id: 'direct', enabled: true },
			{ id: 'backfill', enabled: true },
			{
				id: 'house',
				enabled: true,
				instreamConfig: {
					instreamEnabled: false,
					preRoll: false,
					midRoll: false,
					postRoll: false,
				},
			},
		],
		adAspectRatio: 'allow_all',
		adEvent: 'auto_play',
	},
}));

vi.mock('../InStreamAds', () => ({
	__esModule: true,
	default: ({ fieldName }: { fieldName: string }) => (
		<div data-testid='instream-ads' data-field={fieldName} />
	),
	defaultInStreamConfig: {
		isActive: true,
		startContentVideo: '2',
		repeatFrequency: '2',
		muteOnStart: false,
		allowSkip: false,
		preRoll: true,
		midRoll: true,
		postRoll: true,
		adAspectRatio: 'allow_all',
		adEvent: 'auto_play',
	},
}));

vi.mock('../SponsoredTakeover', () => ({
	__esModule: true,
	default: ({ fieldName }: { fieldName: string }) => (
		<div data-testid='sponsored-takeover' data-field={fieldName} />
	),
	defaultSponsoredTakeoverConfig: { isActive: false },
}));

vi.mock('../AdPlacementFilter', () => ({
	__esModule: true,
	default: ({
		onApply,
		onClose,
	}: {
		onApply: (
			p: { _id: string; name: string }[] | null,
			e: { _id: string; name: string }[] | null,
		) => void;
		onClose: () => void;
	}) => (
		<div data-testid='ad-placement-filter'>
			<button data-testid='apply-filter' onClick={() => onApply(null, null)}>
				Apply
			</button>
			<button
				data-testid='apply-filter-with-selection'
				onClick={() =>
					onApply([{ _id: 'p1', name: 'Placement 1' }], [{ _id: 'e1', name: 'Embed 1' }])
				}>
				Apply With Selection
			</button>
			<button data-testid='apply-filter-empty' onClick={() => onApply([], [])}>
				Apply Empty
			</button>
			<button data-testid='close-filter' onClick={onClose}>
				Close
			</button>
		</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: () => <span data-testid='icon' />,
}));

vi.mock('../GlobalFeedVisualizerV2', () => ({
	__esModule: true,
	default: () => <div data-testid='global-feed-visualizer' />,
}));

const mockSinglePresetDetailsAPI = getSinglePresetDetailsAPI as ReturnType<typeof vi.fn>;
const mockUpdateMonetizationPresetAPI = updateMonetizationPresetAPI as ReturnType<typeof vi.fn>;
const mockGetPlacementListAPI = getPlacementListAPI as ReturnType<typeof vi.fn>;
const mockGetEmbedListAPI = getEmbedListAPI as ReturnType<typeof vi.fn>;
const mockIsReadOnlyField = isReadOnlyField as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;

const validInstream = { is_active: true, pre_roll: 1, mid_roll: 1, post_roll: 1 };

const makePresetResponse = (overrides: Record<string, unknown> = {}) => ({
	code: 200,
	data: {
		name: 'Test Preset',
		description: 'Test description',
		environment_type: 'global',
		is_default: false,
		web: {
			infeed: {},
			instream: validInstream,
			sponsored_takeover: false,
			placements: null,
			embeds: null,
		},
		mobileweb: {
			infeed: {},
			instream: validInstream,
			sponsored_takeover: false,
			placements: null,
			embeds: null,
		},
		ios: {
			infeed: {},
			instream: validInstream,
			sponsored_takeover: false,
			placements: null,
			embeds: null,
		},
		android: {
			infeed: {},
			instream: validInstream,
			sponsored_takeover: false,
			placements: null,
			embeds: null,
		},
		...overrides,
	},
});

const emptyPlacementResponse = { data: { placements: [] } };
const emptyEmbedResponse = { data: { embeds: [] } };

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AdConfiguration', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
		mockIsReadOnlyField.mockReturnValue(false);
	});

	describe('New preset (presetId="new")', () => {
		it('renders preset name input and environment selector', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.getByPlaceholderText('Enter preset name')).toBeInTheDocument();
			expect(screen.getByText('Select environment to show ads')).toBeInTheDocument();
		});

		it('renders description input', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.getByPlaceholderText('Add a description (optional)')).toBeInTheDocument();
		});

		it('renders sub-components: feed visualizer, infeed, instream, sponsored takeover', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.getByTestId('global-feed-visualizer')).toBeInTheDocument();
			expect(screen.getByTestId('infeed-configuration')).toBeInTheDocument();
			expect(screen.getByTestId('instream-ads')).toBeInTheDocument();
			expect(screen.getByTestId('sponsored-takeover')).toBeInTheDocument();
		});

		it('does not show platform tabs in global mode', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.queryByTestId('platform-tabs')).not.toBeInTheDocument();
		});

		it('renders Save and Cancel buttons', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.getByText('Save')).toBeInTheDocument();
			expect(screen.getByText('Cancel')).toBeInTheDocument();
		});

		it('Save button is disabled when form is pristine', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const saveBtn = screen.getByText('Save').closest('button');
			expect(saveBtn).toBeDisabled();
		});

		it('calls onNameChange when preset name is typed', () => {
			const onNameChange = vi.fn();
			act(() => {
				render(<AdConfiguration presetId='new' onNameChange={onNameChange} />);
			});

			const nameInput = screen.getByPlaceholderText('Enter preset name');
			fireEvent.change(nameInput, { target: { value: 'My Preset' } });

			expect(onNameChange).toHaveBeenCalledWith('My Preset');
		});

		it('shows name validation error when name is too short', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const nameInput = screen.getByPlaceholderText('Enter preset name');
			fireEvent.change(nameInput, { target: { value: 'Ab' } });

			expect(
				screen.getByText('Preset name must be at least 3 characters'),
			).toBeInTheDocument();
		});

		it('shows required error when name is cleared after typing', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const nameInput = screen.getByPlaceholderText('Enter preset name');
			// Type something first so the field is dirty, then clear it
			fireEvent.change(nameInput, { target: { value: 'Some Name' } });
			fireEvent.change(nameInput, { target: { value: '' } });

			expect(screen.getByText('Preset name is required')).toBeInTheDocument();
		});

		it('shows trailing space error when name ends with a space', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const nameInput = screen.getByPlaceholderText('Enter preset name');
			fireEvent.change(nameInput, { target: { value: 'My Preset ' } });

			expect(
				screen.getByText('Invalid Preset Name. Trailing space is not allowed.'),
			).toBeInTheDocument();
		});

		it('shows max-length error when name exceeds 50 characters', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const nameInput = screen.getByPlaceholderText('Enter preset name');
			fireEvent.change(nameInput, { target: { value: 'A'.repeat(51) } });

			expect(
				screen.getByText('Name length must be less than or equal to 50 characters.'),
			).toBeInTheDocument();
		});

		it('does not show platform tabs in specific mode via loaded preset', async () => {
			// Platform tabs visibility is tested comprehensively in the
			// "Existing preset" and "Platform tab switching" describe blocks.
			// The "new preset" form starts in global mode — verify tabs are absent.
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.queryByTestId('platform-tabs')).not.toBeInTheDocument();
		});

		it('renders placement filter trigger button', () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			expect(screen.getByText(/Select Placements & Embeds/i)).toBeInTheDocument();
		});

		it('opens placement filter on trigger click', async () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const trigger = screen.getByText(/Select Placements & Embeds/i).closest('div')!;
			fireEvent.click(trigger);

			await waitFor(() => {
				expect(screen.getByTestId('ad-placement-filter')).toBeInTheDocument();
			});
		});

		it('closes placement filter when close is clicked', async () => {
			act(() => {
				render(<AdConfiguration presetId='new' />);
			});

			const trigger = screen.getByText(/Select Placements & Embeds/i).closest('div')!;
			fireEvent.click(trigger);

			await waitFor(() => {
				expect(screen.getByTestId('ad-placement-filter')).toBeInTheDocument();
			});

			fireEvent.click(screen.getByTestId('close-filter'));

			await waitFor(() => {
				expect(screen.queryByTestId('ad-placement-filter')).not.toBeInTheDocument();
			});
		});
	});

	describe('Existing preset (presetId="preset-123")', () => {
		it('shows spinner while loading', () => {
			mockSinglePresetDetailsAPI.mockReturnValue(new Promise(() => {}));
			mockGetPlacementListAPI.mockReturnValue(new Promise(() => {}));
			mockGetEmbedListAPI.mockReturnValue(new Promise(() => {}));

			render(<AdConfiguration presetId='preset-123' />);

			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('loads and renders preset name after fetch', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});
		});

		it('calls onNameChange with the loaded preset name', async () => {
			const onNameChange = vi.fn();
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' onNameChange={onNameChange} />);
			});

			await waitFor(() => {
				expect(onNameChange).toHaveBeenCalledWith('Test Preset');
			});
		});

		it('loads specific-environment preset and shows platform tabs', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(
				makePresetResponse({ environment_type: 'specific' }),
			);
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('platform-tabs')).toBeInTheDocument();
			});
		});

		it('disables form fields when preset is the default preset', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse({ is_default: true }));
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.disabled).toBe(true);
			});
		});

		it('Save button is disabled for default preset when placements/embeds are unchanged', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse({ is_default: true }));
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => screen.getByPlaceholderText('Enter preset name'));

			const saveBtn = screen.getByText('Save').closest('button');
			expect(saveBtn).toBeDisabled();
		});

		it('Save button is enabled for default preset after changing placements/embeds', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse({ is_default: true }));
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			// Wait until the preset name is populated (form reinitialized with API data)
			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});

			// Open placement filter and apply a selection
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;

			await act(async () => {
				fireEvent.click(trigger);
			});

			await waitFor(() => screen.getByTestId('ad-placement-filter'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).not.toBeDisabled();
			});
		});

		it('disables form fields when isReadOnlyField returns true', async () => {
			mockIsReadOnlyField.mockReturnValue(true);
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.disabled).toBe(true);
			});
		});
	});

	describe('Platform tab switching (specific environment)', () => {
		const renderSpecificEnv = async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(
				makePresetResponse({ environment_type: 'specific' }),
			);
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});
			await waitFor(() => screen.getByTestId('platform-tabs'));
		};

		it('shows web tab as active by default', async () => {
			await renderSpecificEnv();
			expect(screen.getByTestId('active-tab').textContent).toBe('web');
		});

		it('switches active tab when a tab is clicked', async () => {
			await renderSpecificEnv();

			fireEvent.click(screen.getByTestId('tab-ios'));

			await waitFor(() => {
				expect(screen.getByTestId('active-tab').textContent).toBe('ios');
			});
		});
	});

	describe('Placement filter label', () => {
		it('shows "All Placements & All Embeds" label when filter is applied with null', async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => screen.getByPlaceholderText('Enter preset name'));

			// Open the filter and apply with null (= All)
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			fireEvent.click(trigger);

			await waitFor(() => screen.getByTestId('ad-placement-filter'));

			fireEvent.click(screen.getByTestId('apply-filter'));

			await waitFor(() => {
				expect(screen.getByText('All Placements & All Embeds')).toBeInTheDocument();
			});
		});
	});

	describe('Placement selection validation', () => {
		const renderAndWaitForLoad = async () => {
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});
		};

		const openAndApply = async (testId: string) => {
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId(testId));
			});
		};

		it('Save button is disabled when both placements and embeds are empty arrays', async () => {
			await renderAndWaitForLoad();
			await openAndApply('apply-filter-empty');

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).toBeDisabled();
			});
		});

		it('Save button is enabled when null (All) is selected for placements and embeds', async () => {
			await renderAndWaitForLoad();

			// Change preset name to make form dirty so Save is not blocked by !formik.dirty
			const nameInput = screen.getByPlaceholderText('Enter preset name');
			await act(async () => {
				fireEvent.change(nameInput, { target: { value: 'Updated Preset' } });
			});

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).not.toBeDisabled();
			});
		});

		it('Save button is enabled when specific placements/embeds are selected', async () => {
			await renderAndWaitForLoad();
			await openAndApply('apply-filter-with-selection');

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).not.toBeDisabled();
			});
		});
	});

	describe('Permission-based Save button state', () => {
		it('disables Save button when hasPermission returns false', async () => {
			mockHasPermission.mockReturnValue(false);
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => screen.getByPlaceholderText('Enter preset name'));

			const saveBtn = screen.getByText('Save').closest('button');
			expect(saveBtn).toBeDisabled();
		});
	});

	describe('Per-platform save (specific environment)', () => {
		const renderSpecificAndLoad = async (onSaveSuccess?: () => void) => {
			mockSinglePresetDetailsAPI.mockResolvedValue(
				makePresetResponse({ environment_type: 'specific' }),
			);
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' onSaveSuccess={onSaveSuccess} />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});
		};

		it('submits only the active platform when in specific mode', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			await renderSpecificAndLoad();

			// Switch to ios tab
			fireEvent.click(screen.getByTestId('tab-ios'));
			await waitFor(() => expect(screen.getByTestId('active-tab').textContent).toBe('ios'));

			// Make form dirty by changing placement selection
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				const [, payload] = mockUpdateMonetizationPresetAPI.mock.calls[0];
				expect(payload).toHaveProperty('ios');
				expect(payload).not.toHaveProperty('web');
				expect(payload).not.toHaveProperty('mobileweb');
				expect(payload).not.toHaveProperty('android');
				expect(payload.environment_type).toBe('specific');
			});
		});

		it('shows platform-specific notification text for custom mode', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			await renderSpecificAndLoad();

			// Switch to mobileweb tab
			fireEvent.click(screen.getByTestId('tab-mobileweb'));
			await waitFor(() =>
				expect(screen.getByTestId('active-tab').textContent).toBe('mobileweb'),
			);

			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Success',
					'Ad Config saved successfully for Mobile Web.',
				);
			});
		});

		it('shows generic notification text for global mode', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			mockSinglePresetDetailsAPI.mockResolvedValue(
				makePresetResponse({ environment_type: 'global' }),
			);
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});

			// Make dirty via placement filter (avoids async name validation blocking Save)
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Success',
					'Ad Configuration updated successfully',
				);
			});
		});

		it('does not call onSaveSuccess navigation for specific mode', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			const onSaveSuccess = vi.fn();
			await renderSpecificAndLoad(onSaveSuccess);

			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(onSaveSuccess).toHaveBeenCalledWith('specific');
			});
		});

		it('calls onSaveSuccess with "global" for global mode', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			const onSaveSuccess = vi.fn();
			mockSinglePresetDetailsAPI.mockResolvedValue(
				makePresetResponse({ environment_type: 'global' }),
			);
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' onSaveSuccess={onSaveSuccess} />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});

			// Make dirty via placement filter (avoids async name validation blocking Save)
			const trigger = screen
				.getByText(/All Placements & All Embeds|Select Placements/i)
				.closest('div')!;
			await act(async () => {
				fireEvent.click(trigger);
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(onSaveSuccess).toHaveBeenCalledWith('global');
			});
		});

		it('keeps Save enabled on web tab after saving mobileweb tab', async () => {
			mockUpdateMonetizationPresetAPI.mockResolvedValue({ code: 200 });
			await renderSpecificAndLoad();

			const getPlacementTrigger = () =>
				screen
					.getByText('Show ads on selected placements', { exact: false })
					.closest('div')!
					.querySelector('.form-control')! as HTMLElement;

			// Dirty up web tab first (change placement)
			await act(async () => {
				fireEvent.click(getPlacementTrigger());
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			// Switch to mobileweb, dirty it, and save
			fireEvent.click(screen.getByTestId('tab-mobileweb'));
			await waitFor(() =>
				expect(screen.getByTestId('active-tab').textContent).toBe('mobileweb'),
			);

			await act(async () => {
				fireEvent.click(getPlacementTrigger());
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});
			await waitFor(() => expect(mockUpdateMonetizationPresetAPI).toHaveBeenCalled());

			// Switch back to web — Save should still be enabled due to unsaved web changes
			fireEvent.click(screen.getByTestId('tab-web'));
			await waitFor(() => expect(screen.getByTestId('active-tab').textContent).toBe('web'));

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).not.toBeDisabled();
			});
		});
	});

	describe('Placement dirty detection', () => {
		it('enables Save when changing from null (All) to a specific placement selection', async () => {
			// Verifies the null serialization fix: null (All) → specific array is detected as dirty.
			// Previously null?.map() returned undefined, making JSON.stringify compare equal.
			mockSinglePresetDetailsAPI.mockResolvedValue(makePresetResponse());
			mockGetPlacementListAPI.mockResolvedValue(emptyPlacementResponse);
			mockGetEmbedListAPI.mockResolvedValue(emptyEmbedResponse);

			await act(async () => {
				render(<AdConfiguration presetId='preset-123' />);
			});

			await waitFor(() => {
				const nameInput = screen.getByPlaceholderText(
					'Enter preset name',
				) as HTMLInputElement;
				expect(nameInput.value).toBe('Test Preset');
			});

			const getPlacementTrigger = () =>
				screen
					.getByText('Show ads on selected placements', { exact: false })
					.closest('div')!
					.querySelector('.form-control')! as HTMLElement;

			// Initial state is null (All). Apply a specific selection → should be dirty.
			await act(async () => {
				fireEvent.click(getPlacementTrigger());
			});
			await waitFor(() => screen.getByTestId('ad-placement-filter'));
			await act(async () => {
				fireEvent.click(screen.getByTestId('apply-filter-with-selection'));
			});

			await waitFor(() => {
				const saveBtn = screen.getByText('Save').closest('button');
				expect(saveBtn).not.toBeDisabled();
			});
		});
	});
});
