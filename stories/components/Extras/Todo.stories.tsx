import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Todo, { ITodoListItem } from '@components/extras/Todo';
import { Frame } from '../../_utils';

const meta: Meta<typeof Todo> = {
	title: 'Components/Extras/Todo',
	component: Todo,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Todo>;

const sampleList: ITodoListItem[] = [
	{
		id: 1,
		status: false,
		title: 'Set up project repo',
		date: new Date('2025-01-01'),
		badge: { text: 'Dev', color: 'primary' },
	},
	{
		id: 2,
		status: true,
		title: 'Design review completed',
		date: new Date('2025-01-05'),
		badge: { text: 'Design', color: 'info' },
	},
	{
		id: 3,
		status: false,
		title: 'Write unit tests',
		date: new Date('2025-01-10'),
		badge: { text: 'QA', color: 'warning' },
	},
	{
		id: 4,
		status: false,
		title: 'Deploy to staging',
		date: new Date('2025-01-15'),
		badge: { text: 'Ops', color: 'danger' },
	},
];

export const Default: Story = {
	render: () => {
		const [list, setList] = useState<ITodoListItem[]>(sampleList);
		return (
			<Frame width={520}>
				<Todo list={list} setList={setList} />
			</Frame>
		);
	},
};

export const AllCompleted: Story = {
	render: () => {
		const completedList: ITodoListItem[] = sampleList.map((item) => ({
			...item,
			status: true,
		}));
		const [list, setList] = useState<ITodoListItem[]>(completedList);
		return (
			<Frame width={520}>
				<Todo list={list} setList={setList} />
			</Frame>
		);
	},
};

export const NoBadges: Story = {
	render: () => {
		const plainList: ITodoListItem[] = [
			{ id: 1, status: false, title: 'Task one' },
			{ id: 2, status: true, title: 'Task two (done)' },
			{ id: 3, status: false, title: 'Task three' },
		];
		const [list, setList] = useState<ITodoListItem[]>(plainList);
		return (
			<Frame width={520}>
				<Todo list={list} setList={setList} />
			</Frame>
		);
	},
};

export const SingleItem: Story = {
	render: () => {
		const [list, setList] = useState<ITodoListItem[]>([
			{
				id: 1,
				status: false,
				title: 'Only one task',
				badge: { text: 'Urgent', color: 'danger' },
			},
		]);
		return (
			<Frame width={520}>
				<Todo list={list} setList={setList} />
			</Frame>
		);
	},
};
