import CustomClips from '@common/partial/OnboardSteps/BuildCommunities/CustomClips';
import React from 'react';
import Icon from '@components/icon/Icon';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import Tooltips from '@components/bootstrap/Tooltips';
import { generateShareUrl } from '@common/function/generateShareUrl';

interface GroupHeaderProps {
	title: string;
	slug: string;
	subTitle: string;
	isNew: boolean;
	count: number;
	aiGenerated: boolean;
	status: string;
	openEditGroup: () => void;
}

const GroupHeader: React.FC<GroupHeaderProps> = ({
	title,
	slug,
	isNew,
	subTitle,
	count,
	aiGenerated,
	status,
	openEditGroup,
}) => {
	return (
		<div className='d-flex justify-content-between'>
			<div>
				<h6 className='text-gray-900 fw-semibold'>
					{title}{' '}
					{aiGenerated && (
						<Tooltips
							title='This group has been curarated by AI and will be created once you approve a video.'
							placement='top'
							className='mb-3'>
							<Icon
								icon='AutoFixHigh'
								color='info'
								className='mx-2 cursor-pointer'
								size='lg'
							/>
						</Tooltips>
					)}
					{isNew && status !== 'approved' && (
						<Icon
							icon='Edit'
							className='mx-2 cursor-pointer'
							size='lg'
							onClick={openEditGroup}
						/>
					)}
					{status === 'approved' && (
						<ClipboardCopyIcon type='button' content={generateShareUrl('loop', slug)} />
					)}
					{count > 0 && (
						<Tooltips
							title={`${count} videos have been imported.`}
							placement='top'
							className='mb-3'>
							<span className='bg-primary text-white ms-2 fs-10px p-1 px-2 rounded-1'>
								{count}
							</span>
						</Tooltips>
					)}
				</h6>
				<p className='small text-gray-700 mb-0'>{subTitle}</p>
			</div>
			<div>
				<CustomClips type='acm' />
			</div>
		</div>
	);
};

export default GroupHeader;
