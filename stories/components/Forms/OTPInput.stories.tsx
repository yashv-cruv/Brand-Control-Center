import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { OTPInputComponent } from '@components/forms/OTPInput';

const meta: Meta<typeof OTPInputComponent> = {
	title: 'Components/Forms/OTPInput',
	component: OTPInputComponent,
};

export default meta;
type Story = StoryObj<typeof OTPInputComponent>;

const inputStyle = {
	width: '48px',
	height: '48px',
	margin: '0 6px',
	fontSize: '20px',
	textAlign: 'center' as const,
	border: '1px solid #dee2e6',
	borderRadius: '8px',
	outline: 'none',
	caretColor: 'transparent',
};

const OTPDemo = ({
	length = 6,
	isNumberInput = true,
}: {
	length?: number;
	isNumberInput?: boolean;
}) => {
	const [otp, setOtp] = useState('');
	return (
		<div>
			<OTPInputComponent
				length={length}
				isNumberInput={isNumberInput}
				onChangeOTP={setOtp}
				autoFocus
				inputStyle={inputStyle}
				style={{ display: 'flex', alignItems: 'center' }}
			/>
			<p style={{ marginTop: '1rem', color: '#6c757d', fontSize: 14 }}>
				OTP entered: <strong>{otp || '—'}</strong>
			</p>
		</div>
	);
};

export const Default: Story = {
	render: () => <OTPDemo />,
};

export const FourDigit: Story = {
	render: () => <OTPDemo length={4} />,
};

export const AlphaNumeric: Story = {
	render: () => <OTPDemo length={6} isNumberInput={false} />,
};
