import { createUseStyles } from 'react-jss';
import * as Yup from 'yup';

export const validationSchema = Yup.object({
	video_autoplay__auto_play_after: Yup.number().when('video_autoplay__type', {
		is: (val: string) => val.toString() === '3',
		then: (schema: Yup.NumberSchema) => {
			return schema
				.required('Required')
				.min(1, `Limit exceeds. Minimum value is 1`)
				.max(5, `Limit exceeds. Maximum value is 5`);
		},
		otherwise: (schema: Yup.NumberSchema) => schema.notRequired(),
	}),

	feed_video_play__swipe_after: Yup.number().when('feed_video_play__type', {
		is: (val: string) => val.toString() === '2',
		then: (schema: Yup.NumberSchema) => {
			return schema
				.required('Required')
				.min(1, `Limit exceeds. Minimum value is 1`)
				.max(5, `Limit exceeds. Maximum value is 5`);
		},
		otherwise: (schema: Yup.NumberSchema) => schema.notRequired(),
	}),
});

export const playerControlsStyles = createUseStyles({
	inputWrapper: {
		/* Removed right side padding from input when is-valid, is-invalid */
		'& .form-control.is-invalid': {
			paddingRight: '1rem',
		},
		'& .form-control.is-valid': {
			paddingRight: '1rem',
		},

		/* Hide error message for input field */
		'& .invalid-feedback': {
			display: 'none',
		},
	},
});

/* Common function used in both Player Controls & Guided Onboarding Controls forms */
export const handleOnChange = (
	e: React.ChangeEvent<HTMLInputElement>,
	formik: any,
	min: number = 1,
	max: number = 5,
) => {
	let value = parseFloat(e.target.value);

	formik.setFieldTouched(e.target.name, true);

	// Check if the input is not a valid number (NaN)
	if (Number.isNaN(value)) {
		// If not a valid number, clear the field
		formik.handleChange(e);
		return;
	}

	// Apply custom bounds for the value:
	// - Ensure the value is at least 1 (using Math.max)
	// - Ensure the value doesn't exceed 5 (using Math.min)
	value = Math.min(Math.max(value, min), max);

	// Set the value using handleChange after applying the custom logic
	formik.setFieldValue(e.target.name, value);
};

/* Common function used in both Player Controls & Guided Onboarding Controls forms */
export const handleOnKeyDownForInteger = (e: React.KeyboardEvent<HTMLInputElement>) => {
	if (e.key === '-' || e.key === '+' || e.key === '.') {
		e.preventDefault();
	}
};

export type TActionType = keyof typeof actionTypes;

/* field__name __ value */
export const actionTypes = {
	video_autoplay__type__1: 'video-autoplay-always',
	video_autoplay__type__2: 'video-autoplay-never',
	video_autoplay__type__3: 'video-autoplay-custom',
	video_autoplay__auto_play_after: 'video-autoplay-custom',
	feed_video_play__type__video_loop: 'video-play-in-feed-video-loop',
	feed_video_play__repeat_video: 'video-play-in-feed-video-loop',
	feed_video_play__type__auto_swipe: 'video-play-in-feed-auto-swipe',
	feed_video_play__swipe_after: 'video-play-in-feed-auto-swipe',
	tap_behavior__mute_unmute: 'tap-behavior-mute-unmute',
	tap_behavior__play_pause: 'tap-behavior-play-pause',
	spark: 'spark',
	like: 'like',
	thumbs_up: 'thumbs_up',
	laugh: 'laugh',
	support: 'support',
	default: 'player-controls-default',
};

// Function to create the config object
export const createConfig = (values: any) => ({
	video_aspect_ratio: values.video_aspect_ratio,
	video_autoplay__type: Number(values.video_autoplay__type),
	video_autoplay__auto_play_after: values.video_autoplay__auto_play_after || 2,
	is_start_with_sound: values.is_start_with_sound,
	feed_video_play__type: Number(values.feed_video_play__type),
	feed_video_play__repeat_video: values.feed_video_play__repeat_video,
	feed_video_play__swipe_after: values.feed_video_play__swipe_after || 5,
	tap_behavior: Number(values.tap_behavior),
	share_transcript_enabled: values.share_transcript_enabled,
	playback_speed_enabled: values.playback_speed_enabled,
	resume_playback_from: Number(values.resume_playback_from),
});
