import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormikProvider, useFormik } from 'formik';

import SchedulerItem from '../SchedulerItem';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('../SchedulerNameField', () => ({
	__esModule: true,
	default: () => <div data-testid='scheduler-name-field' />,
}));

vi.mock('../../CheckboxTree', () => ({
	__esModule: true,
	default: () => <div data-testid='tree-checkbox' />,
}));

vi.mock('../DayTimeZoneRow', () => ({
	__esModule: true,
	default: ({ dayField }: { dayField?: string }) => (
		<div data-testid={`day-time-zone-row-${dayField}`} />
	),
}));

vi.mock('../FrequencyRadios', () => ({
	__esModule: true,
	default: ({ name }: { name?: string }) => <div data-testid={`frequency-radios-${name}`} />,
}));

vi.mock('../functions', () => ({
	__esModule: true,
	getPostingInfoMessage: vi.fn(() => ''),
}));

vi.mock('@components/bootstrap/Alert', () => ({
	__esModule: true,
	default: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='alert' className={className ?? ''}>
			{children}
		</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@common/partial/CommunityDropdown/CommunityGroupDropdown', () => ({
	__esModule: true,
	default: () => <div data-testid='community-group-dropdown' />,
}));

vi.mock('@common/data/timeUtils', () => ({
	__esModule: true,
	WEEKLY_DAYS: [{ value: 1, label: 'Monday' }],
	MONTHLY: [{ value: 1, label: '1st' }],
	HOURSE: [{ value: 1, label: '1' }],
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockCommunitySelection = {
	communities: [],
	selectedCommunityIds: [],
	setSelectedCommunityIds: vi.fn(),
	selectedGroupIds: [],
	setSelectedGroupIds: vi.fn(),
	communityGroupMapping: [],
	setSelectedCommunityGroups: vi.fn(),
	noOfCommunities: 0,
	onCommunitySearch: vi.fn(),
	loadNextPage: vi.fn(),
	isInitialLoading: false,
	isSearching: false,
	loadingMore: false,
};

interface WrapperProps {
	importSource?: 'social_import' | 'direct_import' | 'clipit';
	checkedParents?: any[];
	schedulerValues?: Record<string, any>;
}

const Wrapper: React.FC<WrapperProps> = ({
	importSource = 'social_import',
	checkedParents = [{ value: 'h1' }],
	schedulerValues = {},
}) => {
	const formik = useFormik({
		initialValues: {
			schedulers: [
				{
					importFrequency: 'daily',
					importDay: null,
					importTime: '10:00',
					importTimeZone: 'UTC',
					postTime: '14:00',
					postTimeZone: 'UTC',
					postingType: 'draft',
					postFrequency: 'postDaily',
					...schedulerValues,
				},
			],
		},
		onSubmit: vi.fn(),
		validateOnChange: false,
	});

	return (
		<FormikProvider value={formik}>
			<SchedulerItem
				index={0}
				initialName='Test Scheduler'
				onSetItems={vi.fn()}
				checkedParents={checkedParents}
				communitySelection={mockCommunitySelection}
				communityGroupMaps={[]}
				importSource={importSource}
			/>
		</FormikProvider>
	);
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SchedulerItem', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('social_import rendering', () => {
		it('renders SchedulerNameField for social_import', () => {
			render(<Wrapper importSource='social_import' />);
			expect(screen.getByTestId('scheduler-name-field')).toBeInTheDocument();
		});

		it('renders TreeCheckbox for social_import when checkedParents is non-empty', () => {
			render(<Wrapper importSource='social_import' checkedParents={[{ value: 'h1' }]} />);
			expect(screen.getByTestId('tree-checkbox')).toBeInTheDocument();
		});

		it('does not render TreeCheckbox when checkedParents is null', () => {
			render(<Wrapper importSource='social_import' checkedParents={null as any} />);
			expect(screen.queryByTestId('tree-checkbox')).not.toBeInTheDocument();
		});
	});

	describe('direct_import rendering', () => {
		it('does not render SchedulerNameField for direct_import', () => {
			render(<Wrapper importSource='direct_import' />);
			expect(screen.queryByTestId('scheduler-name-field')).not.toBeInTheDocument();
		});

		it('does not render TreeCheckbox for direct_import', () => {
			render(<Wrapper importSource='direct_import' />);
			expect(screen.queryByTestId('tree-checkbox')).not.toBeInTheDocument();
		});
	});

	describe('Import frequency section', () => {
		it('renders "Import frequency" label', () => {
			render(<Wrapper />);
			expect(screen.getByText('Import frequency')).toBeInTheDocument();
		});

		it('renders import frequency radios', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('frequency-radios-importFrequency')).toBeInTheDocument();
		});

		it('renders import DayTimeZoneRow', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('day-time-zone-row-importDay')).toBeInTheDocument();
		});
	});

	describe('Monthly import warning', () => {
		it('shows monthly warning when importDay is 29 and importFrequency is monthly', () => {
			render(<Wrapper schedulerValues={{ importFrequency: 'monthly', importDay: 29 }} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('shows monthly warning when importDay is 30', () => {
			render(<Wrapper schedulerValues={{ importFrequency: 'monthly', importDay: 30 }} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('shows monthly warning when importDay is 31', () => {
			render(<Wrapper schedulerValues={{ importFrequency: 'monthly', importDay: 31 }} />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('does not show monthly warning when importDay is 28', () => {
			render(<Wrapper schedulerValues={{ importFrequency: 'monthly', importDay: 28 }} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});

		it('does not show monthly warning when importFrequency is not monthly', () => {
			render(<Wrapper schedulerValues={{ importFrequency: 'weekly', importDay: 29 }} />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});
	});

	describe('Community section', () => {
		it('renders "Import in" label', () => {
			render(<Wrapper />);
			expect(screen.getByText(/Import in/)).toBeInTheDocument();
		});

		it('renders CommunityGroupDropdown', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('community-group-dropdown')).toBeInTheDocument();
		});
	});

	describe('Posting type section', () => {
		it('renders "Posting" label', () => {
			render(<Wrapper />);
			expect(screen.getByText('Posting')).toBeInTheDocument();
		});

		it('renders posting type radios', () => {
			render(<Wrapper />);
			expect(screen.getByTestId('frequency-radios-postingType')).toBeInTheDocument();
		});

		it('does not render postFrequency radios when postingType is draft', () => {
			render(<Wrapper schedulerValues={{ postingType: 'draft' }} />);
			expect(screen.queryByTestId('frequency-radios-postFrequency')).not.toBeInTheDocument();
		});

		it('renders postFrequency radios when postingType is scheduled', () => {
			render(<Wrapper schedulerValues={{ postingType: 'scheduled' }} />);
			expect(screen.getByTestId('frequency-radios-postFrequency')).toBeInTheDocument();
		});

		it('does not render post DayTimeZoneRow when postingType is draft', () => {
			render(<Wrapper schedulerValues={{ postingType: 'draft' }} />);
			expect(screen.queryByTestId('day-time-zone-row-postDay')).not.toBeInTheDocument();
		});

		it('renders post DayTimeZoneRow when postingType is scheduled', () => {
			render(<Wrapper schedulerValues={{ postingType: 'scheduled' }} />);
			expect(screen.getByTestId('day-time-zone-row-postDay')).toBeInTheDocument();
		});
	});

	describe('Posting info message', () => {
		it('shows alert when getPostingInfoMessage returns a non-empty string', async () => {
			const { getPostingInfoMessage } = await import('../functions');
			(getPostingInfoMessage as ReturnType<typeof vi.fn>).mockReturnValueOnce(
				'Some info message',
			);
			render(<Wrapper />);
			expect(screen.getByTestId('alert')).toBeInTheDocument();
		});

		it('does not show posting info alert when message is empty', () => {
			render(<Wrapper />);
			expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
		});
	});
});
