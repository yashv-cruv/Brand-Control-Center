import { PlacementData, TCommunity } from '../types';

// Formats API response into dropdown-compatible data for Community Feed
export function formatCommunityFeed(data: PlacementData['communities']) {
	if (!data || data?.length === 0) return [];
	return data?.map((cmty) => ({
		community: {
			value: cmty.name,
			label: cmty.name,
			icon: cmty?.dp_m || cmty?.dp,
			id: cmty.uuid,
		},
	}));
}

type TCommunityLoopData = {
	community: TCommunity;
	loop_id: string;
	loop_name: string;
};

// Formats API response into dropdown-compatible data for Group Feed,
// grouping loops under their respective communities
export function formatGroupFeed(data: TCommunityLoopData[]) {
	if (!data || data?.length === 0) return [];

	const communityMap = new Map();

	data.forEach((item) => {
		// eslint-disable-next-line @typescript-eslint/naming-convention
		const { community, loop_id, loop_name } = item;

		const loopItem = { value: loop_name, label: loop_name, id: loop_id };

		if (communityMap.has(community.uuid)) {
			communityMap.get(community.uuid)?.loops.push(loopItem);
		} else {
			communityMap.set(community.uuid, {
				community,
				loops: [loopItem],
			});
		}
	});

	const result = Array.from(communityMap.values()).map(({ community, loops }) => ({
		community: {
			value: community.name,
			label: community.name,
			icon: community.dp,
			id: community.uuid,
		},
		group: loops,
	}));

	return result;
}
