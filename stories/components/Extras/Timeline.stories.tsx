import type { Meta, StoryObj } from '@storybook/react';
import Timeline, { TimelineItem } from '@components/extras/Timeline';
import { Frame } from '../../_utils';

const meta: Meta<typeof Timeline> = {
	title: 'Components/Extras/Timeline',
	component: Timeline,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {
	render: () => (
		<Frame width={480}>
			<Timeline>
				<TimelineItem label='10:00 AM' color='primary'>
					Project kickoff meeting
				</TimelineItem>
				<TimelineItem label='12:30 PM' color='success'>
					Design approved
				</TimelineItem>
				<TimelineItem label='3:00 PM' color='warning'>
					Review pending
				</TimelineItem>
				<TimelineItem label='5:00 PM' color='danger'>
					Deadline missed
				</TimelineItem>
			</Timeline>
		</Frame>
	),
};

export const AllColors: Story = {
	render: () => (
		<Frame width={480}>
			<Timeline>
				<TimelineItem label='Primary' color='primary'>
					Primary color item
				</TimelineItem>
				<TimelineItem label='Secondary' color='secondary'>
					Secondary color item
				</TimelineItem>
				<TimelineItem label='Success' color='success'>
					Success color item
				</TimelineItem>
				<TimelineItem label='Info' color='info'>
					Info color item
				</TimelineItem>
				<TimelineItem label='Warning' color='warning'>
					Warning color item
				</TimelineItem>
				<TimelineItem label='Danger' color='danger'>
					Danger color item
				</TimelineItem>
			</Timeline>
		</Frame>
	),
};

export const LongLabels: Story = {
	render: () => (
		<Frame width={480}>
			<Timeline>
				<TimelineItem label='Monday 10 January 2025' color='primary'>
					Event with a very long label — truncated with tooltip on hover
				</TimelineItem>
				<TimelineItem label='Tuesday 11 January 2025' color='success'>
					Another long-label entry
				</TimelineItem>
			</Timeline>
		</Frame>
	),
};

export const WithRichContent: Story = {
	render: () => (
		<Frame width={480}>
			<Timeline>
				<TimelineItem label='Jan 1' color='primary'>
					<strong>New Year</strong>
					<br />
					<span style={{ fontSize: 13, opacity: 0.7 }}>Celebration begins</span>
				</TimelineItem>
				<TimelineItem label='Jan 15' color='info'>
					<strong>Sprint start</strong>
					<br />
					<span style={{ fontSize: 13, opacity: 0.7 }}>Team capacity: 40 points</span>
				</TimelineItem>
				<TimelineItem label='Jan 30' color='success'>
					<strong>Sprint complete</strong>
					<br />
					<span style={{ fontSize: 13, opacity: 0.7 }}>Delivered 38 points</span>
				</TimelineItem>
			</Timeline>
		</Frame>
	),
};
