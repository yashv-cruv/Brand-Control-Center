import { getFilterStatusForEvent } from '../ImportVideos/helpers';

type TrackingEventParams = {
	postId: string;
	statusFilter: string;
	sourceType: string;
	[key: string]: any; // Allow additional properties
};

export function genericTrackingEvent({
	postId,
	sourceType,
	statusFilter,
	...rest
}: TrackingEventParams) {
	return {
		status_type: getFilterStatusForEvent(statusFilter ?? ''),
		source_type: sourceType,
		screen_name: 'Post Details Page',
		action_mode: 'single',
		selection_count: 1,
		video_id: postId,
		...rest,
	};
}
