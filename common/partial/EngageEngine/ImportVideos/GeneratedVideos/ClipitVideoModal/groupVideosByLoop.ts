export function groupVideosByLoop(data: any, selectedVideoIds: Set<string>): any {
	// Filter data based on selected video IDs
	const filteredVideos = data.filter((video: any) => selectedVideoIds?.has(video.id));

	// Reduce the filtered array to group by loop_id
	const loopMap = filteredVideos?.reduce((acc: any, video: any) => {
		const loopId = video.loop.id;
		if (!acc[loopId]) {
			acc[loopId] = [];
		}
		acc[loopId].push(video.id);
		return acc;
	}, {});

	// Convert the loopMap object into an array of { loop_id, videos }
	const loops = Object.entries(loopMap).map(([loop_id, videos]) => ({
		loop_id,
		videos,
	}));

	return loops ?? [];
}
