import React, { useMemo, useRef } from 'react';
import mobileFeedView from '@assets/images/mobile-feed-view.jpg';
import { actionTypes, TActionType } from './helpers';
import {
	actionTypes as playerControlsActionTypes,
	TActionType as TPlayerControlsActionType,
} from '../PlayerControls/helpers';
import {
	actionTypes as linkoutControlsActionTypes,
	TActionType as TLinkoutControlsActionType,
} from '../LinkoutControls/helpers';

const PrototypePreview = ({
	action,
	type,
}: {
	action: TActionType | TPlayerControlsActionType | TLinkoutControlsActionType;
	type: 'interruption' | 'player-controls' | 'linkout-controls';
}) => {
	const videoRef = useRef(null);

	const actionFileName = useMemo(() => {
		if (type === 'interruption') {
			return actionTypes[action as TActionType];
		}
		if (type === 'player-controls') {
			return playerControlsActionTypes[action as TPlayerControlsActionType] || '';
		}
		if (type === 'linkout-controls') {
			return linkoutControlsActionTypes[action as TLinkoutControlsActionType] || '';
		}
		return '';
	}, [action, type]);

	const videoSource = `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/${type}/${actionFileName}.mp4`;

	return (
		<video
			ref={videoRef}
			src={videoSource}
			className='w-100 h-100 object-fit-contain'
			muted
			autoPlay
			loop
			poster={mobileFeedView}
			preload='auto'
			// @ts-ignore
			onCanPlay={() => videoRef?.current?.play()}
		/>
	);
};

export default PrototypePreview;
