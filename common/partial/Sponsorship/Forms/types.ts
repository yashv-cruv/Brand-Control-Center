import { FormikProps } from 'formik';
import {
	IEmbedItem,
	IPlacementItem,
} from '@common/partial/Settings/AdConfiguration/AdPlacementFilter';
import { TSponsorshipStatus } from '../constants';

export type TFormValues = {
	title: string;
	type: string;
	status: TSponsorshipStatus;
	brand: {
		brand_id: number;
		nickname: string;
		name: string;
		logo: string;
	} | null;
	placements: null | string[] | [];
	embeds: null | string[] | [];
	environments: string[];
	gtm_track_id: string;
	pixel_url: string;
	video_cpm: string;
	budget: string;
	start_date: string;
	end_date: string;
	pacing: 'asap' | 'evenly';
	payment_type: string;
	allow_content_after_takeover: boolean;
	is_activate_aggressive_preset?: boolean;

	// When edit
	selectedPlacements: IPlacementItem[] | null;
	selectedEmbeds: IEmbedItem[] | null;
	selectedPostIds: string[];
};

export type TFormik = FormikProps<TFormValues>;
