import React, { FC, useEffect, useRef, useState } from 'react';
import { createUseStyles } from 'react-jss';
import CliAndConvert from '@assets/img/clip-and-convert.png';
import RepurposeContent from '@assets/img/repurpose-content.png';
import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import { dashboardPagesMenu } from '../../../../menu';

const useStyles = createUseStyles({
	sliderWrapper: {
		maxWidth: 900,
		margin: '0 auto',
		padding: '40px 16px',
		boxSizing: 'border-box',
	},
	slider: {
		width: '100%',
		overflow: 'hidden',
	},
	sliderInner: {
		display: 'flex',
		transition: 'transform 0.5s ease-in-out',
	},
	slide: {
		minWidth: '100%',
		height: 'auto',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		gap: 24,
		textAlign: 'center',
		'& img': {
			width: '600px',
		},
		'& video': {
			width: '600px',
			maxWidth: '100%',
			height: 'auto',
			borderRadius: 30,
		},
	},
	title: {
		color: '#212529',
		fontSize: 18,
		fontWeight: 'bold',
		marginBottom: 5,
	},
	description: {
		color: '#212529',
		fontSize: 14,
		maxWidth: 600,
		margin: '0 auto 16px',
	},
	dotsContainer: {
		display: 'flex',
		justifyContent: 'center',
		gap: 8,
	},
	dot: {
		width: 8,
		height: 8,
		borderRadius: '50%',
		background: '#CED4DA',
		cursor: 'pointer',
		transition: 'background 0.3s',
		'&.active': {
			background: '#4D69FA',
		},
	},
});

type Slide = {
	image: string;
	gif: string;
	video: string;
	title: string;
	description: string;
};

const slides: Slide[] = [
	{
		image: CliAndConvert,
		gif: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/clipIt.gif`,
		video: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/ClipIt.mp4`,
		title: 'Clip and Convert',
		description:
			'Turn longer videos into short clips. Our AI reframes any video to a vertical 9:16 ratio, detecting speakers and moving objects to create optimal viral clips.',
	},
	{
		image: RepurposeContent,
		gif: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/repurpose_content.gif`,
		video: `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/RepurposeContent.mp4`,
		title: 'Repurpose Content',
		description:
			'Aggregate your branded content from all sources. Our AI fetches social and royalty-free content from the web that is relevant to your community.',
	},
];

const ActivitySlider: FC = () => {
	const classes = useStyles();
	const [currentIndex, setCurrentIndex] = useState<number>(0);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const resetTimeout = () => {
		if (timeoutRef.current) clearTimeout(timeoutRef.current);
	};

	useEffect(() => {
		resetTimeout();
		timeoutRef.current = setTimeout(() => {
			setCurrentIndex((prevIndex) => (prevIndex === slides.length - 1 ? 0 : prevIndex + 1));
		}, 10000);

		return () => resetTimeout();
	}, [currentIndex]);

	return (
		<div className={classes.sliderWrapper}>
			<div className={classes.slider}>
				<div
					className={classes.sliderInner}
					style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
					{slides.map((slide) => (
						<div className={classes.slide} key={slide.title}>
							{/* <img src={slide.gif} alt={slide.title} /> */}
							<video
								src={slide.video}
								playsInline
								muted
								autoPlay
								loop
								// poster={slide.image}
							/>

							<div>
								<div className={classes.title}>{slide.title}</div>
								<div className={classes.description}>{slide.description}</div>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Dots below the slider */}
			<div className={classes.dotsContainer}>
				{slides.map((_, dotIdx) => (
					<div
						key={_.title}
						role='button'
						tabIndex={0}
						aria-label={`Go to slide ${dotIdx + 1}`}
						className={`${classes.dot} ${dotIdx === currentIndex ? 'active' : ''}`}
						onClick={() => setCurrentIndex(dotIdx)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								setCurrentIndex(dotIdx);
							}
						}}
					/>
				))}
			</div>

			{/* Button below dots */}
			<div className='text-center mt-5'>
				<Link
					href={generatePath(dashboardPagesMenu.curate.subMenu.importVideo.path)}
					// href='./activity/import-videos'
				>
					<Button icon='Add' color='info' rounded={1}>
						Import Videos
					</Button>
				</Link>
			</div>
		</div>
	);
};

export default ActivitySlider;
