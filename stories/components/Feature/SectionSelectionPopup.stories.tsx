import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SectionSelectionPopup, { Section } from '@components/email/SectionSelectionPopup';

const meta: Meta<typeof SectionSelectionPopup> = {
	title: 'Components/Feature/SectionSelectionPopup',
	component: SectionSelectionPopup,
};
export default meta;
type Story = StoryObj<typeof SectionSelectionPopup>;

const Demo = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [selected, setSelected] = useState<Section | null>(null);

	return (
		<div>
			<button className='btn btn-primary' onClick={() => setIsOpen(true)}>
				Open Section Picker
			</button>
			{selected && (
				<p className='mt-3 text-muted small'>
					Selected: <strong>{selected.name}</strong>
				</p>
			)}
			<SectionSelectionPopup
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
				onSelectSection={(section) => {
					setSelected(section);
					setIsOpen(false);
				}}
			/>
		</div>
	);
};

export const Default: Story = {
	render: () => <Demo />,
};

export const OpenByDefault: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(true);
		const [selected, setSelected] = useState<Section | null>(null);
		return (
			<div>
				<button className='btn btn-primary' onClick={() => setIsOpen(true)}>
					{selected ? 'Reopen' : 'Open Section Picker'}
				</button>
				{selected && (
					<p className='mt-3 text-muted small'>
						Selected: <strong>{selected.name}</strong>
					</p>
				)}
				<SectionSelectionPopup
					isOpen={isOpen}
					onClose={() => setIsOpen(false)}
					onSelectSection={(section) => {
						setSelected(section);
						setIsOpen(false);
					}}
				/>
			</div>
		);
	},
};
