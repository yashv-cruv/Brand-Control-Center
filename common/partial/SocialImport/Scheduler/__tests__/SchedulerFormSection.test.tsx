import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import { hasPermission } from '@common/function/permissionUtils';
import SchedulerFormSection from '../SchedulerFormSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('./SchedulerItem', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-item' />,
}));

vi.mock('../SchedulerItem', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-item' />,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		type,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		type?: string;
	}) => (
		<button
			data-testid={type === 'submit' ? 'save-btn' : 'cancel-btn'}
			onClick={onClick}
			disabled={isDisable}
			type={type ?? 'button'}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Wrapper ──────────────────────────────────────────────────────────────────
const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const formik = useFormik({
		initialValues: { schedulers: [] },
		onSubmit: vi.fn(),
	});
	return <FormikProvider value={formik}>{children}</FormikProvider>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	index: 0,
	initialName: 'Test Scheduler',
	socialItems: [{ value: 'h1', label: 'Handle 1', children: [] }],
	onSetItems: vi.fn(),
	communitySelection: { communityGroupMapping: [{ community_id: '1', group_id: ['g1'] }] },
	communityGroupMaps: {},
	isEditMode: false,
	isRemoveLastHandle: false,
	errors: {},
	isLoadingCreate: false,
	setIsEditMode: vi.fn(),
	setSocialItems: vi.fn(),
	setHandlesByBrand: vi.fn(),
	setInitialFormikValues: vi.fn(),
	handleClose: vi.fn(),
	importSource: 'social_import' as const,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerFormSection', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
	});

	describe('Rendering', () => {
		it('renders SchedulerItem when socialItems is not empty', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} />
				</Wrapper>,
			);
			expect(screen.getByTestId('scheduler-item')).toBeInTheDocument();
		});

		it('renders nothing when socialItems is empty', () => {
			const { container } = render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} socialItems={[]} />
				</Wrapper>,
			);
			expect(container.firstChild).toBeNull();
		});

		it('renders nothing when socialItems is null/undefined', () => {
			const { container } = render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} socialItems={null as any} />
				</Wrapper>,
			);
			expect(container.firstChild).toBeNull();
		});

		it('renders the Cancel button', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} />
				</Wrapper>,
			);
			expect(screen.getByTestId('cancel-btn')).toBeInTheDocument();
		});

		it('renders the Save button', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeInTheDocument();
		});

		it('shows spinner inside Save button when isLoadingCreate is true', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} isLoadingCreate={true} />
				</Wrapper>,
			);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	describe('Save button disabled state', () => {
		it('disables Save when there are form errors', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} errors={{ name: 'Required' }} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('disables Save when isLoadingCreate is true', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} isLoadingCreate={true} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('disables Save when hasPermission returns false', () => {
			mockHasPermission.mockReturnValue(false);
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('disables Save when communityGroupMapping is empty', () => {
			render(
				<Wrapper>
					<SchedulerFormSection
						{...defaultProps}
						communitySelection={{ communityGroupMapping: [] }}
					/>
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('disables Save when hasAuthorisationError is true', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} hasAuthorisationError={true} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('disables Save when hasQueryParamError is true', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} hasQueryParamError={true} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('enables Save when all conditions are met', () => {
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} />
				</Wrapper>,
			);
			expect(screen.getByTestId('save-btn')).not.toBeDisabled();
		});
	});

	describe('Cancel interaction', () => {
		it('calls setIsEditMode(false) when Cancel is clicked', () => {
			const setIsEditMode = vi.fn();
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} setIsEditMode={setIsEditMode} />
				</Wrapper>,
			);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(setIsEditMode).toHaveBeenCalledWith(false);
		});

		it('calls setSocialItems([]) when Cancel is clicked', () => {
			const setSocialItems = vi.fn();
			render(
				<Wrapper>
					<SchedulerFormSection {...defaultProps} setSocialItems={setSocialItems} />
				</Wrapper>,
			);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(setSocialItems).toHaveBeenCalledWith([]);
		});

		it('calls handleClose when Cancel is clicked and scheduler list is non-empty', () => {
			const handleClose = vi.fn();
			render(
				<Wrapper>
					<SchedulerFormSection
						{...defaultProps}
						checkedParents={[{ value: 'h1' }]}
						schedulerList={[{ id: 's1' }]}
						handleClose={handleClose}
					/>
				</Wrapper>,
			);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(handleClose).toHaveBeenCalled();
		});

		it('calls setInitialFormikValues when checkedParents is empty and schedulerList has items', () => {
			const setInitialFormikValues = vi.fn();
			render(
				<Wrapper>
					<SchedulerFormSection
						{...defaultProps}
						checkedParents={[]}
						schedulerList={[{ id: 's1' }]}
						setInitialFormikValues={setInitialFormikValues}
					/>
				</Wrapper>,
			);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(setInitialFormikValues).toHaveBeenCalledWith({ schedulers: [] });
		});
	});
});
