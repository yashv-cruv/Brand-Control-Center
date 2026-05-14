import type { Meta, StoryObj } from '@storybook/react';
import PlayerControls from '@common/partial/Settings/PlayerControls';

const meta: Meta<typeof PlayerControls> = {
	title: 'Components/Feature/Settings/PlayerControls',
	component: PlayerControls,
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
	},
};

export default meta;
type Story = StoryObj<typeof PlayerControls>;

const mobileMock = {
	video_aspect_ratio: 'portrait',
	video_autoplay__type: '1',
	video_autoplay__auto_play_after: 2,
	is_start_with_sound: false,
	feed_video_play__type: 'video_loop',
	feed_video_play__repeat_video: true,
	feed_video_play__swipe_after: 5,
	tap_behavior: '1',
	share_transcript_enabled: false,
	playback_speed_enabled: true,
	resume_playback_from: '0',
};

const webMock = {
	...mobileMock,
	is_start_with_sound: false,
};

const noopSave = () => Promise.resolve();

export const MobileDefaults: Story = {
	args: {
		mobile: mobileMock,
		web: webMock,
		reactionType: 'spark',
		onSaveSuccess: noopSave,
	},
};

export const ReactionTypeLike: Story = {
	args: {
		...MobileDefaults.args,
		reactionType: 'like',
	},
};

export const ReactionTypeThumbsUp: Story = {
	args: {
		...MobileDefaults.args,
		reactionType: 'thumbs_up',
	},
};

export const AutoplayNever: Story = {
	args: {
		...MobileDefaults.args,
		mobile: { ...mobileMock, video_autoplay__type: '2' },
	},
};

export const AutoplayCustom: Story = {
	args: {
		...MobileDefaults.args,
		mobile: { ...mobileMock, video_autoplay__type: '3', video_autoplay__auto_play_after: 3 },
	},
};
