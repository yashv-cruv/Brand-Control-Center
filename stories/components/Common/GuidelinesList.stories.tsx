import type { Meta, StoryObj } from '@storybook/react';
import GuidelinesList from '@common/partial/OnboardSteps/BrandGuidelines/GuidelinesList';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof GuidelinesList> = {
	title: 'Components/Common/GuidelinesList',
	component: GuidelinesList,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof GuidelinesList>;

// ── Mock data ─────────────────────────────────────────────────────────────────

const mockGuidelines = [
	{
		id: 1,
		title: 'title',
		description: 'description',
		position: 1,
	},
];

const longGuidelines = [
	{
		id: 10,
		title: 'Comprehensive content moderation policy for all members',
		description:
			'All members are expected to follow the content moderation guidelines strictly. This includes but is not limited to: avoiding hate speech, refraining from personal attacks, not sharing misinformation, and always citing credible sources when making factual claims.',
		position: 1,
	},
	{
		id: 11,
		title: 'Intellectual property and copyright compliance',
		description:
			'Do not share copyrighted material without proper attribution. Always respect intellectual property rights of creators and third-party platforms.',
		position: 2,
	},
];

const manyGuidelines = Array.from({ length: 8 }, (_, i) => ({
	id: 100 + i,
	title: `title ${i + 1}`,
	description: `Description ${i + 1}.`,
	position: i + 1,
}));

const noopSubmit = async () => {};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList BRANDGUIDELINE={mockGuidelines} isEditable onFormSubmit={noopSubmit} />
		</Frame>
	),
};

export const ReadOnly: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList BRANDGUIDELINE={mockGuidelines} isEditable={false} />
		</Frame>
	),
};

export const Empty: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList BRANDGUIDELINE={[]} isEditable onFormSubmit={noopSubmit} />
		</Frame>
	),
};

export const CommunityKind: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList
				BRANDGUIDELINE={mockGuidelines}
				isEditable
				onFormSubmit={noopSubmit}
				kind='community'
			/>
		</Frame>
	),
};

export const LongContent: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList BRANDGUIDELINE={longGuidelines} isEditable onFormSubmit={noopSubmit} />
		</Frame>
	),
};

export const ManyItems: Story = {
	render: () => (
		<Frame width={600}>
			<GuidelinesList BRANDGUIDELINE={manyGuidelines} isEditable onFormSubmit={noopSubmit} />
		</Frame>
	),
};

export const EditableVsReadOnly: Story = {
	render: () => (
		<Stack width={620} gap='2rem'>
			<div>
				<p style={{ fontSize: 13, fontWeight: 600, marginBottom: '0.5rem' }}>
					Editable (arrow icon visible, click to open edit panel)
				</p>
				<GuidelinesList
					BRANDGUIDELINE={mockGuidelines.slice(0, 2)}
					isEditable
					onFormSubmit={noopSubmit}
				/>
			</div>
			<div>
				<p style={{ fontSize: 13, fontWeight: 600, marginBottom: '0.5rem' }}>
					Read-only (no arrow icon)
				</p>
				<GuidelinesList BRANDGUIDELINE={mockGuidelines.slice(0, 2)} isEditable={false} />
			</div>
		</Stack>
	),
};
