import React, { useRef, useEffect, useState } from 'react';
import Alert from '@components/bootstrap/Alert';
import EmbedView from './EmbedView';

const EmbedContainer = ({
	selectedCommunities,
	previousSelectedCommunitiesRef,
	embedType,
	embedDetails,
	id,
	embedStyle,
	activeView,
}: {
	selectedCommunities: any[];
	previousSelectedCommunitiesRef: React.MutableRefObject<any>;
	embedType: string;
	embedDetails: any;
	id: string;
	embedStyle: any;
	activeView: string;
}) => {
	// Ref to store the rendered content
	const contentRef = useRef<JSX.Element | null>(null);

	// State to trigger re-render of the `contentRef` when `shouldUpdate` is true
	const [forceRenderKey, setForceRenderKey] = useState(0);
	const [dynamicHeight, setDynamicHeight] = useState<string>('auto');

	const shouldUpdate =
		JSON.stringify(selectedCommunities) ===
		JSON.stringify(previousSelectedCommunitiesRef.current);

	const updateDynamicHeight = () => {
		const windowHeight = window.innerHeight;
		if (embedStyle === 'standard_wall') {
			const viewType = activeView === 'mobile' ? '80' : '50';
			const windowHeightCalc = window.innerHeight;
			const calculatedHeight = windowHeightCalc * 0.7;
			const heightWithSubtraction = `calc(${calculatedHeight}px - ${viewType}px)`;
			setDynamicHeight(heightWithSubtraction);
		} else {
			setDynamicHeight(`${windowHeight * 0.7}px`);
		}
	};

	useEffect(() => {
		// Initial height calculation
		updateDynamicHeight();

		window.addEventListener('resize', updateDynamicHeight);

		return () => {
			window.removeEventListener('resize', updateDynamicHeight);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [embedStyle, activeView]);

	useEffect(() => {
		if (shouldUpdate || selectedCommunities.length === 0) {
			contentRef.current = (
				<div className='col-12'>
					{/* Define Embed View Component */}
					{embedType === 'community_feed' && (
						<div className='h-100'>
							{selectedCommunities.length === 0 &&
							embedDetails?.customization?.community_ids?.length === 0 ? (
								<div className='d-flex justify-content-center align-items-center h-100 bg-gray-100'>
									Embed preview will appear here
								</div>
							) : (
								<EmbedView
									embedId={id}
									embedStyle={embedStyle}
									embedDetails={embedDetails}
									activeView={activeView}
								/>
							)}
						</div>
					)}
					{embedType === 'loop_feed' && (
						<div className='h-100'>
							{selectedCommunities.map((item: any) => item.group || []).flat()
								.length === 0 &&
							embedDetails?.customization?.community_loop_ids?.length === 0 ? (
								<div className='d-flex justify-content-center align-items-center h-100 bg-gray-100'>
									Embed preview will appear here
								</div>
							) : (
								<EmbedView
									embedId={id}
									embedStyle={embedStyle}
									embedDetails={embedDetails}
									activeView={activeView}
								/>
							)}
						</div>
					)}
					{embedType !== 'loop_feed' && embedType !== 'community_feed' && (
						<EmbedView
							embedId={id}
							embedStyle={embedStyle}
							embedDetails={embedDetails}
							activeView={activeView}
						/>
					)}
				</div>
			);

			setForceRenderKey((prevKey) => prevKey + 1);
		}
	}, [shouldUpdate, embedType, id, embedStyle, selectedCommunities, embedDetails, activeView]);

	return (
		<>
			<div
				className='row overflow-scroll'
				key={forceRenderKey}
				style={{ height: dynamicHeight }}>
				{contentRef.current}
			</div>
			{activeView === 'mobile' && (
				<Alert
					className='mt-2 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'
					style={{
						maxWidth: '314px',
						margin: '0 auto',
					}}>
					Mobile Native SDK experience may slightly differ
				</Alert>
			)}
		</>
	);
};

export default EmbedContainer;
