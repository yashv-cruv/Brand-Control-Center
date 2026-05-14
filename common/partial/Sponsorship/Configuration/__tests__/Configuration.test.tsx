import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { Configuration } from '../Configuration';
import { INITIAL_VALUES } from '../../Forms/functions';
import type { TFormValues } from '../../Forms/types';

// ─── Bootstrap component mocks ───────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		isLink,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		isLink?: boolean;
	}) => (
		<button onClick={onClick} disabled={isDisable} data-is-link={isLink}>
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

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

// ─── Utility / API mocks ──────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@lib/api/v2/sponsorship', () => ({
	__esModule: true,
	createSponsorshipAPI: vi.fn(),
	updateSponsorshipAPI: vi.fn(),
}));

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: vi.fn(() => ({
		replace: vi.fn(() => Promise.resolve()),
		push: vi.fn(() => Promise.resolve()),
	})),
}));

vi.mock('@components/GenericModal', () => ({
	__esModule: true,
	default: ({
		isOpen,
		onClose,
		onProceed,
		onApiCall,
		isLoading,
	}: {
		isOpen?: boolean;
		onClose?: () => void;
		onProceed?: () => void;
		onApiCall?: () => void;
		isLoading?: boolean;
	}) =>
		isOpen ? (
			<div data-testid='generic-modal' data-loading={isLoading}>
				<button data-testid='modal-close' onClick={onClose}>
					Close
				</button>
				<button data-testid='modal-proceed' onClick={onProceed}>
					Proceed
				</button>
				<button data-testid='modal-api-call' onClick={onApiCall}>
					API Call
				</button>
			</div>
		) : null,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../ConfigurationFormSubheader', () => ({
	__esModule: true,
	ConfigurationFormSubheader: ({
		type,
		setType,
		canCreateOrEdit,
	}: {
		type: string;
		setType: (t: string) => void;
		canCreateOrEdit: boolean;
	}) => (
		<div data-testid='configuration-form-subheader'>
			<span data-testid='sponsorship-type'>{type}</span>
			<button
				data-testid='change-type-takeover'
				onClick={() => setType('sponsored_takeover')}
				disabled={!canCreateOrEdit}>
				Set Takeover
			</button>
			<button
				data-testid='change-type-post'
				onClick={() => setType('sponsored_post')}
				disabled={!canCreateOrEdit}>
				Set Post
			</button>
		</div>
	),
}));

vi.mock('../../SponsoredPostSelector', () => ({
	__esModule: true,
	SponsoredPostSelector: ({
		selectedPostIds,
		setSelectedPostIds,
		canCreateOrEdit,
	}: {
		sponsorshipId: string;
		selectedPostIds: string[];
		setSelectedPostIds: (ids: string[]) => void;
		firstVideoId?: string;
		canCreateOrEdit: boolean;
	}) => (
		<div data-testid='sponsored-post-selector'>
			<span data-testid='selected-count'>{selectedPostIds.length}</span>
			<button
				data-testid='add-post'
				disabled={!canCreateOrEdit}
				onClick={() => setSelectedPostIds([...selectedPostIds, 'video-1'])}>
				Add Post
			</button>
			<button
				data-testid='remove-posts'
				disabled={!canCreateOrEdit}
				onClick={() => setSelectedPostIds([])}>
				Remove All
			</button>
		</div>
	),
}));

// SponsorshipForm mock exposes:
// - trigger-submit: calls formik.handleSubmit() directly (bypasses button disabled state)
// - make-dirty: sets a field value to make formik.dirty = true
vi.mock('../../Forms', () => ({
	__esModule: true,
	createSponsorshipValidationSchema: vi.fn(() => ({
		validate: vi.fn().mockResolvedValue({}),
		validateAt: vi.fn().mockResolvedValue({}),
		isValidSync: vi.fn(() => true),
		isValid: vi.fn().mockResolvedValue(true),
	})),
	prepareUpdatePayload: vi.fn(() => ({})),
	SponsorshipForm: ({
		children,
		formik,
		saveAsDraftToForm,
	}: {
		children?: React.ReactNode;
		formik: any;
		saveAsDraftToForm?: () => void;
	}) => (
		<div data-testid='sponsorship-form'>
			<button data-testid='save-as-draft-form' onClick={saveAsDraftToForm}>
				Save as Draft (Form)
			</button>
			<button data-testid='trigger-submit' onClick={() => formik.handleSubmit()}>
				Trigger Submit
			</button>
			<button
				data-testid='make-dirty'
				onClick={() => formik.setFieldValue('title', `${formik.values.title}_dirty`)}>
				Make Dirty
			</button>
			{children}
		</div>
	),
}));

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		saveSponsorshipDraft: { title: 'Save Draft', description: 'Save as draft?' },
		saveSponsorshipChanges: { title: 'Save Changes', description: 'Save changes?' },
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { createSponsorshipAPI, updateSponsorshipAPI } from '@lib/api/v2/sponsorship';
import { useBrandRouter } from '@hooks/useBrandRouter';
import showNotification from '@components/extras/showNotification';
import { prepareUpdatePayload } from '../../Forms';

const mockCreateSponsorshipAPI = createSponsorshipAPI as ReturnType<typeof vi.fn>;
const mockUpdateSponsorshipAPI = updateSponsorshipAPI as ReturnType<typeof vi.fn>;
const mockUseBrandRouter = useBrandRouter as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;
const mockPrepareUpdatePayload = prepareUpdatePayload as ReturnType<typeof vi.fn>;

const makeInitialFormValue = (overrides: Partial<TFormValues> = {}): TFormValues => ({
	...INITIAL_VALUES,
	title: 'Test Sponsorship',
	brand: { brand_id: 1, nickname: 'TestBrand', name: 'Test Brand', logo: '' },
	video_cpm: '50',
	budget: '500',
	start_date: new Date(Date.now() + 86400000 * 2).toISOString(),
	end_date: new Date(Date.now() + 86400000 * 5).toISOString(),
	selectedPostIds: ['video-1'],
	...overrides,
});

const mockRouter = {
	replace: vi.fn(() => Promise.resolve()),
	push: vi.fn(() => Promise.resolve()),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Configuration', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseBrandRouter.mockReturnValue(mockRouter);
		mockRouter.replace.mockResolvedValue(undefined);
		mockRouter.push.mockResolvedValue(undefined);
		mockPrepareUpdatePayload.mockReturnValue({});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Initial rendering', () => {
		it('renders ConfigurationFormSubheader, SponsoredPostSelector, and SponsorshipForm', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			expect(screen.getByTestId('configuration-form-subheader')).toBeInTheDocument();
			expect(screen.getByTestId('sponsored-post-selector')).toBeInTheDocument();
			expect(screen.getByTestId('sponsorship-form')).toBeInTheDocument();
		});

		it('renders Next and Cancel buttons', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			expect(screen.getByText('Next')).toBeInTheDocument();
			expect(screen.getByText('Cancel')).toBeInTheDocument();
		});

		it('renders default sponsorship type as sponsored_post', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			expect(screen.getByTestId('sponsorship-type').textContent).toBe('sponsored_post');
		});

		it('renders with initial post IDs from initialFormValue', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1', 'v2'] })}
						canCreate
					/>,
				);
			});

			expect(screen.getByTestId('selected-count').textContent).toBe('2');
		});
	});

	// ─── New sponsorship ───────────────────────────────────────────────────────
	describe('New sponsorship (sponsorshipId="new")', () => {
		it('Next button is disabled when no post is selected', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: [] })}
						canCreate
					/>,
				);
			});

			expect(screen.getByText('Next').closest('button')).toBeDisabled();
		});

		it('Next button is disabled when form is not dirty, even with posts selected', () => {
			// For new sponsorships: isDisable = isSubmitting || !formik.dirty || selectedPostIds.length === 0
			// A pristine form is disabled regardless of post count
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			expect(screen.getByText('Next').closest('button')).toBeDisabled();
		});

		it('Cancel button is disabled when form is pristine', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
		});

		it('calls createSponsorshipAPI when trigger-submit fires with canCreate=true', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'new-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(mockCreateSponsorshipAPI).toHaveBeenCalled();
			});
		});

		it('shows success notification after successful create', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'new-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith('Success!', 'Draft saved');
			});
		});

		it('shows error notification when create API returns non-200 code', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save the draft. Try again',
				);
			});
		});

		it('shows error notification when create API throws', async () => {
			mockCreateSponsorshipAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save the draft. Try again',
				);
			});
		});

		it('does not call createSponsorshipAPI when canCreate is false', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate={false}
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			expect(mockCreateSponsorshipAPI).not.toHaveBeenCalled();
		});

		it('navigates to content-priority path after successful create', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'new-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(mockRouter.replace).toHaveBeenCalledWith(
					expect.stringContaining('content-priority'),
				);
			});
		});
	});

	// ─── Existing sponsorship ──────────────────────────────────────────────────
	describe('Existing sponsorship (sponsorshipId="existing-id")', () => {
		it('Next button is disabled when no post is selected', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: [] })}
						canEdit
					/>,
				);
			});

			expect(screen.getByText('Update & Next').closest('button')).toBeDisabled();
		});

		it('Next button is enabled with existing posts even if form is not dirty', () => {
			// For existing sponsorships: isDisable = isSubmitting || selectedPostIds.length === 0
			// dirty is NOT required — only posts matter
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});

		it('calls updateSponsorshipAPI when form changes are detected', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Updated Title' });
			mockUpdateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'existing-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(mockUpdateSponsorshipAPI).toHaveBeenCalled();
			});
		});

		it('navigates directly without API call when no form changes are detected', async () => {
			mockPrepareUpdatePayload.mockReturnValue({});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			expect(mockUpdateSponsorshipAPI).not.toHaveBeenCalled();
			expect(mockRouter.replace).toHaveBeenCalledWith(
				expect.stringContaining('content-priority'),
			);
		});

		it('shows success notification after successful update', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Updated' });
			mockUpdateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'existing-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith('Success!', 'Changes saved');
			});
		});

		it('shows error notification when update API returns non-200 code', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Updated' });
			mockUpdateSponsorshipAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save changes. Try again',
				);
			});
		});

		it('shows error notification when update API throws', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Updated' });
			mockUpdateSponsorshipAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save changes. Try again',
				);
			});
		});

		it('does not call updateSponsorshipAPI when canEdit is false', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Updated' });

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit={false}
					/>,
				);
			});

			await act(async () => {
				// Update & Next button still calls router.push when !canCreateOrEdit
				fireEvent.click(screen.getByText('Update & Next'));
			});

			expect(mockUpdateSponsorshipAPI).not.toHaveBeenCalled();
		});

		it('navigates to content-priority via router.push when canEdit is false', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit={false}
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			expect(mockRouter.push).toHaveBeenCalledWith(
				expect.stringContaining('content-priority'),
			);
		});
	});

	// ─── Save as draft modal ───────────────────────────────────────────────────
	describe('Save as draft modal', () => {
		it('opens modal when Cancel is clicked after form is dirty', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			// Make form dirty so the Cancel button becomes enabled
			await act(async () => {
				fireEvent.click(screen.getByTestId('make-dirty'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
			});
		});

		it('closes modal when Close button is clicked', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('make-dirty'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-close'));
			});

			await waitFor(() => {
				expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
			});
		});

		it('modal onApiCall navigates to sponsorship list path', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('make-dirty'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-api-call'));
			});

			expect(mockRouter.replace).toHaveBeenCalled();
		});

		it('modal onProceed triggers handleSaveAsDraft', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'new-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('make-dirty'));
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-proceed'));
			});

			await waitFor(() => {
				expect(mockCreateSponsorshipAPI).toHaveBeenCalled();
			});
		});
	});

	// ─── Sponsored takeover + allow_content_after_takeover validation ─────────
	describe('Sponsored takeover — Next button 5-video validation', () => {
		const renderTakeover = (opts: {
			sponsorshipId?: string;
			selectedPostIds?: string[];
			allow_content_after_takeover?: boolean;
			canCreate?: boolean;
			canEdit?: boolean;
		}) => {
			const {
				sponsorshipId = 'new',
				selectedPostIds = [],
				allow_content_after_takeover = false,
				canCreate,
				canEdit,
			} = opts;

			act(() => {
				render(
					<Configuration
						sponsorshipId={sponsorshipId}
						initialFormValue={makeInitialFormValue({
							selectedPostIds,
							allow_content_after_takeover,
						})}
						canCreate={canCreate}
						canEdit={canEdit}
					/>,
				);
			});

			// Switch type to sponsored_takeover
			act(() => {
				fireEvent.click(screen.getByTestId('change-type-takeover'));
			});
		};

		it('Next button is disabled when type is sponsored_takeover, allow_content_after_takeover is false, and fewer than 5 posts selected', () => {
			renderTakeover({ selectedPostIds: ['v1', 'v2', 'v3', 'v4'], canCreate: true });
			expect(screen.getByText('Next').closest('button')).toBeDisabled();
		});

		it('Next button is disabled when type is sponsored_takeover, allow_content_after_takeover is false, and 0 posts selected', () => {
			renderTakeover({ selectedPostIds: [], canCreate: true });
			expect(screen.getByText('Next').closest('button')).toBeDisabled();
		});

		it('Next button is not disabled by the 5-video rule when 5 posts are selected and allow_content_after_takeover is false (existing sponsorship)', () => {
			renderTakeover({
				sponsorshipId: 'existing-id',
				selectedPostIds: ['v1', 'v2', 'v3', 'v4', 'v5'],
				canEdit: true,
			});
			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});

		it('Next button is not disabled by the 5-video rule when allow_content_after_takeover is true, even with fewer than 5 posts (existing sponsorship)', () => {
			renderTakeover({
				sponsorshipId: 'existing-id',
				selectedPostIds: ['v1'],
				allow_content_after_takeover: true,
				canEdit: true,
			});
			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});

		it('Next button is not disabled by the 5-video rule when type is sponsored_post with fewer than 5 posts (existing sponsorship)', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({
							selectedPostIds: ['v1', 'v2'],
							allow_content_after_takeover: false,
						})}
						canEdit
					/>,
				);
			});
			// leave type as sponsored_post (default)
			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});
	});

	// ─── Sponsorship type change ───────────────────────────────────────────────
	describe('Sponsorship type change', () => {
		it('updates sponsorship type when subheader setType is called', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue()}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('change-type-takeover'));
			});

			expect(screen.getByTestId('sponsorship-type').textContent).toBe('sponsored_takeover');
		});

		it('restores sponsorship type back to sponsored_post', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ type: 'sponsored_takeover' })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('change-type-post'));
			});

			expect(screen.getByTestId('sponsorship-type').textContent).toBe('sponsored_post');
		});

		it('subheader type button is disabled when canCreateOrEdit is false', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue()}
						canEdit={false}
					/>,
				);
			});

			expect(screen.getByTestId('change-type-takeover')).toBeDisabled();
		});
	});

	// ─── Post selection ────────────────────────────────────────────────────────
	describe('Post selection', () => {
		it('updates selected post count when a post is added', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: [] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('add-post'));
			});

			expect(screen.getByTestId('selected-count').textContent).toBe('1');
		});

		it('updates selected post count when all posts are removed', async () => {
			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1', 'v2'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('remove-posts'));
			});

			expect(screen.getByTestId('selected-count').textContent).toBe('0');
		});

		it('disables Add Post in SponsoredPostSelector when canCreateOrEdit is false', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit={false}
					/>,
				);
			});

			expect(screen.getByTestId('add-post')).toBeDisabled();
		});
	});

	// ─── Live sponsorship ──────────────────────────────────────────────────────
	describe('Live sponsorship', () => {
		it('renders correctly for a live sponsorship', () => {
			act(() => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({
							status: 'live',
							start_date: new Date(Date.now() - 86400000).toISOString(),
						})}
						canEdit
					/>,
				);
			});

			expect(screen.getByTestId('configuration-form-subheader')).toBeInTheDocument();
		});

		it('handleSaveAsDraft calls updateOrNavigate (router.replace) for live sponsorships', async () => {
			mockPrepareUpdatePayload.mockReturnValue({});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({
							status: 'live',
							selectedPostIds: ['v1'],
						})}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-as-draft-form'));
			});

			await waitFor(() => {
				expect(mockRouter.replace).toHaveBeenCalled();
			});
		});
	});

	// ─── Draft save flow ───────────────────────────────────────────────────────
	describe('Save as draft flow', () => {
		it('calls createSponsorshipAPI with status="draft" for new sponsorship', async () => {
			mockCreateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'new-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-as-draft-form'));
			});

			await waitFor(() => {
				expect(mockCreateSponsorshipAPI).toHaveBeenCalledWith(
					expect.objectContaining({ status: 'draft' }),
				);
			});
		});

		it('calls updateSponsorshipAPI with correct id for existing non-live sponsorship', async () => {
			mockUpdateSponsorshipAPI.mockResolvedValue({
				code: 200,
				data: { _id: 'existing-id' },
			});

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({
							status: 'draft',
							selectedPostIds: ['v1'],
						})}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-as-draft-form'));
			});

			await waitFor(() => {
				expect(mockUpdateSponsorshipAPI).toHaveBeenCalledWith(
					expect.objectContaining({ id: 'existing-id' }),
				);
			});
		});

		it('shows error notification when draft create API throws', async () => {
			mockCreateSponsorshipAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-as-draft-form'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save the draft. Try again',
				);
			});
		});

		it('shows error notification when draft update API throws', async () => {
			mockUpdateSponsorshipAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({
							status: 'draft',
							selectedPostIds: ['v1'],
						})}
						canEdit
					/>,
				);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('save-as-draft-form'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save changes. Try again',
				);
			});
		});
	});

	// ─── Spinner / submitting state ────────────────────────────────────────────
	describe('Submitting state', () => {
		it('shows spinner in Next button while create API is in flight', async () => {
			let resolveCreate!: (v: unknown) => void;
			mockCreateSponsorshipAPI.mockReturnValue(new Promise((res) => (resolveCreate = res)));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			act(() => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveCreate({ code: 200, data: { _id: 'new-id' } });
			});
		});

		it('Next button is disabled while submission is in flight', async () => {
			let resolveCreate!: (v: unknown) => void;
			mockCreateSponsorshipAPI.mockReturnValue(new Promise((res) => (resolveCreate = res)));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='new'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canCreate
					/>,
				);
			});

			act(() => {
				fireEvent.click(screen.getByTestId('trigger-submit'));
			});

			await waitFor(() => {
				expect(screen.getByText('Next').closest('button')).toBeDisabled();
			});

			await act(async () => {
				resolveCreate({ code: 200, data: { _id: 'new-id' } });
			});
		});

		it('shows spinner while update API is in flight', async () => {
			mockPrepareUpdatePayload.mockReturnValue({ title: 'Changed' });
			let resolveUpdate!: (v: unknown) => void;
			mockUpdateSponsorshipAPI.mockReturnValue(new Promise((res) => (resolveUpdate = res)));

			await act(async () => {
				render(
					<Configuration
						sponsorshipId='existing-id'
						initialFormValue={makeInitialFormValue({ selectedPostIds: ['v1'] })}
						canEdit
					/>,
				);
			});

			act(() => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveUpdate({ code: 200, data: { _id: 'existing-id' } });
			});
		});
	});
});
