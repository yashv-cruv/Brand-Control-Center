import { FC } from 'react';
import { IcEarth } from '@assets/icons/ic-earth';
import classNames from 'classnames';
import { useCommunityListStyles } from './styles';

interface BrandElementsProps {
	showEditButton?: any;
	nickname?: string;
	showTitle?: boolean;
}

export const PublicClip: FC<BrandElementsProps> = ({
	showEditButton,
	nickname,
	showTitle = true,
}) => {
	const { textSubtitle } = useCommunityListStyles();
	return (
		<div className='align-items-center d-flex'>
			{nickname && (
				<p className='mb-0 small text-gray-800 me-2'>
					{showEditButton ? 'Will be posted by' : 'Posted by'}
					<span className='text-gray-800 fw-medium bg-gray-200 padding-top-4 padding-bottom-4 padding-left-8 padding-right-8 border-radius-12 ms-2'>
						@{nickname}
					</span>
				</p>
			)}
			<span className='d-flex gap-2 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
				<IcEarth />
				{showTitle && <p className={classNames('mb-0 fs-6', textSubtitle)}>Public</p>}
			</span>
		</div>
	);
};
