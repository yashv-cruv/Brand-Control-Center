/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-return-assign */
// VideoSlots.tsx
import React, { useEffect, useRef } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import { PlayIcon } from '@assets/icons/PlayIcon';
import { formatDuration } from '@common/function/formatDuration';
import { COLORS } from '@styles/colors';
import GuidelinesViolationList from './GuidelinesViolationList';

const useStyles = createUseStyles({
	videoSlots: {
		maxHeight: '342px',
		overflow: 'scroll',
		display: 'flex',
		flexDirection: 'column',
	},
	videoSlot: {
		padding: '12px',
		position: 'relative',
		'&::before': {
			content: '" "',
			display: 'block',
			width: '96%',
			height: '1px',
			backgroundColor: COLORS.gray300,
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			margin: '0 auto',
		},
	},
	activeVideoSlot: {
		backgroundColor: COLORS.blue200,
	},
	VideoSlotImageContainer: {
		position: 'relative',
		border: '1px solid #F35421',
		borderRadius: '4px',
		overflow: 'hidden',
		boxShadow: '0px 0px 11.046px 0px rgba(0, 0, 0, 0.25)',
		flexShrink: 0,
		'&::before': {
			content: '" "',
			width: '100%',
			height: '100%',
			backgroundColor: '#000',
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			opacity: 0.4,
			borderRadius: '4px',
		},
	},
	VideoPlayIcon: {
		position: 'absolute',
		left: '50%',
		top: '50%',
		marginTop: '-12px',
		marginLeft: '-12px',
	},
	VideoSlotImage: {
		width: '48px',
		height: '88px',
		objectFit: 'cover',
		borderRadius: '4px',
	},
});

interface Violation {
	text: string;
	label: string;
	score: number;
	reason: string;
}

interface VideoSlot {
	start: number;
	end: number;
	thumbnail_path: string;
	violations: Violation[];
}

interface AIFlaggedProps {
	adSlots: VideoSlot[];
	currentAdIndex: number | null;
	setStartSlot: (start: number) => void;
	setClickSlot: (status: boolean) => void;
	type: string;
	violationType: string;
	isOpen: boolean;
}

const AIFlagged: React.FC<AIFlaggedProps> = ({
	adSlots,
	currentAdIndex,
	setStartSlot,
	setClickSlot,
	type,
	violationType,
	isOpen,
}) => {
	const classes = useStyles();
	const slotRefs = useRef<(HTMLDivElement | null)[]>([]); // Ref for all video slots
	const containerRef = useRef<HTMLDivElement | null>(null); // Ref for the container
	const [isExpanded, setIsExpanded] = React.useState<number | null>(null);

	useEffect(() => {
		if (currentAdIndex !== null && slotRefs.current[currentAdIndex]) {
			const activeSlot = slotRefs.current[currentAdIndex];
			const container = containerRef.current;

			if (activeSlot && container) {
				const slotRect = activeSlot.getBoundingClientRect();
				const containerRect = container.getBoundingClientRect();

				// Check if the slot is outside the visible bounds of the container
				if (slotRect.top < containerRect.top || slotRect.bottom > containerRect.bottom) {
					activeSlot.scrollIntoView({
						block: 'nearest',
						behavior: 'smooth',
					});
				}
			}
		}
	}, [currentAdIndex]);

	// false state while open video modal
	useEffect(() => {
		setClickSlot(false);
	}, [isOpen, setClickSlot]);

	return (
		<div className={classes.videoSlots} ref={containerRef}>
			{adSlots?.map((ad, adIndex) => (
				<div
					ref={(el) => (slotRefs.current[adIndex] = el)}
					className={classNames(classes.videoSlot, {
						[classes.activeVideoSlot]: currentAdIndex === adIndex,
					})}
					onClick={() => {
						setStartSlot(ad.start);
						setClickSlot(true);
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							setStartSlot(ad.start);
						}
					}}
					tabIndex={0}
					role='button'>
					<div className='d-flex flex-column'>
						<div className='d-flex gap-3 flex-shrink-0'>
							<div className={classes.VideoSlotImageContainer}>
								<img
									className={classes.VideoSlotImage}
									src={ad.thumbnail_path}
									alt={`Slot ${adIndex + 1}`}
								/>
								<span className={classes.VideoPlayIcon}>
									<PlayIcon />
								</span>
							</div>
							<div className='video-slots-content overflow-hidden'>
								<p className='text-gray-600 fw-normal mb-1 text-capitalize fs-10px'>
									{type} | {formatDuration(ad.start)} - {formatDuration(ad.end)}
								</p>
								{ad.violations[0].text && (
									<p className='text-danger fw-medium mb-1 text-truncate fs-10px'>
										{ad.violations[0].text}
									</p>
								)}
								{ad.violations[0].label && (
									<p className='text-gray-800 fw-medium mb-0 fs-10px'>
										{ad.violations[0].label}
									</p>
								)}
								{ad.violations[0].reason && (
									<p className='text-gray-600 fw-medium mb-2 fs-10px'>
										{ad.violations[0].reason}
									</p>
								)}
							</div>
						</div>
						{violationType !== 'platform' && (
							<GuidelinesViolationList
								violationType={violationType}
								violations={ad.violations}
								isExpanded={isExpanded === adIndex}
								setIsExpanded={() => {
									setIsExpanded(isExpanded === adIndex ? null : adIndex);
								}}
							/>
						)}
					</div>
				</div>
			))}
		</div>
	);
};

export default AIFlagged;
