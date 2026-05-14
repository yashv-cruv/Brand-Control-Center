import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DraggableList } from '@components/DraggableList';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof DraggableList> = {
	title: 'Components/Common/DraggableList',
	component: DraggableList,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof DraggableList>;

type Item = { id: string; label: string; color: string };

const initialItems: Item[] = [
	{ id: '1', label: 'Item One', color: 'var(--bs-primary)' },
	{ id: '2', label: 'Item Two', color: 'var(--bs-success)' },
	{ id: '3', label: 'Item Three', color: 'var(--bs-warning)' },
	{ id: '4', label: 'Item Four', color: 'var(--bs-danger)' },
	{ id: '5', label: 'Item Five', color: 'var(--bs-info)' },
];

export const Default: Story = {
	render: () => {
		const [items, setItems] = useState<Item[]>(initialItems);
		return (
			<Frame width={360}>
				<DraggableList
					items={items}
					onChange={setItems}
					getId={(item) => item.id}
					renderItem={(item, _, isDragging) => (
						<div
							style={{
								padding: '12px 16px',
								marginBottom: 8,
								borderRadius: 8,
								background: isDragging ? '#f0f4ff' : '#f8f9fa',
								border: `1px solid ${isDragging ? 'var(--bs-primary)' : '#dee2e6'}`,
								display: 'flex',
								alignItems: 'center',
								gap: 12,
								cursor: 'grab',
								boxShadow: isDragging ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
							}}>
							<div
								style={{
									width: 8,
									height: 8,
									borderRadius: '50%',
									background: item.color,
								}}
							/>
							{item.label}
						</div>
					)}
				/>
			</Frame>
		);
	},
};

export const WithOrder: Story = {
	render: () => {
		const [items, setItems] = useState<Item[]>(initialItems);
		return (
			<Frame width={360}>
				<DraggableList
					items={items}
					onChange={setItems}
					getId={(item) => item.id}
					renderItem={(item, index) => (
						<div
							style={{
								padding: '10px 16px',
								marginBottom: 8,
								borderRadius: 8,
								background: '#fff',
								border: '1px solid #dee2e6',
								display: 'flex',
								alignItems: 'center',
								gap: 12,
								cursor: 'grab',
							}}>
							<span style={{ fontSize: 12, color: '#aaa', width: 20 }}>
								{index + 1}.
							</span>
							{item.label}
						</div>
					)}
				/>
				<small style={{ fontSize: 12, opacity: 0.6, marginTop: 8, display: 'block' }}>
					Order: {items.map((i) => i.label).join(' → ')}
				</small>
			</Frame>
		);
	},
};

export const SimpleStrings: Story = {
	render: () => {
		const [items, setItems] = useState(['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry']);
		return (
			<Frame width={300}>
				<DraggableList
					items={items}
					onChange={setItems}
					renderItem={(item) => (
						<div
							style={{
								padding: '10px 14px',
								marginBottom: 6,
								borderRadius: 6,
								background: '#f8f9fa',
								border: '1px solid #dee2e6',
								cursor: 'grab',
							}}>
							{item}
						</div>
					)}
				/>
			</Frame>
		);
	},
};
