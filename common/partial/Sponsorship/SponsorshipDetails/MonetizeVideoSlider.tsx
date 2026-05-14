'use client';

import React, { useEffect, useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';

const VIDEO_URLS = [
	`${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/monetize/monetize1.mp4`,
	`${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/monetize/monetize2.mp4`,
	`${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/monetize/monetize3.mp4`,
	`${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/monetize/monetize4.mp4`,
];

const PEEK_PX = 20; // how much of the next slide peeks on the right
const GAP_PX = 12;

const MonetizeVideoSlider = () => {
	const [activeIndex, setActiveIndex] = useState(0);
	const [playingIndex, setPlayingIndex] = useState<number | null>(null);
	const [slideWidth, setSlideWidth] = useState(0);
	const containerRef = useRef<HTMLDivElement>(null);
	const firstSlideRef = useRef<HTMLDivElement>(null);
	const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

	useEffect(() => {
		const calculate = () => {
			if (firstSlideRef.current) {
				setSlideWidth(firstSlideRef.current.offsetWidth);
			}
		};
		// measure after paint
		const raf = requestAnimationFrame(calculate);
		window.addEventListener('resize', calculate);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', calculate);
		};
	}, []);

	const goTo = (index: number) => {
		// pause current playing video when sliding
		if (playingIndex !== null) {
			videoRefs.current[playingIndex]?.pause();
			setPlayingIndex(null);
		}
		setActiveIndex(index);
	};

	const next = () => goTo(activeIndex === VIDEO_URLS.length - 1 ? 0 : activeIndex + 1);
	const previous = () => goTo(activeIndex === 0 ? VIDEO_URLS.length - 1 : activeIndex - 1);

	const handlePlayClick = (index: number) => {
		const video = videoRefs.current[index];
		if (!video) return;
		if (video.paused) {
			video.play();
			setPlayingIndex(index);
		} else {
			video.pause();
			setPlayingIndex(null);
		}
	};

	const offsetX = activeIndex * (slideWidth + GAP_PX);

	// 310px = top nav(60) + card header(64) + monetize row(88) + mt-4(24) + card footer(58) + padding(16)
	const sliderHeight = `calc(100vh - 400px)`;

	return (
		<div ref={containerRef} className='position-relative'>
			<div className='overflow-hidden rounded-4' style={{ height: sliderHeight }}>
				{/* Sliding track */}
				<div
					className='d-flex'
					style={{
						gap: GAP_PX,
						height: sliderHeight,
						transition: 'transform 0.4s ease',
						transform: `translateX(-${offsetX}px)`,
					}}>
					{VIDEO_URLS.map((url, index) => {
						const isActive = index === activeIndex;
						const isPlaying = playingIndex === index;
						return (
							<div
								key={url}
								ref={index === 0 ? firstSlideRef : undefined}
								className={`overflow-hidden rounded-4 flex-shrink-0 ${isActive ? 'opacity-100' : 'opacity-50'}`}
								style={{
									minWidth: `calc(100% - ${PEEK_PX + GAP_PX}px)`,
									transition: 'opacity 0.4s ease',
								}}>
								<div className='position-relative h-100'>
									{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
									<video
										ref={(el) => {
											videoRefs.current[index] = el;
										}}
										src={url}
										className='w-100 h-100 object-fit-cover d-block'
										loop
										playsInline
										onPause={() => {
											if (playingIndex === index) setPlayingIndex(null);
										}}
										onPlay={() => setPlayingIndex(index)}
									/>
									{/* Play / Pause button — only show when active */}
									{isActive && (
										<Button
											onClick={() => handlePlayClick(index)}
											className='position-absolute top-50 start-50 translate-middle border-0 bg-transparent p-0'
											aria-label={isPlaying ? 'Pause video' : 'Play video'}>
											<div
												className='d-flex align-items-center justify-content-center rounded-circle text-white'
												style={{
													width: 62,
													height: 62,
													background: '#00000066',
													backdropFilter: 'blur(9.6px)',
													WebkitBackdropFilter: 'blur(9.6px)',
												}}>
												{isPlaying ? (
													<Icon icon='Pause' size='2x' />
												) : (
													<Icon icon='PlayArrow' size='2x' />
												)}
											</div>
										</Button>
									)}
								</div>
							</div>
						);
					})}
				</div>
			</div>

			{/* Prev arrow */}
			<Button
				onClick={previous}
				icon='ChevronLeft'
				color='light'
				rounded='circle'
				shadow='sm'
				size='sm'
				className='position-absolute top-50 translate-middle-y z-1'
				style={{ left: 4 }}
				aria-label='Previous'
			/>

			{/* Next arrow */}
			<Button
				onClick={next}
				icon='ChevronRight'
				color='light'
				rounded='circle'
				shadow='sm'
				size='sm'
				className='position-absolute top-50 translate-middle-y z-1'
				style={{ right: 4 }}
				aria-label='Next'
			/>

			{/* Dot indicators */}
			{/* <div className='d-flex justify-content-center gap-1 mt-2'>
				{VIDEO_URLS.map((_, index) => (
					<button
						// eslint-disable-next-line react/no-array-index-key
						key={index}
						type='button'
						onClick={() => goTo(index)}
						className='border-0 p-0 rounded-circle'
						style={{
							width: 8,
							height: 8,
							background: index === activeIndex ? '#6c2bd9' : '#d1d5db',
							transition: 'background 0.2s',
						}}
						aria-label={`Go to slide ${index + 1}`}
					/>
				))}
			</div> */}
		</div>
	);
};

export default MonetizeVideoSlider;
