import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ControlsSection from '@common/partial/Settings/AdConfiguration/ControlsSection';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof ControlsSection> = {
	title: 'Components/Feature/Settings/ControlsSection',
	component: ControlsSection,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ControlsSection>;

const Demo = ({
	platformKey,
	videoAdsType,
	isGlobal,
	disabled,
}: {
	platformKey: string;
	videoAdsType: 'stream' | 'feed';
	isGlobal?: boolean;
	disabled?: boolean;
}) => {
	const [values, setValues] = useState({
		adAspectRatio: 'allow_all',
		muteOnStart: false,
		duration: false,
	});
	return (
		<Frame width={520}>
			<ControlsSection
				platformKey={platformKey}
				videoAdsType={videoAdsType}
				platformValues={values}
				onAspectRatioChange={(v) => setValues((prev) => ({ ...prev, adAspectRatio: v }))}
				onMuteChange={(e) =>
					setValues((prev) => ({ ...prev, muteOnStart: e.target.checked }))
				}
				onDurationChange={(e) =>
					setValues((prev) => ({ ...prev, duration: e.target.checked }))
				}
				isGlobal={isGlobal}
				disabled={disabled}
			/>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo platformKey='ios' videoAdsType='stream' />,
};

export const FeedType: Story = {
	render: () => <Demo platformKey='ios' videoAdsType='feed' />,
};

export const WebPlatform: Story = {
	render: () => <Demo platformKey='web' videoAdsType='stream' />,
};

export const MobileWebPlatform: Story = {
	render: () => <Demo platformKey='mobileweb' videoAdsType='stream' />,
};

export const GlobalMode: Story = {
	render: () => <Demo platformKey='global' videoAdsType='stream' isGlobal />,
};

export const MatchPlayerRatio: Story = {
	render: () => {
		const [values, setValues] = useState({
			adAspectRatio: 'match_player',
			muteOnStart: true,
			duration: true,
		});
		return (
			<Frame width={520}>
				<ControlsSection
					platformKey='ios'
					videoAdsType='stream'
					platformValues={values}
					onAspectRatioChange={(v) =>
						setValues((prev) => ({ ...prev, adAspectRatio: v }))
					}
					onMuteChange={(e) =>
						setValues((prev) => ({ ...prev, muteOnStart: e.target.checked }))
					}
					onDurationChange={(e) =>
						setValues((prev) => ({ ...prev, duration: e.target.checked }))
					}
				/>
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => <Demo platformKey='ios' videoAdsType='stream' disabled />,
};
