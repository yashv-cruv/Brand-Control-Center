'use client';

import React from 'react';
import classNames from 'classnames';
import { getIn, useFormikContext } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import { DraggableList } from '@components/DraggableList';
import { PlayIcon, HeartIcon, ChatIcon } from '@assets/icons/AdMockupIcons';
import AdEvents from './AdEvents';
import ControlsSection from './ControlsSection';

export interface IHouseInstreamConfig {
	instreamEnabled: boolean;
	preRoll: boolean;
	midRoll: boolean;
	postRoll: boolean;
}

export interface IAdPriority {
	// matches API "type" field exactly
	id: 'sponsored_post' | 'video_ad' | 'display_ad' | 'native_ad' | 'house';
	label: string;
	group: string;
	visual: 'sponsored' | 'prog-video' | 'prog-native' | 'prog-display';
	desc: string;
	enabled: boolean;
	/** Only present on the house item */
	instreamConfig?: IHouseInstreamConfig;
}

export interface IInFeedConfig {
	isActive: boolean;
	startSlot: string;
	repeatFrequency: string;
	muteOnStart: boolean;
	allowSkip: boolean;
	priorities: IAdPriority[];
	adAspectRatio: 'allow_all' | 'match_player';
	adEvent: 'card_fullscreen' | 'fullscreen';
	duration?: boolean;
}

const DEFAULT_PRIORITIES: IAdPriority[] = [
	{
		id: 'sponsored_post',
		label: 'Sponsored Post',
		group: 'Sponsored',
		visual: 'sponsored',
		desc: 'Direct sold sponsored content. Displays standard interaction UX',
		enabled: true,
	},
	{
		id: 'video_ad',
		label: 'Video Ads',
		group: 'Programmatic',
		visual: 'prog-video',
		desc: 'Programmatically sourced video ads. No interaction UX',
		enabled: true,
	},
	{
		id: 'native_ad',
		label: 'Native Ads',
		group: 'Programmatic',
		visual: 'prog-native',
		desc: 'Programmatically sourced display ads with native design',
		enabled: true,
	},
	{
		id: 'display_ad',
		label: 'Display Cards',
		group: 'Programmatic',
		visual: 'prog-display',
		desc: 'Programmatically sourced display ads',
		enabled: true,
	},
];

const HOUSE_PRIORITY: IAdPriority = {
	id: 'house',
	label: 'House (Fallback Content)',
	group: 'Fallback',
	visual: 'sponsored',
	desc: 'Plays when ad inventory is empty.',
	enabled: true,
	instreamConfig: { instreamEnabled: false, preRoll: false, midRoll: false, postRoll: false },
};

export const defaultInFeedConfig: IInFeedConfig = {
	isActive: true,
	startSlot: '2',
	repeatFrequency: '2',
	muteOnStart: true,
	allowSkip: true,
	priorities: [...DEFAULT_PRIORITIES, HOUSE_PRIORITY],
	adAspectRatio: 'allow_all',
	adEvent: 'card_fullscreen',
	duration: false,
};

const SLOT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({
	value: String(n),
	label: String(n),
}));

// --- Phone-shaped ad mockups — matches App.jsx layered approach ---
const S: React.CSSProperties = {
	position: 'absolute',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
};

const AdMockup: React.FC<{ type: IAdPriority['visual'] }> = ({ type }) => {
	const wrap: React.CSSProperties = {
		width: 56,
		height: 96,
		borderRadius: 4,
		border: '1px solid #d1d5db',
		overflow: 'hidden',
		flexShrink: 0,
		position: 'relative',
		backgroundColor: '#f3f4f6',
		boxShadow: '0 1px 2px rgba(0,0,0,.15)',
	};

	if (type === 'sponsored') {
		return (
			<div style={wrap}>
				{/* Dark background */}
				<div style={{ ...S, backgroundColor: '#1e293b' }} />
				{/* Faint play icon */}
				<div
					style={{
						...S,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						opacity: 0.2,
					}}>
					<PlayIcon size={16} />
				</div>
				{/* Right-side icons: avatar circle + heart + chat */}
				<div
					style={{
						position: 'absolute',
						right: 3,
						bottom: 18,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 4,
					}}>
					<div
						style={{
							width: 10,
							height: 10,
							borderRadius: '50%',
							backgroundColor: '#fff',
						}}
					/>
					<HeartIcon size={9} />
					<ChatIcon size={9} />
				</div>
				{/* Bottom-left: Sponsored badge + bar */}
				<div style={{ position: 'absolute', bottom: 5, left: 5 }}>
					<div
						style={{
							fontSize: 5,
							background: 'rgba(255,255,255,.2)',
							color: '#fff',
							padding: '1px 3px',
							borderRadius: 2,
							fontWeight: 700,
							textTransform: 'uppercase',
							marginBottom: 2,
						}}>
						Sponsored
					</div>
					<div
						style={{
							width: 22,
							height: 2,
							background: 'rgba(255,255,255,.8)',
							borderRadius: 1,
						}}
					/>
				</div>
			</div>
		);
	}

	if (type === 'prog-video') {
		return (
			<div style={wrap}>
				{/* Dark background */}
				<div style={{ ...S, backgroundColor: '#111827' }} />
				{/* AD badge */}
				<div
					style={{
						position: 'absolute',
						top: 3,
						left: 3,
						backgroundColor: '#facc15',
						color: '#000',
						fontSize: 5,
						fontWeight: 700,
						padding: '1px 3px',
						borderRadius: 2,
					}}>
					AD
				</div>
				{/* Large play icon */}
				<div
					style={{
						...S,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}>
					<PlayIcon size={22} fill='rgba(255,255,255,0.85)' />
				</div>
				{/* Blue CTA bar */}
				<div
					style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						right: 0,
						height: 14,
						backgroundColor: '#2563eb',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}>
					<div
						style={{ width: 22, height: 2, backgroundColor: '#fff', borderRadius: 1 }}
					/>
				</div>
			</div>
		);
	}

	if (type === 'prog-native') {
		return (
			<div style={{ ...wrap, backgroundColor: '#fff', borderColor: '#e5e7eb' }}>
				{/* Image placeholder */}
				<div style={{ height: 40, backgroundColor: '#e5e7eb' }} />
				{/* Content */}
				<div style={{ padding: '3px 4px' }}>
					<div
						style={{
							fontSize: 5,
							color: '#9ca3af',
							fontWeight: 700,
							textTransform: 'uppercase',
							marginBottom: 3,
						}}>
						Promoted
					</div>
					<div
						style={{
							height: 3,
							backgroundColor: '#d1d5db',
							borderRadius: 2,
							marginBottom: 3,
						}}
					/>
					<div
						style={{
							height: 8,
							backgroundColor: '#eff6ff',
							border: '1px solid #dbeafe',
							borderRadius: 2,
						}}
					/>
				</div>
			</div>
		);
	}

	if (type === 'prog-display') {
		return (
			<div style={{ ...wrap, backgroundColor: '#fff' }}>
				<div
					style={{
						...S,
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'center',
						padding: '0 4px',
						gap: 4,
					}}>
					<div style={{ height: 3, backgroundColor: '#e5e7eb', borderRadius: 2 }} />
					<div
						style={{
							height: 42,
							backgroundColor: '#e0e7ff',
							border: '1px solid #c7d2fe',
							borderRadius: 2,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: 6,
							color: '#818cf8',
							fontWeight: 700,
							textTransform: 'uppercase',
							letterSpacing: 1,
						}}>
						Banner
					</div>
				</div>
			</div>
		);
	}

	return <div style={wrap} />;
};

interface InFeedConfigurationProps {
	fieldName: string;
	disabled?: boolean;
	isDefaultPreset?: boolean;
	isGlobal?: boolean;
}

const InFeedConfiguration: React.FC<InFeedConfigurationProps> = ({
	fieldName,
	disabled: disabledProp = false,
	isDefaultPreset = false,
	isGlobal = false,
}) => {
	const { values, setFieldValue } = useFormikContext<any>();
	const config: IInFeedConfig = getIn(values, fieldName) ?? defaultInFeedConfig;

	const { isActive } = config;
	const disabled = disabledProp || !isActive;

	const set = <K extends keyof IInFeedConfig>(key: K, value: IInFeedConfig[K]) => {
		setFieldValue(`${fieldName}.${key}`, value);
	};

	const togglePriority = (id: string) => {
		setFieldValue(
			`${fieldName}.priorities`,
			config.priorities.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
		);
	};

	const renderPriorityItem = (
		item: IAdPriority,
		_index: number,
		isDragging?: boolean,
		hideDragHandle?: boolean,
	) => (
		<div
			className={classNames('border rounded-2', {
				'bg-gray-100': hideDragHandle,
				'bg-white': !hideDragHandle,
				shadow: isDragging,
				'opacity-50': disabled,
			})}
			style={{ padding: '10px 12px' }}>
			<div className='d-flex align-items-center gap-3'>
				{/* Drag handle — hidden for fixed (non-draggable) items */}
				{hideDragHandle ? (
					<div style={{ width: 20, flexShrink: 0 }} />
				) : (
					<Icon
						icon='DragIndicator'
						className='fs-5 text-gray-400 flex-shrink-0 cursor-grab'
					/>
				)}

				{/* Ad mockup thumbnail */}
				<AdMockup type={item.visual} />

				{/* Label + group badge + desc */}
				<div className='flex-fill overflow-hidden'>
					<div className='fw-semibold text-gray-900 fs-14px text-truncate'>
						{item.label}
					</div>
					<span
						className='badge bg-gray-100 text-gray-600 fw-semibold text-uppercase'
						style={{ fontSize: '10px', letterSpacing: 1 }}>
						{item.group}
					</span>
					<div className='text-muted small mt-1 text-truncate'>{item.desc}</div>
				</div>

				{/* Toggle */}
				<Checks
					type='switch'
					className='w-36px h-20px flex-shrink-0'
					checked={item.enabled}
					disabled={disabled}
					onChange={() => togglePriority(item.id)}
				/>
			</div>
		</div>
	);

	return (
		<div className='border rounded-2'>
			<div className='d-flex align-items-center justify-content-between p-3 border-bottom'>
				<div className='d-flex flex-column'>
					<p className='fs-16px fw-semibold m-0'>In-Feed Configuration</p>
					<span>Dedicated ad cards that appear at selected positions</span>
				</div>
				<Checks
					type='switch'
					className='w-36px h-20px'
					checked={config.isActive}
					disabled={disabledProp}
					onChange={() => set('isActive', !config.isActive)}
				/>
			</div>

			{isActive && (
				<>
					<div className='p-3 border-bottom'>
						<div className='row g-4'>
							{/* Start Slot */}
							<div className='col-6'>
								<p className={classNames('form-label', { 'opacity-75': disabled })}>
									Start Slot
								</p>
								<CustomSelect
									options={SLOT_OPTIONS}
									placeholder='Select'
									value={config.startSlot}
									onChange={(val) => set('startSlot', val as string)}
									showSelected
									height='38'
									disabled={disabled}
								/>
							</div>

							{/* Repeat Frequency */}
							<div className='col-6'>
								<p className={classNames('form-label', { 'opacity-75': disabled })}>
									Repeat Frequency
								</p>
								<CustomSelect
									options={SLOT_OPTIONS}
									placeholder='Select'
									value={config.repeatFrequency}
									onChange={(val) => set('repeatFrequency', val as string)}
									showSelected
									height='38'
									disabled={disabled}
								/>
							</div>
							{/* Ad Events */}
							<div className='col-12'>
								<AdEvents
									fieldName={fieldName}
									type='feed'
									value={config.adEvent}
									onChange={(value) => set('adEvent', value)}
									disabled={disabled}
								/>
							</div>
							{/* Ad Types & Priority */}
							<div className='col-12'>
								<div
									className={classNames(
										'd-flex justify-content-between align-items-center mb-2',
										{ 'opacity-75': disabled },
									)}>
									<p className='form-label m-0'>Ad Types & Priority</p>
									<span className='text-muted small d-flex align-items-center gap-1'>
										<Icon icon='DragIndicator' className='fs-5' />
										Drag to reorder
									</span>
								</div>

								{/* Sponsored Post — fixed at top, always first, not draggable */}
								{(() => {
									const sponsored = config.priorities.find(
										(p) => p.id === 'sponsored_post',
									);
									return sponsored ? (
										<div className='mb-2'>
											{renderPriorityItem(sponsored, 0, false, true)}
										</div>
									) : null;
								})()}

								{/* Draggable items (excludes House and Sponsored Post) */}
								<DraggableList
									items={config.priorities.filter(
										(p) => p.id !== 'house' && p.id !== 'sponsored_post',
									)}
									droppableId='infeed-priorities'
									getId={(item) => item.id}
									onChange={(updated) => {
										const house = config.priorities.find(
											(p) => p.id === 'house',
										);
										const sponsored = config.priorities.find(
											(p) => p.id === 'sponsored_post',
										);
										const ordered = sponsored
											? [sponsored, ...updated]
											: updated;
										set('priorities', house ? [...ordered, house] : ordered);
									}}
									className={classNames('d-flex flex-column gap-2', {
										'pointer-events-none': isDefaultPreset,
									})}
									renderItem={renderPriorityItem}
								/>

								{/* House (Fallback) — fixed at bottom, always enabled, not draggable */}
								<div
									className={classNames('border rounded-2 bg-gray-100 mt-2', {
										'opacity-50': disabled,
									})}
									style={{ padding: '10px 12px' }}>
									<div className='d-flex align-items-center gap-3'>
										{/* Placeholder to align with drag handle above */}
										<div style={{ width: 20, flexShrink: 0 }} />

										<AdMockup type={HOUSE_PRIORITY.visual} />

										<div className='flex-fill overflow-hidden'>
											<div className='fw-semibold text-gray-900 fs-14px text-truncate'>
												{HOUSE_PRIORITY.label}
											</div>
											<span
												className='badge bg-gray-200 text-gray-500 fw-semibold text-uppercase'
												style={{ fontSize: '10px', letterSpacing: 1 }}>
												{HOUSE_PRIORITY.group}
											</span>
											<div className='text-muted small mt-1 text-truncate'>
												{HOUSE_PRIORITY.desc}
											</div>
										</div>

										{/* Always-on toggle, locked */}
										<Checks
											type='switch'
											className='w-36px h-20px flex-shrink-0'
											checked
											disabled
											onChange={() => {}}
										/>
									</div>

									{/* In-Stream Ad types for house fallback */}
									<div className='mt-2 border-top pt-2'>
										<Checks
											id='house-instream-enabled'
											label='Monetize fallback with In-Stream Ads'
											type='checkbox'
											size='md'
											checked={
												config.priorities.find((p) => p.id === 'house')
													?.instreamConfig?.instreamEnabled ?? false
											}
											disabled={disabled}
											className='fw-medium text-gray-700 small mb-2'
											onChange={() => {
												const houseItem = config.priorities.find(
													(p) => p.id === 'house',
												);
												const turningOn =
													!houseItem?.instreamConfig?.instreamEnabled;
												setFieldValue(
													`${fieldName}.priorities`,
													config.priorities.map((p) =>
														p.id === 'house'
															? {
																	...p,
																	instreamConfig: {
																		...p.instreamConfig,
																		instreamEnabled: turningOn,
																		...(turningOn
																			? {}
																			: {
																					preRoll: false,
																					midRoll: false,
																					postRoll: false,
																				}),
																	},
																}
															: p,
													),
												);
											}}
										/>
										<ChecksGroup isInline className='ps-4'>
											{(['preRoll', 'midRoll', 'postRoll'] as const).map(
												(roll) => {
													const houseItem = config.priorities.find(
														(p) => p.id === 'house',
													);
													let label = '';
													if (roll === 'preRoll') label = 'Pre-roll';
													else if (roll === 'midRoll') label = 'Mid-roll';
													else label = 'Post-roll';

													return (
														<Checks
															key={roll}
															id={`house-${roll}`}
															label={label}
															checked={
																houseItem?.instreamConfig?.[roll] ??
																false
															}
															onChange={(
																e: React.ChangeEvent<HTMLInputElement>,
															) => {
																setFieldValue(
																	`${fieldName}.priorities`,
																	config.priorities.map((p) => {
																		if (p.id !== 'house')
																			return p;
																		const updated = {
																			...p.instreamConfig,
																			[roll]: e.target
																				.checked,
																		};
																		return {
																			...p,
																			instreamConfig: {
																				...updated,
																				instreamEnabled:
																					updated.preRoll ||
																					updated.midRoll ||
																					updated.postRoll,
																			},
																		};
																	}),
																);
															}}
															type='checkbox'
															size='md'
															disabled={
																disabled ||
																!(
																	houseItem?.instreamConfig
																		?.instreamEnabled ?? false
																)
															}
															isInline
														/>
													);
												},
											)}
										</ChecksGroup>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className='p-3'>
						<div className='row g-3'>
							<ControlsSection
								platformKey={fieldName}
								videoAdsType='feed'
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

export default InFeedConfiguration;
