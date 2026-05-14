import React from 'react';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Checks from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';

interface IPlatformConfig {
	adAspectRatio: string;
	muteOnStart: boolean;
	duration: boolean;
}

interface ControlsSectionProps {
	platformKey: string;
	videoAdsType: 'stream' | 'feed';
	platformValues: IPlatformConfig;
	onAspectRatioChange: (value: string) => void;
	onMuteChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onDurationChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	disabled?: boolean;
	isGlobal?: boolean;
}

const WEB_MUTED_PLATFORMS = ['web', 'mobileweb'];

const ControlsSection: React.FC<ControlsSectionProps> = ({
	platformKey,
	videoAdsType,
	platformValues,
	onAspectRatioChange,
	onMuteChange,
	onDurationChange,
	disabled = false,
	isGlobal = false,
}) => {
	const platform = platformKey.split('.')[0];
	const isMuteDisabledForPlatform = !isGlobal && WEB_MUTED_PLATFORMS.includes(platform);
	const muteTooltip = isGlobal
		? 'Start playback muted. This setting is disabled on Web and Mobile Web, where ads always start muted.'
		: 'Start playback with ad muted';

	return (
		<div className='d-flex flex-column gap-4'>
			{/* <hr className='my-0 text-gray-500' /> */}

			<div>
				<span className='fw-semibold text-gray-900 h6 fs-14px'>Controls</span>
			</div>

			{/* Ad Aspect Ratio */}
			<div>
				<p className='fw-medium text-gray-600 mb-3'>Ad Aspect Ratio</p>
				<div className='d-flex align-items-center gap-4'>
					<Checks
						type='radio'
						id={`${platformKey}.${videoAdsType}.aspectRatioAll`}
						value='allow_all'
						name={`${platformKey}.${videoAdsType}.adAspectRatio`}
						label='Allow all aspect ratios'
						onChange={() => onAspectRatioChange('allow_all')}
						checked={platformValues.adAspectRatio}
						size='md'
						disabled={disabled}
						isInline
					/>

					<Checks
						type='radio'
						id={`${platformKey}.${videoAdsType}.aspectRatioMatch`}
						value='match_player'
						name={`${platformKey}.${videoAdsType}.adAspectRatio`}
						label='Match video player ratio'
						onChange={() => onAspectRatioChange('match_player')}
						checked={platformValues.adAspectRatio}
						size='md'
						disabled={disabled}
						isInline
					/>
				</div>
			</div>

			{/* Ad Player Behavior */}
			<div>
				<p className='fw-medium text-gray-600 mb-3'>Ad Player Behavior</p>
				<div className='d-flex justify-content-between align-items-center p-4 border rounded-2'>
					<div className='d-flex align-items-center gap-1'>
						<span className='fw-semibold text-gray-900'>Mute on Start</span>
						<Tooltips placement='right' className='mx-2' title={muteTooltip}>
							<Icon icon='InfoOutline' className='fs-5 text-gray-600' />
						</Tooltips>
					</div>
					<FormGroup id={`${platformKey}.${videoAdsType}.muteOnStart`}>
						<Checks
							type='switch'
							id={`${platformKey}.${videoAdsType}.muteOnStart`}
							name={`${platformKey}.muteOnStart`}
							className='w-36px h-20px'
							onChange={onMuteChange}
							checked={platformValues.muteOnStart}
							disabled={disabled || isMuteDisabledForPlatform}
						/>
					</FormGroup>
				</div>
			</div>

			{/* Ad Display */}
			<div>
				<p className='fw-medium text-gray-600 mb-3'>Ad Display</p>
				<div className='d-flex justify-content-between align-items-center p-4 border rounded-2'>
					<div className='d-flex align-items-center gap-1'>
						<span className='fw-semibold text-gray-900'>Duration</span>
						<Tooltips
							placement='right'
							className='mx-2'
							title='How long the ad lasts until auto-playing the next video, unless loop is enabled'>
							<Icon icon='InfoOutline' className='fs-5 text-gray-600' />
						</Tooltips>
					</div>
					<FormGroup id={`${platformKey}.${videoAdsType}.duration`}>
						<Checks
							type='switch'
							id={`${platformKey}.${videoAdsType}.duration`}
							name={`${platformKey}.duration`}
							className='w-36px h-20px'
							onChange={onDurationChange}
							checked={platformValues.duration}
							disabled={disabled}
						/>
					</FormGroup>
				</div>
			</div>
		</div>
	);
};

export default ControlsSection;
