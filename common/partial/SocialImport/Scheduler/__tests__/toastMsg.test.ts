import { describe, it, expect } from 'vitest';

import schedulerMessages from '../toastMsg';

describe('schedulerMessages', () => {
	describe('schedulerActions', () => {
		it('has a create success message', () => {
			expect(schedulerMessages.schedulerActions.create.success).toBe(
				'Scheduler created successfully.',
			);
		});

		it('has a create failure message', () => {
			expect(schedulerMessages.schedulerActions.create.failed).toBeTruthy();
		});

		it('has an edit success message', () => {
			expect(schedulerMessages.schedulerActions.edit.success).toBe(
				'Scheduler updated successfully.',
			);
		});

		it('has an edit failure message', () => {
			expect(schedulerMessages.schedulerActions.edit.failed).toBeTruthy();
		});

		it('has a delete success message', () => {
			expect(schedulerMessages.schedulerActions.delete.success).toBe(
				'Scheduler deleted successfully.',
			);
		});

		it('has a delete failure message', () => {
			expect(schedulerMessages.schedulerActions.delete.failed).toBeTruthy();
		});
	});

	describe('postScheduling', () => {
		it('has a schedulePost success message', () => {
			expect(schedulerMessages.postScheduling.schedulePost.success).toBe(
				'Post scheduled successfully.',
			);
		});

		it('has a schedulePost timeGap message mentioning 1.5 hours', () => {
			expect(schedulerMessages.postScheduling.schedulePost.timeGap).toContain('1.5 hours');
		});

		it('has a reschedulePost success message', () => {
			expect(schedulerMessages.postScheduling.reschedulePost.success).toBe(
				'Post rescheduled successfully.',
			);
		});

		it('has a reschedulePost timeGap message mentioning 5 minutes', () => {
			expect(schedulerMessages.postScheduling.reschedulePost.timeGap).toContain('5 minutes');
		});

		it('has a cancelScheduledPost success message', () => {
			expect(schedulerMessages.postScheduling.cancelScheduledPost.success).toBe(
				'Schedule cancelled.',
			);
		});
	});

	describe('rssFeed', () => {
		it('has a schedulePost success message', () => {
			expect(schedulerMessages.rssFeed.schedulePost.success).toBeTruthy();
		});

		it('has a schedulePost failed message', () => {
			expect(schedulerMessages.rssFeed.schedulePost.failed).toBeTruthy();
		});
	});

	describe('structure integrity', () => {
		it('exports a non-null object', () => {
			expect(schedulerMessages).toBeTruthy();
			expect(typeof schedulerMessages).toBe('object');
		});

		it('has all three top-level sections', () => {
			expect(schedulerMessages).toHaveProperty('schedulerActions');
			expect(schedulerMessages).toHaveProperty('postScheduling');
			expect(schedulerMessages).toHaveProperty('rssFeed');
		});

		it('every message field is a non-empty string', () => {
			const allMessages = [
				schedulerMessages.schedulerActions.create.success,
				schedulerMessages.schedulerActions.create.failed,
				schedulerMessages.schedulerActions.edit.success,
				schedulerMessages.schedulerActions.edit.failed,
				schedulerMessages.schedulerActions.delete.success,
				schedulerMessages.schedulerActions.delete.failed,
				schedulerMessages.postScheduling.schedulePost.success,
				schedulerMessages.postScheduling.schedulePost.description,
				schedulerMessages.postScheduling.schedulePost.failed,
				schedulerMessages.postScheduling.schedulePost.timeGap,
				schedulerMessages.postScheduling.reschedulePost.success,
				schedulerMessages.postScheduling.reschedulePost.description,
				schedulerMessages.postScheduling.reschedulePost.failed,
				schedulerMessages.postScheduling.reschedulePost.tryAgain,
				schedulerMessages.postScheduling.reschedulePost.timeGap,
				schedulerMessages.postScheduling.cancelScheduledPost.success,
				schedulerMessages.postScheduling.cancelScheduledPost.description,
				schedulerMessages.postScheduling.cancelScheduledPost.failed,
				schedulerMessages.rssFeed.schedulePost.success,
				schedulerMessages.rssFeed.schedulePost.description,
				schedulerMessages.rssFeed.schedulePost.failed,
			];

			allMessages.forEach((msg) => {
				expect(typeof msg).toBe('string');
				expect(msg.length).toBeGreaterThan(0);
			});
		});
	});
});
