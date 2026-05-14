import type { Meta, StoryObj } from '@storybook/react';
import TagWrapper from '@components/TagWrapper';
import { Stack } from '../../_utils';

const meta: Meta<typeof TagWrapper> = {
	title: 'Components/Common/TagWrapper',
	component: TagWrapper,
};
export default meta;
type Story = StoryObj<typeof TagWrapper>;

export const Default: Story = {
	render: () => <TagWrapper tag='div'>Rendered as a div</TagWrapper>,
};

export const AsParagraph: Story = {
	render: () => (
		<TagWrapper tag='p' style={{ color: 'var(--bs-primary)' }}>
			Rendered as a paragraph tag
		</TagWrapper>
	),
};

export const AsSection: Story = {
	render: () => (
		<TagWrapper
			tag='section'
			style={{ padding: '1rem', border: '1px solid #dee2e6', borderRadius: 8 }}>
			Rendered as a section element
		</TagWrapper>
	),
};

export const AsSpan: Story = {
	render: () => (
		<TagWrapper tag='span' className='badge bg-primary'>
			Badge via span
		</TagWrapper>
	),
};

export const AllTags: Story = {
	render: () => (
		<Stack gap='0.75rem'>
			{(['div', 'p', 'span', 'section', 'article', 'h3'] as const).map((tag) => (
				<TagWrapper
					key={tag}
					tag={tag}
					style={{
						padding: '6px 12px',
						background: '#f8f9fa',
						borderRadius: 6,
						display: 'block',
					}}>
					tag="{tag}"
				</TagWrapper>
			))}
		</Stack>
	),
};
