import { useState, useEffect } from 'react';
import type { Meta, StoryObj, Decorator } from '@storybook/react';
import TopicKeywords from '@common/partial/OnboardSteps/BrandCategories/TopicKeywords';
import { useOptionsStore } from '@providers/store';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof TopicKeywords> = {
	title: 'Components/Feature/Brand Categories/TopicKeywords',
	component: TopicKeywords,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof TopicKeywords>;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const sampleKeywords = [
	{ keyword_id: 'k1', keyword: 'React', keywordChecked: false },
	{ keyword_id: 'k2', keyword: 'TypeScript', keywordChecked: true },
	{ keyword_id: 'k3', keyword: 'GraphQL', keywordChecked: false },
	{ keyword_id: 'k4', keyword: 'Next.js', keywordChecked: true },
];

const baseTopic = { keywords: sampleKeywords, topic_id: 't1' };

// Decorator that seeds the permissions store so the remove icon is visible
const withBrandCategoryPermissions: Decorator = (Story) => {
	useEffect(() => {
		useOptionsStore.setState({
			permissions: {
				brand_categories: { create: true, edit: true, delete: true, view: true },
			} as any,
		});
	}, []);
	return <Story />;
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={480}>
			<TopicKeywords kind='onboard' topic={baseTopic} categoryId='cat1' />
		</Frame>
	),
};

export const OnboardWithRemove: Story = {
	decorators: [withBrandCategoryPermissions],
	render: () => {
		const [keywords, setKeywords] = useState(sampleKeywords);
		const topic = { keywords, topic_id: 't1' };

		const handleRemove = (_catId: string, _topicId: string, keywordId: string) => {
			setKeywords((prev) => prev.filter((k) => k.keyword_id !== keywordId));
		};

		return (
			<Frame width={480}>
				<TopicKeywords
					kind='onboard'
					topic={topic}
					categoryId='cat1'
					onRemoveKeyword={handleRemove}
				/>
			</Frame>
		);
	},
};

export const ManageKind: Story = {
	render: () => (
		<Frame width={480}>
			<TopicKeywords kind='manage' topic={baseTopic} categoryId='cat1' />
		</Frame>
	),
};

export const PlacementKind: Story = {
	render: () => {
		const [keywords, setKeywords] = useState(sampleKeywords);
		const topic = { keywords, topic_id: 't1' };

		const handleToggle = (_catId: string, _topicId: string, keywordId: string) => {
			setKeywords((prev) =>
				prev.map((k) =>
					k.keyword_id === keywordId ? { ...k, keywordChecked: !k.keywordChecked } : k,
				),
			);
		};

		return (
			<Frame width={480}>
				<TopicKeywords
					kind='placement'
					topic={topic}
					categoryId='cat1'
					onToggleKeyword={handleToggle}
				/>
			</Frame>
		);
	},
};

export const EmptyState: Story = {
	render: () => (
		<Stack width={480}>
			<TopicKeywords
				kind='onboard'
				topic={{ keywords: [], topic_id: 't1' }}
				categoryId='cat1'
			/>
			<TopicKeywords
				kind='manage'
				topic={{ keywords: [], topic_id: 't2' }}
				categoryId='cat1'
			/>
			<TopicKeywords
				kind='placement'
				topic={{ keywords: [], topic_id: 't3' }}
				categoryId='cat1'
			/>
		</Stack>
	),
};

export const AllKinds: Story = {
	decorators: [withBrandCategoryPermissions],
	render: () => (
		<Stack gap='2rem' width={480}>
			<div>
				<p style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: 13 }}>
					kind = &quot;onboard&quot; (with remove)
				</p>
				<TopicKeywords
					kind='onboard'
					topic={baseTopic}
					categoryId='cat1'
					onRemoveKeyword={() => {}}
				/>
			</div>
			<div>
				<p style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: 13 }}>
					kind = &quot;manage&quot;
				</p>
				<TopicKeywords kind='manage' topic={baseTopic} categoryId='cat1' />
			</div>
			<div>
				<p style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: 13 }}>
					kind = &quot;placement&quot; (toggle buttons)
				</p>
				<TopicKeywords
					kind='placement'
					topic={baseTopic}
					categoryId='cat1'
					onToggleKeyword={() => {}}
				/>
			</div>
		</Stack>
	),
};
