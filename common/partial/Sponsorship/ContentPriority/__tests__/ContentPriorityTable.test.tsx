import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ContentPriorityTable } from '../ContentPriorityTable';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		isLink,
		type,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		isLink?: boolean;
		type?: string;
	}) => (
		<button
			type={(type as any) ?? 'button'}
			onClick={onClick}
			disabled={isDisable}
			data-is-link={isLink}>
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
		CardSubTitle: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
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
	updateSponsoredPostsAPI: vi.fn(),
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

vi.mock('@common/data/modalConfigs', () => ({
	__esModule: true,
	modalConfigs: {
		saveSponsorshipChanges: { title: 'Save Changes', description: 'Save changes?' },
	},
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		monetize: {
			subMenu: {
				sponsorship: {
					path: '/monetize/sponsorship',
				},
			},
		},
	},
}));

// ─── DnD mock ─────────────────────────────────────────────────────────────────
vi.mock('@hello-pangea/dnd', () => ({
	__esModule: true,
	DragDropContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
	Droppable: ({ children }: { children: (provided: any, snapshot: any) => React.ReactNode }) =>
		children(
			{
				innerRef: () => {},
				droppableProps: {
					'data-rfd-droppable-context-id': '1',
					'data-rfd-droppable-id': 'table-body',
				},
				placeholder: null,
			},
			{ isDraggingOver: false },
		),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../ContentPriorityTable/table', async () => {
	const { useField } = await vi.importActual<typeof import('formik')>('formik');
	return {
		__esModule: true,
		TableHeader: () => (
			<thead>
				<tr>
					<th>Posts</th>
					<th>Brand Handle</th>
				</tr>
			</thead>
		),
		TableRow: ({ row, rowIndex }: { row: any; rowIndex: number }) => {
			const [field] = useField(`rows[${rowIndex}].description`);
			return (
				<tr data-testid={`table-row-${rowIndex}`}>
					<td>{row?.nickname || ''}</td>
					<td>
						<input {...field} data-testid={`row-description-${rowIndex}`} />
					</td>
				</tr>
			);
		},
	};
});

vi.mock('../ContentPriorityTable/hooks', () => ({
	__esModule: true,
	useDragAutoScroll: vi.fn(() => ({
		handleDragUpdate: vi.fn(),
		handleDragEnd: vi.fn(),
	})),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { updateSponsoredPostsAPI } from '@lib/api/v2/sponsorship';
import { useBrandRouter } from '@hooks/useBrandRouter';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';

const mockUpdateSponsoredPostsAPI = updateSponsoredPostsAPI as ReturnType<typeof vi.fn>;
const mockUseBrandRouter = useBrandRouter as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const mockRouter = {
	replace: vi.fn(() => Promise.resolve()),
	push: vi.fn(() => Promise.resolve()),
};

const makeRow = (idx: number, overrides: Partial<any> = {}): any => ({
	id: idx.toString(),
	uuid: `uuid-${idx}`,
	thumb_url: `https://example.com/thumb-${idx}.jpg`,
	nickname: `brand-${idx}`,
	description: `Description ${idx}`,
	linkouts: [],
	pixel_url: '',
	gtm_track_id: '',
	activeStatus: false,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ContentPriorityTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseBrandRouter.mockReturnValue(mockRouter);
		mockRouter.replace.mockResolvedValue(undefined);
		mockRouter.push.mockResolvedValue(undefined);
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ─────────────────────────────────────────────────────────────
	describe('Initial rendering', () => {
		it('renders table rows for each item in data', () => {
			act(() => {
				render(
					<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0), makeRow(1)]} />,
				);
			});

			expect(screen.getByTestId('table-row-0')).toBeInTheDocument();
			expect(screen.getByTestId('table-row-1')).toBeInTheDocument();
		});

		it('renders Cancel and Next buttons', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[]} />);
			});

			expect(screen.getByText('Cancel')).toBeInTheDocument();
			expect(screen.getByText('Update & Next')).toBeInTheDocument();
		});

		it('renders card header title', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[]} />);
			});

			expect(screen.getByText('Set up the content priority')).toBeInTheDocument();
		});

		it('renders no table rows when data is empty', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[]} />);
			});

			expect(screen.queryByTestId('table-row-0')).not.toBeInTheDocument();
		});

		it('does not show confirmation modal on initial render', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[]} />);
			});

			expect(screen.queryByTestId('generic-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Button states (canEdit=true) ───────────────────────────────────────────
	describe('Button states (canEdit=true)', () => {
		it('Cancel button is disabled when form is not dirty', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
		});

		it('Cancel button is enabled when canEdit is true and form is dirty', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			act(() => {
				fireEvent.change(screen.getByTestId('row-description-0'), {
					target: { value: 'changed' },
				});
			});

			expect(screen.getByText('Cancel').closest('button')).not.toBeDisabled();
		});

		it('Next button is enabled for a valid form', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});

		it('Next button is enabled even when data is empty', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[]} />);
			});

			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});
	});

	// ─── Button states (canEdit=false) ──────────────────────────────────────────
	describe('Button states (canEdit=false)', () => {
		beforeEach(() => {
			mockHasPermission.mockReturnValue(false);
		});

		it('Cancel button is disabled when canEdit is false', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
		});

		it('Next button is not disabled by canEdit=false alone', () => {
			act(() => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			expect(screen.getByText('Update & Next').closest('button')).not.toBeDisabled();
		});

		it('clicking Next does not call updateSponsoredPostsAPI when canEdit is false', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			expect(mockUpdateSponsoredPostsAPI).not.toHaveBeenCalled();
		});

		it('clicking Next navigates to review path via router.push when canEdit is false', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next'));
			});

			await waitFor(() => {
				expect(mockRouter.push).toHaveBeenCalledWith(
					expect.stringContaining('content-priority'),
				);
			});
		});
	});

	// ─── Confirmation modal ────────────────────────────────────────────────────
	describe('Confirmation modal (Cancel button)', () => {
		const makeDirty = () => {
			act(() => {
				fireEvent.change(screen.getByTestId('row-description-0'), {
					target: { value: 'changed' },
				});
			});
		};

		it('opens confirmation modal when Cancel is clicked', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.getByTestId('generic-modal')).toBeInTheDocument();
			});
		});

		it('closes modal when modal Close button is clicked', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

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

		it('modal onApiCall calls router.replace with sponsorship path', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-api-call'));
			});

			expect(mockRouter.replace).toHaveBeenCalledWith(expect.stringContaining('sponsorship'));
		});

		it('modal onProceed calls updateSponsoredPostsAPI with correct sponsorshipId', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-proceed'));
			});

			await waitFor(() => {
				expect(mockUpdateSponsoredPostsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ sponsorshipId: 'sp-1' }),
				);
			});
		});

		it('modal onProceed navigates to sponsorship path on success', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Cancel').closest('button')!);
			});

			await waitFor(() => screen.getByTestId('generic-modal'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('modal-proceed'));
			});

			await waitFor(() => {
				expect(mockRouter.push).toHaveBeenCalledWith(
					expect.stringContaining('sponsorship'),
				);
			});
		});
	});

	// ─── Form submission (Next button) ─────────────────────────────────────────
	describe('Form submission (Next button)', () => {
		const makeDirty = () => {
			act(() => {
				fireEvent.change(screen.getByTestId('row-description-0'), {
					target: { value: 'changed' },
				});
			});
		};

		it('navigates to review path without API call when no changes are made', async () => {
			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockRouter.push).toHaveBeenCalledWith(expect.stringContaining('review'));
			});
			expect(mockUpdateSponsoredPostsAPI).not.toHaveBeenCalled();
		});

		it('calls updateSponsoredPostsAPI with correct sponsorshipId when Next is clicked', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockUpdateSponsoredPostsAPI).toHaveBeenCalledWith(
					expect.objectContaining({ sponsorshipId: 'sp-1' }),
				);
			});
		});

		it('shows success notification after successful update', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith('Success!', 'Changes saved');
			});
		});

		it('shows error notification when update API returns non-200 code', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 500 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save changes. Try again',
				);
			});
		});

		it('shows error notification when update API throws', async () => {
			mockUpdateSponsoredPostsAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to save changes. Try again',
				);
			});
		});

		it('navigates to review path via router.push after successful update', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockRouter.push).toHaveBeenCalledWith(expect.stringContaining('review'));
			});
		});

		it('does not navigate when update API returns non-200', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 500 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith('Error!', expect.any(String));
			});

			expect(mockRouter.push).not.toHaveBeenCalled();
		});
	});

	// ─── Submitting / spinner state ─────────────────────────────────────────────
	describe('Submitting state', () => {
		const makeDirty = () => {
			act(() => {
				fireEvent.change(screen.getByTestId('row-description-0'), {
					target: { value: 'changed' },
				});
			});
		};

		it('shows spinner in Next button while update API is in flight', async () => {
			let resolveUpdate!: (v: unknown) => void;
			mockUpdateSponsoredPostsAPI.mockReturnValue(
				new Promise((res) => (resolveUpdate = res)),
			);

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			act(() => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolveUpdate({ code: 200 });
			});
		});

		it('Next button is disabled while update API is in flight', async () => {
			let resolveUpdate!: (v: unknown) => void;
			mockUpdateSponsoredPostsAPI.mockReturnValue(
				new Promise((res) => (resolveUpdate = res)),
			);

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			act(() => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.getByText('Update & Next').closest('button')).toBeDisabled();
			});

			await act(async () => {
				resolveUpdate({ code: 200 });
			});
		});

		it('Cancel button is disabled while update API is in flight', async () => {
			let resolveUpdate!: (v: unknown) => void;
			mockUpdateSponsoredPostsAPI.mockReturnValue(
				new Promise((res) => (resolveUpdate = res)),
			);

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			act(() => {
				fireEvent.change(screen.getByTestId('row-description-0'), {
					target: { value: 'changed' },
				});
			});

			act(() => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
			});

			await act(async () => {
				resolveUpdate({ code: 200 });
			});
		});

		it('hides spinner after update API resolves', async () => {
			mockUpdateSponsoredPostsAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<ContentPriorityTable sponsorshipId='sp-1' data={[makeRow(0)]} />);
			});

			makeDirty();

			await act(async () => {
				fireEvent.click(screen.getByText('Update & Next').closest('button')!);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});
});
