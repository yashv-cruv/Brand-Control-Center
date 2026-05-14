import React, { useRef, useState, useEffect } from 'react';

const DynamicLabel = ({ items }: { items: string[] }) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const measureRef = useRef<HTMLDivElement>(null);

	const [visibleItems, setVisibleItems] = useState([]);
	const [hiddenCount, setHiddenCount] = useState(0);

	const getTextWidth = (text: string) => {
		const canvas = document.createElement('canvas');
		const context: any = canvas.getContext('2d');
		// context.font = '14px Arial';
		return context.measureText(text).width;
	};

	useEffect(() => {
		const calculate = () => {
			if (!containerRef.current || !measureRef.current) return;

			const containerWidth = containerRef.current.offsetWidth;
			let usedWidth = 0;
			const fitted = [];
			const tempSpans: any = measureRef.current.children;

			// eslint-disable-next-line no-plusplus
			for (let i = 0; i < tempSpans.length; i++) {
				const elWidth = tempSpans[i].offsetWidth;

				if (usedWidth + elWidth <= containerWidth) {
					usedWidth += elWidth;
					fitted.push(items[i]);
				} else {
					break;
				}
			}

			const remaining = items.length - fitted.length;

			// Adjust for "+X more" width
			if (remaining > 0) {
				const moreText = `+${remaining} more`;
				const moreWidth = getTextWidth(moreText);

				while (fitted.length && usedWidth + moreWidth > containerWidth) {
					const removed = fitted.pop();
					usedWidth -= getTextWidth(`${removed}, `);
				}
			}

			setVisibleItems(fitted as any);
			setHiddenCount(items.length - fitted.length);
		};

		calculate();
		window.addEventListener('resize', calculate);
		return () => window.removeEventListener('resize', calculate);
	}, [items]);

	return (
		<>
			<div ref={containerRef} className='text-nowrap overflow-hidden'>
				{visibleItems.join(', ')}
				{hiddenCount > 0 && `, +${hiddenCount} more`}
			</div>

			{/* Hidden measurement container */}
			<div
				ref={measureRef}
				className='position-absolute text-nowrap overflow-hidden'
				style={{
					visibility: 'hidden',
					height: 0,
				}}>
				{items.map((item, i) => (
					<span key={i?.toString()}>{item}, </span>
				))}
			</div>
		</>
	);
};

export default DynamicLabel;
