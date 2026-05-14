type TCommunityProps = {
	community_id: string;
	name: string;
	handle: string;
	description: string;
	no_of_loops: number;
	no_of_members: number;
	no_of_videos: number;
	dp_s: string;
	position: number;
};

export function assignCommunityPositions(communities: TCommunityProps[]) {
	const newArr = communities.map((cmty: any, index: number) => {
		if (cmty.position === null) {
			return cmty;
		}
		return { ...cmty, position: index };
	});

	return newArr;
}

export function updateCommunityPosition(
	communities: any[],
	communityId: string,
	position: number | null,
) {
	return communities.map((el) => (el.community_id === communityId ? { ...el, position } : el));
}
