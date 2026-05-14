'use client';

import React from 'react';
import classNames from 'classnames';
import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import { ScanFrameIcon } from '@assets/icons/AdMockupIcons';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import AdEvents from './AdEvents';
import ControlsSection from './ControlsSection';
import { IPlacementItem } from './AdPlacementFilter';

export interface IInStreamConfig {
	isActive: boolean;
	startContentVideo: string;
	repeatFrequency: string;
	muteOnStart: boolean;
	allowSkip: boolean;
	preRoll: boolean;
	midRoll: boolean;
	postRoll: boolean;
	adAspectRatio: 'allow_all' | 'match_player';
	adEvent: 'card_fullscreen' | 'fullscreen';
	duration?: boolean;
}

export const defaultInStreamConfig: IInStreamConfig = {
	isActive: true,
	startContentVideo: '2',
	repeatFrequency: '2',
	muteOnStart: false,
	allowSkip: false,
	preRoll: true,
	midRoll: true,
	postRoll: true,
	adAspectRatio: 'allow_all',
	adEvent: 'card_fullscreen',
	duration: false,
};

const SLOT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({
	value: String(n),
	label: String(n),
}));

type RollPosition = 'pre' | 'mid' | 'post';

const ROLL_COLOR: Record<RollPosition, string> = {
	pre: '#22c55e',
	mid: '#f59e0b',
	post: '#ef4444',
};

/** Small video-player thumbnail with a coloured stripe marking the ad position on the seek bar */
const RollMockup: React.FC<{ position: RollPosition }> = ({ position }) => {
	const color = ROLL_COLOR[position];

	// How much of the seek bar is "played" when the ad fires
	let playedPct = 0;
	if (position === 'mid') playedPct = 50;
	else if (position === 'post') playedPct = 100;

	return (
		<div
			className='position-relative overflow-hidden flex-shrink-0'
			style={{
				width: 56,
				height: 96,
				borderRadius: 4,
				border: '1px solid #d1d5db',
				backgroundColor: '#111827',
				boxShadow: '0 1px 2px rgba(0,0,0,.15)',
			}}>
			{/* AD badge */}
			<div
				className='position-absolute'
				style={{
					top: 4,
					left: 4,
					backgroundColor: 'rgba(255,255,255,0.15)',
					borderRadius: 2,
					padding: '1px 4px',
				}}>
				<span style={{ fontSize: 5, color: '#fff', fontWeight: 700 }}>AD</span>
			</div>

			{/* Centre scan icon */}
			<div
				className='position-absolute d-flex align-items-center justify-content-center'
				style={{ top: 0, left: 0, right: 0, bottom: 20 }}>
				<ScanFrameIcon />
			</div>

			{/* Seek-bar area */}
			<div
				className='position-absolute d-flex align-items-center'
				style={{
					bottom: 0,
					left: 0,
					right: 0,
					height: 20,
					backgroundColor: '#1f2937',
					padding: '0 5px',
				}}>
				{/* Full track */}
				<div
					className='position-relative flex-fill overflow-hidden'
					style={{
						height: 3,
						backgroundColor: '#374151',
						borderRadius: 2,
					}}>
					{/* Played portion */}
					{playedPct > 0 && (
						<div
							className='position-absolute top-0 start-0 bottom-0'
							style={{
								width: `${playedPct}%`,
								backgroundColor: 'rgba(255,255,255,0.3)',
							}}
						/>
					)}
					{/* Coloured position stripe */}
					<div
						className='position-absolute top-0 bottom-0'
						style={{
							...(position === 'post' ? { right: 0 } : { left: `${playedPct}%` }),
							width: 3,
							backgroundColor: color,
							borderRadius: 1,
						}}
					/>
				</div>
			</div>
		</div>
	);
};

const ROLL_CARDS: Array<{
	key: keyof Pick<IInStreamConfig, 'preRoll' | 'midRoll' | 'postRoll'>;
	position: RollPosition;
	label: string;
	desc: string;
}> = [
	{ key: 'preRoll', position: 'pre', label: 'Pre-roll', desc: 'Plays before content starts.' },
	{ key: 'midRoll', position: 'mid', label: 'Mid-roll', desc: 'Interrupts at mid-point.' },
	{ key: 'postRoll', position: 'post', label: 'Post-roll', desc: 'Plays after content ends.' },
];

interface InStreamAdsProps {
	fieldName: string;
	disabled?: boolean;
	setShowRollError?: (val: boolean) => void;
	placements?: IPlacementItem[];
	isGlobal?: boolean;
}

const InStreamAds: React.FC<InStreamAdsProps> = ({
	fieldName,
	disabled: disabledProp = false,
	setShowRollError,
	placements = [],
	isGlobal = false,
}) => {
	const { values, setFieldValue } = useFormikContext<any>();
	const config: IInStreamConfig = getIn(values, fieldName) ?? defaultInStreamConfig;

	const disabled = disabledProp || !config.isActive;
	const placementsWithConfigIssue = placements.filter((p) => p.has_timed_autoplay);

	const set = <K extends keyof IInStreamConfig>(key: K, value: IInStreamConfig[K]) => {
		setFieldValue(`${fieldName}.${key}`, value);
	};

	return (
		<div className='border rounded-2'>
			<div className='d-flex align-items-center justify-content-between p-3 border-bottom'>
				<div className='d-flex flex-column'>
					<p className='fs-16px fw-semibold m-0'>In-Stream Ads</p>
					<span>
						Video ads that can appear before, in-between or at the end of content video
					</span>
				</div>
				<Checks
					type='switch'
					className='w-36px h-20px'
					checked={config.isActive}
					disabled={disabledProp}
					onChange={() => set('isActive', !config.isActive)}
				/>
			</div>
			{config.isActive && (
				<>
					<div className='p-3 border-bottom'>
						<div className='row g-4'>
							<div className='col-6'>
								<p className={classNames('form-label', { 'opacity-75': disabled })}>
									Start Content Video
								</p>
								<CustomSelect
									options={SLOT_OPTIONS}
									placeholder='Select'
									value={config.startContentVideo}
									onChange={(value) => set('startContentVideo', value as string)}
									showSelected
									height='38'
									disabled={disabled}
								/>
							</div>

							<div className='col-6'>
								<p className={classNames('form-label', { 'opacity-75': disabled })}>
									Repeat Frequency
								</p>
								<CustomSelect
									options={SLOT_OPTIONS}
									placeholder='Select'
									value={config.repeatFrequency}
									onChange={(value) => set('repeatFrequency', value as string)}
									showSelected
									height='38'
									disabled={disabled}
								/>
							</div>
							{/* Ad Events */}
							<div className='col-12'>
								<AdEvents
									fieldName={fieldName}
									type='stream'
									value={config.adEvent}
									onChange={(value) => set('adEvent', value)}
									disabled={disabled}
								/>
							</div>
							<div className='col-12'>
								<p className={classNames('form-label', { 'opacity-75': disabled })}>
									Ad Types
								</p>
								<div className='d-flex flex-column gap-2'>
									{ROLL_CARDS.map(({ key, position, label, desc }) => {
										return (
											<div
												key={key}
												className={classNames('border rounded-2 bg-white', {
													'opacity-50': disabled,
												})}
												style={{ padding: '10px 12px' }}>
												<div className='d-flex align-items-center gap-3'>
													<RollMockup position={position} />
													<div className='flex-fill overflow-hidden'>
														<div className='fw-semibold text-gray-900 fs-14px'>
															{label}
														</div>
														<div className='d-flex align-items-center gap-2 mt-1'>
															<span
																style={{
																	width: 8,
																	height: 8,
																	borderRadius: 2,
																	backgroundColor:
																		ROLL_COLOR[position],
																}}
															/>
															<span className='text-muted small'>
																{desc}
															</span>
														</div>
													</div>
													<Checks
														type='switch'
														className='w-36px h-20px flex-shrink-0'
														checked={config[key] as boolean}
														disabled={disabled}
														onChange={() => {
															const newValue = !config[key];

															set(key, newValue);

															// updated state
															const updatedConfig = {
																...config,
																[key]: newValue,
															};

															const hasAtLeastOne =
																updatedConfig.preRoll ||
																updatedConfig.midRoll ||
																updatedConfig.postRoll;

															// Set error
															setFieldValue(
																`${fieldName}.rollError`,
																hasAtLeastOne
																	? ''
																	: 'At least one ad type (Pre-roll, Mid-roll, or Post-roll) must be enabled to save this configuration.',
															);

															// notify parent to show error if all rolls are disabled
															setShowRollError?.(!hasAtLeastOne);
														}}
													/>
												</div>
											</div>
										);
									})}
								</div>
							</div>
							<div className='col-12 mt-3'>
								{getIn(values, `${fieldName}.rollError`) && (
									<div className='text-danger small'>
										{getIn(values, `${fieldName}.rollError`)}
									</div>
								)}
							</div>
							{placementsWithConfigIssue.length > 0 && (
								<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small width-fit-content'>
									<div className='d-flex gap-2 fw-medium '>
										<div className='flex-shrink-0'>
											<Icon icon='Info' color='warning' size='lg' />
										</div>
										For autoplay-enabled placements, videos containing ads will
										play as full video regardless of autoplay duration.
									</div>
								</Alert>
							)}
						</div>
					</div>
					<div className='p-3'>
						<div className='row g-3'>
							<ControlsSection
								platformKey={fieldName}
								videoAdsType='stream'
								platformValues={{
									adAspectRatio: config.adAspectRatio,
									muteOnStart: config.muteOnStart,
									duration: config.duration ?? false,
								}}
								onAspectRatioChange={(value) =>
									set('adAspectRatio', value as 'allow_all' | 'match_player')
								}
								onMuteChange={(e) => set('muteOnStart', e.target.checked)}
								onDurationChange={(e) => set('duration', e.target.checked)}
								disabled={disabled}
								isGlobal={isGlobal}
							/>
						</div>
					</div>
				</>
			)}
		</div>
	);
};

export default InStreamAds;
