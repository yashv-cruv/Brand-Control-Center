import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CreateCommunityDrawer from '../CreateCommunityDrawer';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	createCommunityAPI: vi.fn(),
	generateCommunityHandleAPI: vi.fn(),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	signedUrlAPI: vi.fn().mockResolvedValue({}),
}));

// ─── Context & store mocks ────────────────────────────────────────────────────
const mockCloseModal = vi.fn();
const mockSetModalResponse = vi.fn();

let capturedModalState = { isOpen: true, type: 'community' };

vi.mock('@context/modalHandlerContext', () => ({
	__esModule: true,
	useModal: vi.fn(() => ({
		modalState: capturedModalState,
		closeModal: mockCloseModal,
		setModalResponse: mockSetModalResponse,
	})),
}));

vi.mock('@providers/store', () => ({
	__esModule: true,
	useOptionsStore: {
		getState: vi.fn(() => ({
			brand: { name: 'Test Brand' },
		})),
	},
}));

// ─── Router mock ──────────────────────────────────────────────────────────────
const mockPush = vi.fn().mockResolvedValue(undefined);
const mockAsPath = '/manage/communities';

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: () => ({
		push: mockPush,
		asPath: mockAsPath,
		query: {},
		generatePath: vi.fn((path: string) => `/${path}`),
	}),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@helpers/helpers', () => ({
	__esModule: true,
	splitStringByHash: vi.fn((str: string) => []),
	debounce: (fn: (...args: any[]) => any) => fn,
}));

vi.mock('@/menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		manage: {
			subMenu: {
				communities: { path: 'manage/communities' },
			},
		},
	},
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../api', () => ({
	__esModule: true,
	debouncedHandleValidate: vi.fn(
		({ setIsValidating }: { setIsValidating: (v: boolean) => void }) => {
			setIsValidating(false);
		},
	),
}));

vi.mock('../AiImageGenerator', () => ({
	__esModule: true,
	default: ({
		btnId,
	}: {
		height: number;
		width: number;
		onImageGenerated: any;
		btnId?: string;
	}) => <div data-testid={`ai-generator-${btnId}`} />,
}));

vi.mock('@common/partial/CommunityGroup', () => ({
	__esModule: true,
	ActionModal: ({
		open,
		variant,
	}: {
		type: string;
		variant: string;
		source?: string;
		community?: any;
		open: boolean;
		setOpen: (v: boolean) => void;
	}) => (open ? <div data-testid={`action-modal-${variant}`} /> : null),
}));

vi.mock('@components/BrandProfileImage', () => ({
	__esModule: true,
	default: ({
		onFileCropImg,
		imgPath,
		onRemove,
		fileName,
	}: {
		imgPath?: string;
		onFileCropImg?: (file: File) => void;
		onRemove?: () => void;
		fileName?: string;
		[key: string]: any;
	}) => (
		<div
			data-testid={`image-uploader-${fileName}`}
			onClick={() => onFileCropImg && onFileCropImg(new File([''], `${fileName}.png`))}
		/>
	),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
		setOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setOpen?: (v: boolean) => void;
		titleId?: string;
		isBackdrop?: boolean;
		placement?: string;
	}) => (isOpen ? <div data-testid='offcanvas'>{children}</div> : null),
	OffCanvasBody: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='offcanvas-body'>{children}</div>
	),
	OffCanvasHeader: ({
		children,
		setOpen,
	}: {
		children: React.ReactNode;
		setOpen?: (v: boolean) => void;
	}) => <div data-testid='offcanvas-header'>{children}</div>,
	OffCanvasTitle: ({
		children,
		id,
		className,
	}: {
		children: React.ReactNode;
		id?: string;
		className?: string;
	}) => <h4 data-testid='offcanvas-title'>{children}</h4>,
}));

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
		color?: string;
		isLink?: boolean;
		className?: string;
	}) => {
		const text = Array.isArray(children)
			? ((children.find((c) => typeof c === 'string') as string | undefined)?.trim() ??
				'default')
			: typeof children === 'string'
				? children.trim()
				: 'default';
		return (
			<button data-testid={`button-${text}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({
		children,
		label,
		id,
	}: {
		children: React.ReactNode;
		label?: string;
		id?: string;
		className?: string;
		currentCharLength?: number;
		charLength?: number;
		isRequired?: boolean;
	}) => (
		<div>
			{label && <label htmlFor={id}>{label}</label>}
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		onBlur,
		placeholder,
		id,
		disabled,
		invalidFeedback,
		isTouched,
	}: {
		value?: string;
		onChange?: (e: any) => void;
		onBlur?: (e: any) => void;
		placeholder?: string;
		id?: string;
		disabled?: boolean;
		invalidFeedback?: string;
		isTouched?: boolean;
		isValid?: boolean;
		validFeedback?: string;
	}) => (
		<div>
			<input
				data-testid={id ?? `input-${placeholder}`}
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
				placeholder={placeholder}
				disabled={disabled}
			/>
			{isTouched && invalidFeedback && (
				<span data-testid={`error-${id ?? placeholder}`}>{invalidFeedback}</span>
			)}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		onBlur,
		placeholder,
		invalidFeedback,
		isTouched,
	}: {
		value?: string;
		onChange?: (e: any) => void;
		onBlur?: (e: any) => void;
		placeholder?: string;
		invalidFeedback?: string;
		isTouched?: boolean;
		isValid?: boolean;
		validFeedback?: string;
		className?: string;
	}) => (
		<div>
			<textarea
				data-testid='description-textarea'
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
				placeholder={placeholder}
			/>
			{isTouched && invalidFeedback && (
				<span data-testid='error-description'>{invalidFeedback}</span>
			)}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/CustomChecks', () => ({
	__esModule: true,
	default: ({
		label,
		value,
		onChange,
		checked,
		onClick,
		name,
	}: {
		label: string;
		value: string;
		onChange?: (e: any) => void;
		checked?: string;
		onClick?: () => void;
		type?: string;
		name?: string;
		icon?: string;
		description?: string;
	}) => (
		<label>
			<input
				data-testid={`radio-${label.replace(/\s+/g, '-').toLowerCase()}`}
				type='radio'
				name={name}
				value={value}
				checked={checked === value}
				onChange={onChange ?? (() => {})}
				onClick={onClick}
			/>
			{label}
		</label>
	),
	ChecksGroup: ({
		children,
	}: {
		children: React.ReactNode;
		isValid?: boolean;
		isTouched?: boolean;
		invalidFeedback?: string;
	}) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({
		className,
		inButton,
		isSmall,
	}: {
		className?: string;
		inButton?: boolean;
		isSmall?: boolean;
		color?: string;
	}) => <span data-testid='spinner' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { createCommunityAPI, generateCommunityHandleAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';

const mockCreateCommunityAPI = createCommunityAPI as ReturnType<typeof vi.fn>;
const mockGenerateCommunityHandleAPI = generateCommunityHandleAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CreateCommunityDrawer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedModalState = { isOpen: true, type: 'community' };
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Visibility ───────────────────────────────────────────────────────────
	describe('Visibility', () => {
		it('renders drawer when modal is open and type is community', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('offcanvas')).toBeInTheDocument();
		});

		it('does not render drawer when modal type is not community', () => {
			capturedModalState = { isOpen: true, type: 'other' };
			render(<CreateCommunityDrawer />);
			expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
		});

		it('does not render drawer when modal is not open', () => {
			capturedModalState = { isOpen: false, type: 'community' };
			render(<CreateCommunityDrawer />);
			expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
		});

		it('shows "Create a Community" title', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('offcanvas-title').textContent).toBe('Create a Community');
		});
	});

	// ─── Form fields ──────────────────────────────────────────────────────────
	describe('Form fields', () => {
		it('renders Community Name input', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('input-Enter community name')).toBeInTheDocument();
		});

		it('renders Community Handle input', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('handle')).toBeInTheDocument();
		});

		it('renders Purpose of this community textarea', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('description-textarea')).toBeInTheDocument();
		});

		it('renders Public radio button', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('radio-public')).toBeInTheDocument();
		});

		it('renders Private radio button', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('radio-private')).toBeInTheDocument();
		});

		it('Public is selected by default', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('radio-public')).toBeChecked();
		});

		it('shows AI generators for banner and logo', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('ai-generator-gen-comm-dp-btn')).toBeInTheDocument();
			expect(screen.getByTestId('ai-generator-gen-comm-banner-btn')).toBeInTheDocument();
		});
	});

	// ─── Create button state ──────────────────────────────────────────────────
	describe('Create button state', () => {
		it('Create button is disabled when form is untouched (pristine)', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('button-Create')).toBeDisabled();
		});

		it('Create button is disabled when form is invalid (e.g. name too short)', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'ab' },
				});
			});

			expect(screen.getByTestId('button-Create')).toBeDisabled();
		});

		it('Create button is disabled without create permission', () => {
			mockHasPermission.mockReturnValue(false);
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('button-Create')).toBeDisabled();
		});

		it('renders Cancel button', () => {
			render(<CreateCommunityDrawer />);
			expect(screen.getByTestId('button-Cancel')).toBeInTheDocument();
		});

		it('Cancel button calls closeModal', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Cancel'));
			});

			expect(mockCloseModal).toHaveBeenCalled();
		});
	});

	// ─── Form validation ──────────────────────────────────────────────────────
	describe('Form validation', () => {
		it('shows name min-length error after typing short name and blurring', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'ab', name: 'name' },
				});
				fireEvent.blur(screen.getByTestId('input-Enter community name'), {
					target: { name: 'name' },
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('error-Enter community name').textContent).toContain(
					'at least 3 characters',
				);
			});
		});

		it('shows required error when name is cleared after typing', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'Valid Name', name: 'name' },
				});
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: '', name: 'name' },
				});
				fireEvent.blur(screen.getByTestId('input-Enter community name'), {
					target: { name: 'name' },
				});
			});

			await waitFor(() => {
				expect(screen.getByTestId('error-Enter community name').textContent).toContain(
					'Required',
				);
			});
		});
	});

	// ─── Handle generation ────────────────────────────────────────────────────
	describe('Handle generation', () => {
		it('calls generateCommunityHandleAPI when Generate button is clicked', async () => {
			mockGenerateCommunityHandleAPI.mockResolvedValue({
				code: 200,
				data: { handle: 'test-community' },
			});

			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'Test Community', name: 'name' },
				});
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			expect(mockGenerateCommunityHandleAPI).toHaveBeenCalledWith('Test Community');
		});

		it('Generate button is disabled when name is less than 3 chars', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'ab', name: 'name' },
				});
			});

			expect(screen.getByTestId('button-Generate')).toBeDisabled();
		});

		it('populates handle field after successful generation', async () => {
			mockGenerateCommunityHandleAPI.mockResolvedValue({
				code: 200,
				data: { handle: 'generated-handle' },
			});

			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'My Community', name: 'name' },
				});
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			await waitFor(() => {
				const handleInput = screen.getByTestId('handle') as HTMLInputElement;
				expect(handleInput.value).toBe('generated-handle');
			});
		});
	});

	// ─── Community type switching ─────────────────────────────────────────────
	describe('Community type', () => {
		it('switches to Private when Private radio is selected', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-private'));
			});

			expect(screen.getByTestId('radio-private')).toBeChecked();
		});

		it('switches back to Public when Public radio is selected', async () => {
			render(<CreateCommunityDrawer />);

			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-private'));
			});
			await act(async () => {
				fireEvent.click(screen.getByTestId('radio-public'));
			});

			expect(screen.getByTestId('radio-public')).toBeChecked();
		});
	});

	// ─── Form submission ──────────────────────────────────────────────────────
	describe('Form submission', () => {
		const fillValidForm = async () => {
			await act(async () => {
				fireEvent.change(screen.getByTestId('input-Enter community name'), {
					target: { value: 'My Community', name: 'name' },
				});
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('handle'), {
					target: { value: 'my-community', name: 'handle' },
				});
			});
			await act(async () => {
				fireEvent.change(screen.getByTestId('description-textarea'), {
					target: { value: 'A great community', name: 'description' },
				});
			});
		};

		it('calls createCommunityAPI with form data when Create is clicked', async () => {
			mockCreateCommunityAPI.mockResolvedValue({
				code: 200,
				data: { community_id: 'new-com-1', banner: '', dp: '' },
			});

			render(<CreateCommunityDrawer />);
			await fillValidForm();

			await waitFor(() => {
				expect(screen.getByTestId('button-Create')).not.toBeDisabled();
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Create'));
			});

			await waitFor(() => {
				expect(mockCreateCommunityAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						name: 'My Community',
						handle: 'my-community',
						description: 'A great community',
						type: 1,
					}),
				);
			});
		});

		it('tracks CommunityCreated event on submit', async () => {
			mockCreateCommunityAPI.mockResolvedValue({
				code: 200,
				data: { community_id: 'new-com-1', banner: '', dp: '' },
			});

			render(<CreateCommunityDrawer />);
			await fillValidForm();

			await waitFor(() => {
				expect(screen.getByTestId('button-Create')).not.toBeDisabled();
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Create'));
			});

			await waitFor(() => {
				expect(mockTrack).toHaveBeenCalledWith(
					'CommunityCreated',
					expect.objectContaining({ community_name: 'My Community' }),
				);
			});
		});
	});
});
