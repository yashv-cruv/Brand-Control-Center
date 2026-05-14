import { ComponentProps } from 'react';

export type TVariant = 'ManagePost' | 'CuratePost';
export type TSize = 'md' | 'lg';
export type TStatus = 'approved' | 'failed' | 'pending' | 'rejected' | 'scheduled';
export type TImportSource = 'social-import' | 'uploads' | 'clipit';

export interface IBottomAnimatedOverlayLayout extends ComponentProps<'div'> {}

export interface IStatusTag extends ComponentProps<'div'> {
	status: TStatus;
	size?: TSize;
}
