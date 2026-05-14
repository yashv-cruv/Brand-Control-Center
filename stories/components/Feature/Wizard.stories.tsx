import type { Meta, StoryObj } from '@storybook/react';
import Wizard, { WizardItem } from '@components/Wizard';

const meta: Meta<typeof Wizard> = {
	title: 'Components/Feature/Wizard',
	component: Wizard,
};
export default meta;
type Story = StoryObj<typeof Wizard>;

export const Default: Story = {
	render: () => (
		<div style={{ width: 600 }}>
			<Wizard
				onSubmit={(e: { preventDefault(): void }) => {
					e.preventDefault();
					alert('Submitted!');
				}}>
				<WizardItem id='step1' title='Account Info'>
					<h5>Step 1 — Account Info</h5>
					<p>Enter your name and email to get started.</p>
				</WizardItem>
				<WizardItem id='step2' title='Brand Details'>
					<h5>Step 2 — Brand Details</h5>
					<p>Tell us about your brand.</p>
				</WizardItem>
				<WizardItem id='step3' title='Confirm'>
					<h5>Step 3 — Confirm</h5>
					<p>Review your details and submit.</p>
				</WizardItem>
			</Wizard>
		</div>
	),
};

export const WithHeader: Story = {
	render: () => (
		<div style={{ width: 600 }}>
			<Wizard
				isHeader
				onSubmit={(e: { preventDefault(): void }) => {
					e.preventDefault();
					alert('Submitted!');
				}}>
				<WizardItem id='step1' title='Personal Info'>
					<h5>Personal Info</h5>
					<p>Fill in your personal details.</p>
				</WizardItem>
				<WizardItem id='step2' title='Preferences'>
					<h5>Preferences</h5>
					<p>Choose your notification and display preferences.</p>
				</WizardItem>
				<WizardItem id='step3' title='Review'>
					<h5>Review</h5>
					<p>Everything looks good? Click Submit.</p>
				</WizardItem>
			</Wizard>
		</div>
	),
};

export const WithHeaderButtons: Story = {
	render: () => (
		<div style={{ width: 600 }}>
			<Wizard
				isHeader='withButton'
				color='success'
				onSubmit={(e: { preventDefault(): void }) => {
					e.preventDefault();
					alert('Done!');
				}}>
				<WizardItem id='step1' title='Upload File'>
					<h5>Upload File</h5>
					<p>Choose a CSV or JSON file to import.</p>
				</WizardItem>
				<WizardItem id='step2' title='Map Fields'>
					<h5>Map Fields</h5>
					<p>Map your file columns to the required fields.</p>
				</WizardItem>
				<WizardItem id='step3' title='Import'>
					<h5>Import</h5>
					<p>Click Submit to start the import process.</p>
				</WizardItem>
			</Wizard>
		</div>
	),
};

export const TwoSteps: Story = {
	render: () => (
		<div style={{ width: 500 }}>
			<Wizard
				onSubmit={(e: { preventDefault(): void }) => {
					e.preventDefault();
					alert('Done!');
				}}>
				<WizardItem id='step1' title='Setup'>
					<h5>Setup</h5>
					<p>Configure your initial settings.</p>
				</WizardItem>
				<WizardItem id='step2' title='Finish'>
					<h5>Finish</h5>
					<p>You're all set!</p>
				</WizardItem>
			</Wizard>
		</div>
	),
};
