import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AudioPlayer } from '@components/AudioPlayer';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof AudioPlayer> = {
	title: 'Components/Common/AudioPlayer',
	component: AudioPlayer,
};
export default meta;
type Story = StoryObj<typeof AudioPlayer>;

const toggle = (setPlayingId: (id: string) => void, playingId: string) => (id: string) =>
	setPlayingId(playingId === id ? '' : id);

export const Default: Story = {
	render: () => {
		const [playingId, setPlayingId] = useState('');
		return (
			<Frame>
				<AudioPlayer
					audioId='audio-1'
					url='https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
					comment={null}
					isPlaying={playingId === 'audio-1'}
					onPlay={toggle(setPlayingId, playingId)}
				/>
			</Frame>
		);
	},
};

export const TextToSpeech: Story = {
	render: () => {
		const [playingId, setPlayingId] = useState('');
		return (
			<Frame>
				<AudioPlayer
					audioId='tts-1'
					url={null}
					audioText='This is a text to speech demo using the browser speech synthesis API.'
					comment={null}
					isPlaying={playingId === 'tts-1'}
					onPlay={toggle(setPlayingId, playingId)}
				/>
			</Frame>
		);
	},
};

export const MultiplePlayers: Story = {
	render: () => {
		const [playingId, setPlayingId] = useState('');
		const players = [
			{
				id: 'p1',
				url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
				label: 'Track 1',
			},
			{
				id: 'p2',
				url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
				label: 'Track 2',
			},
			{
				id: 'p3',
				url: null,
				audioText: 'Voice note: meeting at 3pm today.',
				label: 'Voice Note',
			},
		];
		return (
			<Stack gap='0.75rem'>
				{players.map((p) => (
					<div key={p.id}>
						<small
							style={{
								fontSize: 12,
								opacity: 0.6,
								display: 'block',
								marginBottom: 4,
							}}>
							{p.label}
						</small>
						<AudioPlayer
							audioId={p.id}
							url={p.url ?? null}
							audioText={p.audioText}
							comment={null}
							isPlaying={playingId === p.id}
							onPlay={toggle(setPlayingId, playingId)}
						/>
					</div>
				))}
			</Stack>
		);
	},
};
