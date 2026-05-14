import React from 'react';
import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';

interface AdSlotConfig {
	enabled: boolean;
	start: number;
	repeat: number;
}

interface Priority {
	id: string;
	enabled: boolean;
}

interface GlobalFeedVisualizerV2Props {
	inFeed: AdSlotConfig;
	inStream: AdSlotConfig;
	overlay: AdSlotConfig;
	priorities: Priority[];
}

interface ActiveAd {
	id: string;
	label: string;
	bgColor: string;
}

interface SlotData {
	pos: number;
	isTakeoverSlot: boolean;
	isAdCardSlot: boolean;
	contentNumber: number | null;
	activeAds: ActiveAd[];
	hasAdExperience: boolean;
	isBackToBack?: boolean;
}

const SLOT_COLORS = {
	content: '#CED4DA',
	inFeed: '#4D69FA', // BCC/Primary/Blue 900
	inStream: '#A6B4FD', // BCC/Primary Blue/600
	takeover: COLORS.secondary,
	overlay: COLORS.success,
};

function ordinal(n: number): string {
	const s = ['th', 'st', 'nd', 'rd'];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

const GlobalFeedVisualizerV2: React.FC<GlobalFeedVisualizerV2Props> = ({
	inFeed,
	inStream,
	overlay,
	priorities,
}) => {
	const totalSlots = 15;
	const takeoverEnabled = priorities.find((p) => p.id === 'takeover')?.enabled;
	let contentCount = 0;

	const slotsData: SlotData[] = Array.from({ length: totalSlots }, (_, i) => {
		const pos = i + 1;
		const isTakeoverSlot = !!(takeoverEnabled && pos <= 5);
		const standardFeedHit =
			inFeed.enabled &&
			(pos === inFeed.start ||
				(pos > inFeed.start && (pos - inFeed.start) % inFeed.repeat === 0));
		const isAdCardSlot = isTakeoverSlot || standardFeedHit;

		let streamHit = false;
		let overlayHit = false;

		if (!isAdCardSlot) {
			contentCount++;
			streamHit =
				inStream.enabled &&
				(contentCount === inStream.start ||
					(contentCount > inStream.start &&
						(contentCount - inStream.start) % inStream.repeat === 0));
			overlayHit =
				overlay.enabled &&
				(contentCount === overlay.start ||
					(contentCount > overlay.start &&
						(contentCount - overlay.start) % overlay.repeat === 0));
		}

		const activeAds: ActiveAd[] = [];
		if (isTakeoverSlot)
			activeAds.push({ id: 'takeover', label: 'Takeover', bgColor: SLOT_COLORS.takeover });
		if (standardFeedHit && !isTakeoverSlot)
			activeAds.push({ id: 'feed', label: 'In Feed', bgColor: SLOT_COLORS.inFeed });
		if (streamHit)
			activeAds.push({ id: 'stream', label: 'In Stream', bgColor: SLOT_COLORS.inStream });
		if (overlayHit)
			activeAds.push({ id: 'overlay', label: 'Overlay', bgColor: SLOT_COLORS.overlay });

		const hasAdExperience = isAdCardSlot || streamHit || overlayHit;
		return {
			pos,
			isTakeoverSlot,
			isAdCardSlot,
			contentNumber: !isAdCardSlot ? contentCount : null,
			activeAds,
			hasAdExperience,
		};
	});

	slotsData.forEach((slot, index) => {
		let isBackToBack = false;
		if (slot.hasAdExperience) {
			const prevSlot = index > 0 ? slotsData[index - 1] : null;
			const nextSlot = index < totalSlots - 1 ? slotsData[index + 1] : null;
			if ((prevSlot && prevSlot.hasAdExperience) || (nextSlot && nextSlot.hasAdExperience))
				isBackToBack = true;
		}
		slot.isBackToBack = isBackToBack;
	});

	const getSlotBgColor = (slot: SlotData): string => {
		if (slot.activeAds.length > 0) return slot.activeAds[0].bgColor;
		return SLOT_COLORS.content;
	};

	const getSlotLabel = (slot: SlotData): string => {
		if (slot.activeAds.length > 0) return slot.activeAds[0].label;
		return 'Content';
	};

	const isAdSlot = (slot: SlotData): boolean => slot.activeAds.length > 0;

	return (
		<div className='border border-radius-4 mb-4 overflow-hidden'>
			{/* Header */}
			<div className='d-flex justify-content-between align-items-center p-3 border-bottom'>
				<div>
					<h6 className='fw-semibold text-gray-900 mb-1 fs-16px fw-semibold m-0'>
						Feed Preview
					</h6>
					<p className='small text-muted mb-0'>
						A preview of the feed with selected settings for in-feed and in-stream
					</p>
				</div>

				{/* Legend */}
				<div className='d-flex align-items-center gap-3 small fw-medium bg-white px-3 py-2 rounded-2 border shadow-sm'>
					<span className='d-flex align-items-center gap-2'>
						<span
							className='rounded-1'
							style={{
								width: 12,
								height: 12,
								backgroundColor: SLOT_COLORS.content,
								flexShrink: 0,
							}}
						/>
						Content
					</span>
					<span className='d-flex align-items-center gap-2'>
						<span
							className='rounded-1'
							style={{
								width: 12,
								height: 12,
								backgroundColor: SLOT_COLORS.inFeed,
								flexShrink: 0,
							}}
						/>
						In Feed
					</span>
					<span className='d-flex align-items-center gap-2'>
						<span
							className='rounded-1'
							style={{
								width: 12,
								height: 12,
								backgroundColor: SLOT_COLORS.inStream,
								flexShrink: 0,
							}}
						/>
						In Stream
					</span>
				</div>
			</div>

			{/* Slots */}
			<div className='p-4 overflow-x-auto'>
				<div className='d-flex gap-2 pb-2' style={{ minWidth: 'max-content' }}>
					{slotsData.map((slot) => {
						const bgColor = getSlotBgColor(slot);
						const label = getSlotLabel(slot);
						const isAd = isAdSlot(slot);
						const isInStream = slot.activeAds[0]?.id === 'stream';

						return (
							<div
								key={slot.pos}
								className='d-flex flex-column align-items-center'
								style={{ width: 80, flexShrink: 0 }}>
								{/* Card — 9:16 portrait ratio */}
								<div
									className='border-radius-4 d-flex flex-column align-items-center justify-content-center w-100 position-relative overflow-hidden gap-1'
									style={{
										aspectRatio: '9 / 16',
										backgroundColor: bgColor,
									}}>
									{/* Play icon circle */}
									<div
										className='d-flex align-items-center justify-content-center rounded-circle'
										style={{
											width: 28,
											height: 28,
											backgroundColor: isAd
												? 'rgba(255,255,255,0.25)'
												: 'rgba(0,0,0,0.18)',
										}}>
										<Icon
											icon='PlayArrow'
											size='sm'
											className={isAd ? 'text-white' : ''}
											style={{
												opacity: isAd ? 0.85 : 0.7,
												color: !isAd ? '#fff' : undefined,
											}}
										/>
									</div>

									{/* Label below play icon */}
									<span
										className='fw-medium text-center text-white'
										style={{
											// color: isAd ? '#fff' : '#495057',
											fontSize: 11,
											letterSpacing: 0.1,
											lineHeight: 1.2,
										}}>
										{label}
									</span>
								</div>

								{/* Ordinal label below */}
								<span className='text-muted mt-1' style={{ fontSize: 11 }}>
									{ordinal(slot.pos)}
								</span>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

export default GlobalFeedVisualizerV2;
