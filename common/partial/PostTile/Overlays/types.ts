import { IButtonProps } from '@components/bootstrap/Button';
import { IChecksProps } from '@components/bootstrap/forms/Checks';
import { TImportSource, TStatus } from '../types';

export interface ICheckbox extends IChecksProps {
	showCheckbox?: boolean;
}

export interface IViewButton extends IButtonProps {}

// Deep Partial utility type - makes all nested keys optional
export type DeepPartial<T> = {
	[P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Generic For Post Prop
export type TPostDetails = {
	id: string;
	shareUrl: string;
	status: TStatus;
	restored: boolean;
	scheduled: boolean;
	duration: number;
	community: {
		dp: string;
		handle: string;
		name: string;
		type: number;
	};
	group: {
		name: string;
		actions: { access_type_id: number; action_id: number }[];
	};
	metadata: {
		description: string;
		avatar: string;
		isAvatar: boolean;
		title: string;
		subtitle: string;
	};
	viralScore: {
		final_score: number;
		flow: number;
		hook: number;
		trend: number;
		value: number;
	} | null;
};

export interface ICuratePostOverlay {
	importSource: TImportSource;
	checkbox: ICheckbox;
	actionButton: IViewButton;
	postDetails: Partial<TPostDetails>;
}

export interface ICompactCuratePostTileOverlay {
	checkbox: ICheckbox;
	actionButton: IViewButton;
	postDetails: Partial<TPostDetails>;
}

export interface IManagePostOverlay {
	checkbox: ICheckbox;
	// actionButton: IViewButton;
	postDetails: Partial<TPostDetails>;
	paths: {
		editPost: string;
	};
	deleteAction: () => void;
}

export interface ISponsoredPostOverlay {
	checkbox?: ICheckbox;
	postDetails: DeepPartial<TPostDetails>;
}
