import { useOptionsStore } from '@providers/store';
import React, { useRef, useState, useEffect, useMemo } from 'react';

const DesktopPreview = ({ params }: { params: string }) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const [iframeWidth, setIframeWidth] = useState<number>(0);

	// Function to update the iframe width based on container height and width
	const updateIframeSize = () => {
		if (containerRef.current) {
			const containerHeight = containerRef.current.clientHeight;
			const containerWidth = containerRef.current.clientWidth;

			// Calculate width based on 9:16 aspect ratio
			const calculatedWidth = (9 / 16) * containerHeight;

			// Ensure the iframe width doesn't exceed the container's width
			const newIframeWidth = Math.min(calculatedWidth, containerWidth);
			setIframeWidth(newIframeWidth);
		}
	};

	// Run the function initially and on window resize
	useEffect(() => {
		updateIframeSize();
		window.addEventListener('resize', updateIframeSize);
		return () => {
			window.removeEventListener('resize', updateIframeSize);
		};
	}, []);

	const generateIframeSrc = useMemo(() => {
		const brandSubdomain = useOptionsStore.getState().brand?.subdomain;
		const domain = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;
		const iframeUrl = `https://${brandSubdomain}${domain}/home?device_type=mobile&web_configs=${params}`;

		return iframeUrl;
	}, [params]);

	return (
		<div className='h-100 text-center' ref={containerRef}>
			<iframe
				src={generateIframeSrc}
				title='website'
				style={{
					width: `${iframeWidth}px`,
					height: '100%',
					border: 'none',
					boxShadow: '0px 0px 20px 4px #dfdfdf66',
				}}
			/>
		</div>
	);
};

export default DesktopPreview;
