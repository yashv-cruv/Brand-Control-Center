import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import PlayerControls from '@common/partial/Settings/PlayerControls';
import { getPlayerControlsAPI } from '@lib/api/v2/settings';
import { flattenObject } from '@common/function/formikUtils';
import PlayerControlsInitialLoader from '@common/partial/Settings/PlayerControls/InitialLoader';
import SettingsLayout from '../Layout';

const Index: NextPage = () => {
	const [playerControls, setPlayerControls] = useState<any>({});

	const getPlayerContorls = async () => {
		await getPlayerControlsAPI()
			.then(({ code, data }) => {
				if (code === 200 && data) {
					setPlayerControls({
						mobile: data.mobile_configs ? flattenObject(data.mobile_configs) : {},
						web: data.web_configs ? flattenObject(data.web_configs) : {},
						reaction_type: data.reaction_type ?? 'spark',
					});
				} else {
					console.error('Invalid API response:', { code, data });
					setPlayerControls({});
				}
			})
			.catch((error) => {
				console.error('Error fetching player controls:', error);
				setPlayerControls({});
			});
	};

	useEffect(() => {
		getPlayerContorls();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<SettingsLayout>
			{!playerControls?.web || !playerControls?.mobile ? (
				<PlayerControlsInitialLoader />
			) : (
				<PlayerControls
					web={playerControls.web || {}}
					mobile={playerControls.mobile || {}}
					reactionType={playerControls?.reaction_type || 'spark'}
					onSaveSuccess={getPlayerContorls}
				/>
			)}
		</SettingsLayout>
	);
};

export default Index;
