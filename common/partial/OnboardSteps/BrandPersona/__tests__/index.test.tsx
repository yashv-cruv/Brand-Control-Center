import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getBrandPersonaAPI, patchBrandPersonaAPI } from '@lib/api/v2/brand';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import BrandPersona from '../index';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children, isScrollable }: any) => (
		<div data-testid='card-body' data-scrollable={isScrollable}>
			{children}
		</div>
	);
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterRight = ({ children }: any) => <div>{children}</div>;
	const CardLabel = ({ children }: any) => <span>{children}</span>;
	return { default: Card, CardBody, CardHeader, CardFooter, CardFooterRight, CardLabel };
});

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@lib/api/v2/brand', () => ({
	getBrandPersonaAPI: vi.fn(),
	patchBrandPersonaAPI: vi.fn(),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	useRudderEvents: () => ({ track: vi.fn() }),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label, id }: any) => (
		<div>
			<label htmlFor={id}>{label}</label>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	default: ({ onChange, onBlur, value, placeholder, disabled, id }: any) => (
		<textarea
			id={id}
			onChange={onChange}
			onBlur={onBlur}
			value={value}
			placeholder={placeholder}
			disabled={!!disabled}
			data-testid={`textarea-${placeholder ?? id}`}
		/>
	),
}));

vi.mock('react-tagsinput', () => ({
	default: React.forwardRef(({ value, onChange, renderInput, disabled }: any, ref: any) => {
		React.useImperativeHandle(ref, () => ({ accept: vi.fn() }));
		return (
			<div data-testid='tags-input' data-disabled={disabled}>
				{renderInput &&
					renderInput({
						onChange: (e: any) => onChange([...value, e.target.value]),
						value: '',
					})}
				{value.map((v: string, i: number) => (
					<span key={i} data-testid='tag'>
						{v}
					</span>
				))}
			</div>
		);
	}),
}));

vi.mock('@components/bootstrap/utils', () => ({
	sanitizeInput: (v: string) => v,
}));

vi.mock('@components/MultipleFileUpload', () => ({
	default: ({ onFileAdd, onRemoveFile, isDisabled }: any) => (
		<div data-testid='multi-file-upload' data-disabled={isDisabled}>
			<button
				type='button'
				data-testid='btn-add-file'
				onClick={() =>
					onFileAdd([{ timeStampName: 'file1.csv', file: { name: 'file1.csv' } }])
				}>
				add file
			</button>
			<button type='button' data-testid='btn-remove-file' onClick={() => onRemoveFile(true)}>
				remove file
			</button>
		</div>
	),
}));

const personaFixture = {
	mission: 'To inspire',
	vision: 'A better world',
	values: ['integrity', 'innovation'],
	policies: 'Standard policies',
	procedures: 'Standard procedures',
	working_conditions: 'Remote friendly',
	code_of_conduct: 'Be respectful',
	dos: ['collaborate', 'communicate'],
	donts: ['micromanage', 'ignore feedback'],
	knowledge_base_files: [],
};

const mockGetAPI = (persona = personaFixture) => {
	(getBrandPersonaAPI as any).mockResolvedValue({ code: 200, data: { persona } });
};

describe('BrandPersona', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
	});

	it('shows spinner while loading', () => {
		(getBrandPersonaAPI as any).mockReturnValue(new Promise(() => {}));
		render(<BrandPersona />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});

	it('fetches brand persona on mount', async () => {
		mockGetAPI();
		render(<BrandPersona />);
		await waitFor(() => expect(getBrandPersonaAPI).toHaveBeenCalledTimes(1));
	});

	it('renders onboarding header with step indicator', async () => {
		mockGetAPI();
		render(<BrandPersona />);
		await waitFor(() => expect(screen.getByText('Step 4 of 4')).toBeInTheDocument());
		expect(screen.getByText('Describe your brand identity')).toBeInTheDocument();
		expect(screen.getByTestId('icon-AssignmentInd')).toBeInTheDocument();
	});

	it('renders setting-mode header without step indicator', async () => {
		mockGetAPI();
		render(<BrandPersona kind='setting' />);
		await waitFor(() => expect(screen.getByText('Brand Persona')).toBeInTheDocument());
		expect(screen.queryByText('Step 4 of 4')).not.toBeInTheDocument();
		expect(screen.queryByTestId('icon-AssignmentInd')).not.toBeInTheDocument();
	});

	it('populates form fields from API response', async () => {
		mockGetAPI();
		render(<BrandPersona />);
		await waitFor(() => {
			expect(screen.getByDisplayValue(personaFixture.mission)).toBeInTheDocument();
		});
		expect(screen.getByDisplayValue(personaFixture.vision)).toBeInTheDocument();
		expect(screen.getByDisplayValue(personaFixture.policies)).toBeInTheDocument();
		expect(screen.getByDisplayValue(personaFixture.procedures)).toBeInTheDocument();
		expect(screen.getByDisplayValue(personaFixture.working_conditions)).toBeInTheDocument();
		expect(screen.getByDisplayValue(personaFixture.code_of_conduct)).toBeInTheDocument();
	});

	it('renders tags for values, dos, donts from API', async () => {
		mockGetAPI();
		render(<BrandPersona />);
		await waitFor(() => {
			const tags = screen.getAllByTestId('tag');
			const tagTexts = tags.map((t) => t.textContent);
			expect(tagTexts).toContain('integrity');
			expect(tagTexts).toContain('innovation');
			expect(tagTexts).toContain('collaborate');
			expect(tagTexts).toContain('micromanage');
		});
	});

	it('renders knowledge base files from API response', async () => {
		mockGetAPI({
			...personaFixture,
			knowledge_base_files: ['uploads/brands/knowledge_base/file1.csv'],
		});
		render(<BrandPersona />);
		await waitFor(() => expect(screen.getByTestId('multi-file-upload')).toBeInTheDocument());
	});

	it('shows Save button in setting mode and Continue in onboarding mode', async () => {
		mockGetAPI();
		const { rerender } = render(<BrandPersona kind='setting' />);
		await waitFor(() => expect(screen.getByText('Save')).toBeInTheDocument());
		rerender(<BrandPersona />);
		await waitFor(() => expect(screen.getByText('Continue')).toBeInTheDocument());
	});

	it('Continue button disabled when mission is empty and user submits', async () => {
		(getBrandPersonaAPI as any).mockResolvedValue({
			code: 200,
			data: { persona: { ...personaFixture, mission: '' } },
		});
		render(<BrandPersona />);
		await waitFor(() => expect(screen.getByText('Continue')).toBeInTheDocument());
		// trigger validation by clicking submit
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).toBeDisabled();
		});
	});

	it('Continue button enabled when form is valid', async () => {
		mockGetAPI();
		render(<BrandPersona />);
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled();
		});
	});

	it('Save button disabled in setting mode when form is not dirty and no file removed', async () => {
		mockGetAPI();
		render(<BrandPersona kind='setting' />);
		await waitFor(() => {
			expect(screen.getByText('Save').closest('button')).toBeDisabled();
		});
	});

	it('Save button enabled in setting mode after file removed', async () => {
		mockGetAPI();
		render(<BrandPersona kind='setting' />);
		await waitFor(() => screen.getByTestId('btn-remove-file'));
		await userEvent.click(screen.getByTestId('btn-remove-file'));
		await waitFor(() => {
			expect(screen.getByText('Save').closest('button')).not.toBeDisabled();
		});
	});

	it('Continue button disabled when user lacks permissions', async () => {
		mockGetAPI();
		(hasPermission as any).mockReturnValue(false);
		render(<BrandPersona />);
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).toBeDisabled();
		});
	});

	it('submits form and calls success callbacks on 200', async () => {
		mockGetAPI();
		(patchBrandPersonaAPI as any).mockResolvedValue({ code: 200 });
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(<BrandPersona onSuccessStep={onSuccessStep} onStepCompleted={onStepCompleted} />);
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(patchBrandPersonaAPI).toHaveBeenCalledWith(
				expect.objectContaining({
					is_onboarding_step: true,
					persona: expect.objectContaining({
						mission: personaFixture.mission,
						vision: personaFixture.vision,
					}),
				}),
			);
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				'Brand Persona Saved Successfully',
			);
			expect(onSuccessStep).toHaveBeenCalled();
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_BRAND_TYPE', 'COMMUNITY_MEDIA');
		});
	});

	it('includes uploaded file names in submit payload', async () => {
		mockGetAPI();
		(patchBrandPersonaAPI as any).mockResolvedValue({ code: 200 });
		render(<BrandPersona />);
		await waitFor(() => screen.getByTestId('btn-add-file'));
		await userEvent.click(screen.getByTestId('btn-add-file'));
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(patchBrandPersonaAPI).toHaveBeenCalledWith(
				expect.objectContaining({
					persona: expect.objectContaining({
						knowledge_base_files: ['file1.csv'],
					}),
				}),
			);
		});
	});

	it('does not call success callbacks on non-200 response', async () => {
		mockGetAPI();
		(patchBrandPersonaAPI as any).mockResolvedValue({ code: 400 });
		const onSuccessStep = vi.fn();
		render(<BrandPersona onSuccessStep={onSuccessStep} />);
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(patchBrandPersonaAPI).toHaveBeenCalled());
		expect(showNotification).not.toHaveBeenCalled();
		expect(onSuccessStep).not.toHaveBeenCalled();
	});

	it('logs error when GET API rejects', async () => {
		const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
		(getBrandPersonaAPI as any).mockRejectedValue(new Error('network'));
		render(<BrandPersona />);
		await waitFor(() => expect(consoleSpy).toHaveBeenCalled());
		consoleSpy.mockRestore();
	});

	it('logs error when PATCH API rejects', async () => {
		mockGetAPI();
		const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
		(patchBrandPersonaAPI as any).mockRejectedValue(new Error('network'));
		render(<BrandPersona />);
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(consoleSpy).toHaveBeenCalled());
		consoleSpy.mockRestore();
	});

	it('disables form fields when isReadOnlyField returns true', async () => {
		mockGetAPI();
		(isReadOnlyField as any).mockReturnValue(true);
		render(<BrandPersona />);
		await waitFor(() => {
			const textareas = screen.getAllByRole('textbox');
			textareas.forEach((el) => {
				if (el.tagName === 'TEXTAREA') {
					expect(el).toBeDisabled();
				}
			});
		});
	});

	it('shows loading spinner on submit', async () => {
		mockGetAPI();
		let resolve: any;
		(patchBrandPersonaAPI as any).mockReturnValue(
			new Promise((r) => {
				resolve = r;
			}),
		);
		render(<BrandPersona />);
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(screen.getByTestId('spinner')).toBeInTheDocument());
		resolve({ code: 200 });
	});
});
