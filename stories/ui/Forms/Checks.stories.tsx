import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';

const meta: Meta<typeof Checks> = {
	title: 'UI/Forms/Checks',
	component: Checks,
};

export default meta;
type Story = StoryObj<typeof Checks>;

const CheckboxDemo = () => {
	const [checked, setChecked] = useState(false);
	return (
		<Checks
			id='chk-default'
			label={`Checkbox (${checked ? 'checked' : 'unchecked'})`}
			checked={checked}
			onChange={() => setChecked(!checked)}
		/>
	);
};

export const Checkbox: Story = {
	render: () => <CheckboxDemo />,
};

const SwitchDemo = () => {
	const [checked, setChecked] = useState(false);
	return (
		<Checks
			id='chk-switch'
			type='switch'
			label={`Toggle (${checked ? 'on' : 'off'})`}
			checked={checked}
			onChange={() => setChecked(!checked)}
		/>
	);
};

export const Switch: Story = {
	render: () => <SwitchDemo />,
};

const RadioDemo = () => {
	const [selected, setSelected] = useState('option1');
	return (
		<div>
			{['option1', 'option2', 'option3'].map((opt) => (
				<Checks
					key={opt}
					id={`radio-${opt}`}
					type='radio'
					name='radio-group'
					label={opt}
					value={opt}
					checked={selected}
					onChange={() => setSelected(opt)}
				/>
			))}
		</div>
	);
};

export const Radio: Story = {
	render: () => <RadioDemo />,
};

const InlineDemo = () => {
	const [checked, setChecked] = useState<Record<string, boolean>>({
		'inline-1': false,
		'inline-2': true,
		'inline-3': false,
	});
	return (
		<ChecksGroup isInline>
			<Checks
				id='inline-1'
				label='One'
				checked={checked['inline-1']}
				onChange={() => setChecked((p) => ({ ...p, 'inline-1': !p['inline-1'] }))}
			/>
			<Checks
				id='inline-2'
				label='Two'
				checked={checked['inline-2']}
				onChange={() => setChecked((p) => ({ ...p, 'inline-2': !p['inline-2'] }))}
			/>
			<Checks id='inline-3' label='Three' disabled checked={false} onChange={() => {}} />
		</ChecksGroup>
	);
};

export const Inline: Story = {
	render: () => <InlineDemo />,
};

export const Disabled: Story = {
	render: () => (
		<div>
			<Checks
				id='dis-chk'
				label='Disabled checkbox'
				disabled
				checked={false}
				onChange={() => {}}
			/>
			<Checks
				id='dis-chk-checked'
				label='Disabled checked'
				disabled
				checked={true}
				onChange={() => {}}
			/>
			<Checks
				id='dis-switch'
				type='switch'
				label='Disabled switch'
				disabled
				checked={false}
				onChange={() => {}}
			/>
		</div>
	),
};
