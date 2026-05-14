import type { Meta, StoryObj } from '@storybook/react';
import CopyToClipboard from '@components/CopyToClipboard';
import { Stack } from '../../_utils';

const meta: Meta<typeof CopyToClipboard> = {
	title: 'Components/Common/CopyToClipboard',
	component: CopyToClipboard,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CopyToClipboard>;

export const Default: Story = {
	render: () => (
		<CopyToClipboard code={`<script src="https://cdn.example.com/sdk.js"></script>`} />
	),
};

export const MultiLineCode: Story = {
	render: () => (
		<CopyToClipboard
			code={`import { GenuinSDK } from '@genuin/sdk';

const sdk = new GenuinSDK({
  apiKey: 'your-api-key',
  communityId: 'your-community-id',
});

sdk.init();`}
		/>
	),
};

export const AllVariants: Story = {
	render: () => (
		<Stack gap='1rem'>
			<CopyToClipboard code={`npm install @genuin/sdk`} />
			<CopyToClipboard
				code={`const embed = new GenuinEmbed({ container: '#genuin-widget' });
embed.render();`}
			/>
		</Stack>
	),
};
