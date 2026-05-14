type SchedulerMessages = {
	schedulerActions: {
		create: {
			success: string;
			failed: string;
		};
		edit: {
			success: string;
			failed: string;
		};
		delete: {
			success: string;
			failed: string;
		};
	};
	postScheduling: {
		schedulePost: {
			success: string;
			description: string;
			failed: string;
			timeGap: string;
		};
		reschedulePost: {
			success: string;
			description: string;
			failed: string;
			tryAgain: string;
			timeGap: string;
		};
		cancelScheduledPost: {
			success: string;
			description: string;
			failed: string;
		};
	};
	rssFeed: {
		schedulePost: {
			success: string;
			description: string;
			failed: string;
		};
	};
};

const schedulerMessages: SchedulerMessages = {
	schedulerActions: {
		create: {
			success: 'Scheduler created successfully.',
			failed: 'Couldn’t save the scheduler. Please try again.',
		},
		edit: {
			success: 'Scheduler updated successfully.',
			failed: 'Couldn’t save the scheduler. Please try again.',
		},
		delete: {
			success: 'Scheduler deleted successfully.',
			failed: 'Couldn’t delete the scheduler. Please try again.',
		},
	},
	postScheduling: {
		schedulePost: {
			success: 'Post scheduled successfully.',
			description: 'Your post will be published at the scheduled time.',
			failed: 'Failed to schedule post!',
			timeGap:
				'Failed to schedule the post. Please choose a time at least 1.5 hours ahead based on the selected timezone.',
		},
		reschedulePost: {
			success: 'Post rescheduled successfully.',
			description: 'Your post will be published as per the selected schedule.',
			failed: 'Failed to Rescheduled post!',
			tryAgain: 'Failed to Reschedule post, please try again.',
			timeGap:
				'Failed to reschedule the post. Please choose a time at least 5 minutes ahead based on the selected timezone.',
		},
		cancelScheduledPost: {
			success: 'Schedule cancelled.',
			description: 'Your post is no longer scheduled to be published.',
			failed: 'Failed to cancel schedule post!',
		},
	},
	rssFeed: {
		schedulePost: {
			success: 'Your schedular was successfully set and videos are being imported.',
			description: 'Your videos are being imported from your RSS feed',
			failed: 'Failed to schedule post!',
		},
	},
};

export default schedulerMessages;
