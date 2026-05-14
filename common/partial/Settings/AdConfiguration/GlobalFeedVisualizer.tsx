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

interface GlobalFeedVisualizerProps {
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

// Project colour palette (see styles/colors.ts)
const AD_COLORS = {
	takeover: COLORS.secondary, // Cerise (pink)
	feed: COLORS.primary, // Dodger Blue
	stream: COLORS.danger, // Flamingo (orange) — distinct from feed
	overlay: COLORS.success, // Puerto Rico (teal)
};

const LEGEND_ITEMS = [
	// { label: 'Takeover', color: AD_COLORS.takeover },
	{ label: 'In-Feed', color: AD_COLORS.feed },
	{ label: 'In-Stream', color: AD_COLORS.stream },
	// { label: 'Overlay', color: AD_COLORS.overlay },
];

const VideoIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className }) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={size}
		height={size}
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		strokeWidth='2'
		strokeLinecap='round'
		strokeLinejoin='round'
		className={className}>
		<path d='m22 8-6 4 6 4V8z' />
		<rect width='14' height='12' x='2' y='6' rx='2' ry='2' />
	</svg>
);

const GlobalFeedVisualizer: React.FC<GlobalFeedVisualizerProps> = ({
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
			activeAds.push({ id: 'takeover', label: 'Takeover', bgColor: AD_COLORS.takeover });
		if (standardFeedHit && !isTakeoverSlot)
			activeAds.push({ id: 'feed', label: 'In-Feed', bgColor: AD_COLORS.feed });
		if (streamHit)
			activeAds.push({ id: 'stream', label: 'In-Stream', bgColor: AD_COLORS.stream });
		if (overlayHit)
			activeAds.push({ id: 'overlay', label: 'Overlay', bgColor: AD_COLORS.overlay });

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

	return (
		<div className='border rounded-2 mb-4 overflow-hidden'>
			{/* Header */}
			<div className='d-flex justify-content-between align-items-center p-3 border-bottom'>
				<div>
					<h6 className='fw-semibold text-gray-900 mb-1 fs-16px fw-semibold m-0'>
						Feed Preview
					</h6>
					<p className='small text-muted mb-0'>
						In-stream counts <strong>content videos only</strong>.
					</p>
				</div>

				{/* Legend */}
				<div className='d-flex align-items-center gap-3 small fw-medium bg-white px-3 py-2 rounded-2 border shadow-sm'>
					{LEGEND_ITEMS.map((item) => (
						<span key={item.label} className='d-flex align-items-center gap-1'>
							<span
								className='rounded-1'
								style={{
									width: 12,
									height: 12,
									backgroundColor: item.color,
									flexShrink: 0,
								}}
							/>
							{item.label}
						</span>
					))}
				</div>
			</div>

			{/* Slots */}
			<div className='p-4 overflow-x-auto'>
				<div className='d-flex gap-3 pb-2' style={{ minWidth: 'max-content' }}>
					{slotsData.map(
						({
							pos,
							isTakeoverSlot,
							isAdCardSlot,
							contentNumber,
							activeAds,
							isBackToBack,
						}) => (
							<div
								key={pos}
								className={`d-flex flex-column rounded-2 overflow-hidden border ${
									isBackToBack ? 'border-warning' : ''
								}`}
								style={{
									width: 100,
									flexShrink: 0,
									backgroundColor: isBackToBack
										? COLORS.malachite200
										: COLORS.white,
									borderWidth: 2,
								}}>
								{/* Slot header */}
								<div
									className={`py-1 text-uppercase fw-bold d-flex justify-content-center align-items-center fs-12px gap-1 ${
										isBackToBack
											? 'bg-warning text-dark'
											: isTakeoverSlot
												? 'bg-primary-subtle text-primary'
												: 'bg-gray-100 text-muted'
									}`}>
									{isBackToBack && <Icon icon='WarningAmber' size='md' />}
									Slot {pos}
								</div>

								{/* Slot body */}
								<div
									className='flex-grow-1 p-2 d-flex flex-column justify-content-center align-items-center gap-1 position-relative'
									style={{ minHeight: 150 }}>
									{!isAdCardSlot && (
										<div
											className='d-flex flex-column align-items-center justify-content-center gap-1 border-radius-6 w-100 py-2'
											style={{
												border: `1.5px dashed ${COLORS.gray400}`,
												backgroundColor: COLORS.gray100,
											}}>
											<div
												className='rounded-circle d-flex align-items-center justify-content-center position-relative'
												style={{
													width: 32,
													height: 32,
													backgroundColor: COLORS.neutral500,
												}}>
												<VideoIcon size={14} className='text-muted' />
												<span
													className='position-absolute fw-bold text-muted bg-white border border-radius-4 shadow-sm'
													style={{
														fontSize: 8,
														lineHeight: 1.4,
														padding: '0px 3px',
														bottom: -4,
														right: -7,
													}}>
													#{contentNumber}
												</span>
											</div>
										</div>
									)}

									{activeAds.length === 0 ? (
										<span className='small fw-medium text-muted'>Content</span>
									) : (
										activeAds.map((ad) => (
											<div
												key={ad.id}
												className='text-uppercase fw-bold text-white w-100 text-center border-radius-6 shadow-sm px-1 py-1 fs-10px'
												style={{
													backgroundColor: ad.bgColor,
												}}>
												{ad.label}
											</div>
										))
									)}
								</div>
							</div>
						),
					)}
				</div>
			</div>
		</div>
	);
};

export default GlobalFeedVisualizer;
