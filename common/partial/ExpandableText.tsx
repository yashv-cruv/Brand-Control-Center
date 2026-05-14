import { wrapUrlsInAnchorTag } from '@components/forms/MentionsInput/stringsFunctions';
import React, { useState, useRef, useEffect } from 'react';

const ExpandableText = ({
	text,
	buttonText = {
		collapse: 'View More',
		expand: 'View Less',
	},
	displayUrlsAsLinks = false,
	inClipit = false,
	className,
}: {
	text: string;
	buttonText?: { [key: string]: string };
	displayUrlsAsLinks?: boolean;
	inClipit?: boolean;
	className?: string;
}) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const [isOverflowing, setIsOverflowing] = useState(false);
	const textRef = useRef(null);

	useEffect(() => {
		const checkOverflow = () => {
			const element: any = textRef.current;
			if (element) {
				setIsOverflowing(element.scrollHeight > element.clientHeight);
			}
		};

		checkOverflow();
		window.addEventListener('resize', checkOverflow);
		return () => window.removeEventListener('resize', checkOverflow);
	}, [text]);

	const toggleExpand = () => {
		setIsExpanded(!isExpanded);
	};

	const clampedStyle: React.CSSProperties = {
		display: '-webkit-box',
		WebkitLineClamp: 2,
		WebkitBoxOrient: 'vertical',
		overflow: 'hidden',
		wordBreak: 'break-all',
	};

	return (
		<div className={className}>
			<span
				ref={textRef}
				className={`fw-normal w-100 ${inClipit ? 'text-gray-800' : 'text-gray-700'}`}
				style={!isExpanded ? clampedStyle : { wordBreak: 'break-word' }}
				dangerouslySetInnerHTML={{
					__html: displayUrlsAsLinks ? wrapUrlsInAnchorTag(text) : text,
				}}
			/>
			{isOverflowing && (
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
				<p
					className={`text-primary cursor-pointer ${inClipit ? 'small' : 'fw-medium'}`}
					onClick={toggleExpand}>
					{isExpanded ? buttonText.expand : buttonText.collapse}
				</p>
			)}
		</div>
	);
};

export default ExpandableText;
