import { FC } from 'react';
import dayjs from 'dayjs';
import Icon from '@components/icon/Icon';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { TUser } from '../type';

interface TViolation {
	label: string;
	reason: string;
}

interface TAIComment {
	created_at?: string;
	feedback?: {
		content?: {
			result?: {
				source?: {
					details?: {
						violations: TViolation[];
					}[];
				}[];
			}[];
		}[];
		users?: TUser[];
	};
}

interface AICommentProps {
	comment: { feedback: { ai?: TAIComment[]; users?: TUser[] } };
}

interface AccordionHeaderProps {
	title?: string;
	summary: string;
	isOpen: boolean;
	onToggle: () => void;
}

const AccordionHeader: FC<AccordionHeaderProps> = ({
	title = 'Reports',
	summary,
	isOpen,
	onToggle,
}) => {
	return (
		<div
			className='align-items-center cursor-pointer d-flex justify-content-between padding-bottom-15'
			onClick={onToggle}>
			<p className='text-gray-900 fw-semibold mb-0 small'>
				<Icon icon='InfoOutline' size='lg' color='danger' className='me-1 fs-4' /> {title}
			</p>
			<p className='small text-gray-900 mb-0 fw-medium'>
				{summary}{' '}
				<Icon
					className='fs-4'
					icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
					size='lg'
				/>
			</p>
		</div>
	);
};

const AIComments: FC<AICommentProps> = ({ comment }) => {
	const aiFeedback = comment.feedback.ai?.[0];
	if (!aiFeedback) return null;

	const createdAt = aiFeedback?.created_at
		? dayjs(aiFeedback.created_at).format('MMM D, YYYY, hh:mm A')
		: '-';

	const violations: TViolation[] =
		(aiFeedback?.feedback as any)?.[0]?.content?.result?.[0]?.source?.[0]?.details?.[0]
			?.violations ?? [];

	return (
		<div className='padding-top-15 padding-bottom-15 d-flex gap-3 border-top'>
			<div className='flex-shrink-1'>
				<Icon icon='AutoFixHigh' color='primary' size='2x' />
			</div>
			<div>
				<p className='small text-gray-600 mb-1'>AI Moderator Agent &#8226; {createdAt}</p>
				{violations.map((violation: TViolation, index: number) => (
					<div key={index} className={index !== violations.length - 1 ? 'mb-2' : ''}>
						<p className='mb-0 small text-gray-900 fw-medium'>{violation.label}</p>
						<p className='mb-0 small text-gray-600'>{violation.reason}</p>
					</div>
				))}
			</div>
		</div>
	);
};

const UserComments: FC<{ users: TUser[] }> = ({ users }) => {
	if (!users.length) return null;

	return (
		<div className='padding-top-15 padding-bottom-15 border-top'>
			{users.map((userReport, index) => (
				<div key={index} className='d-flex gap-2'>
					<Avatar
						src={validateAvatar(userReport.is_avatar, userReport.profile_image)}
						size={24}
						placeholder={PlaceholderImg}
						onError={(e) => onImageError(e, 'user')}
					/>
					<div>
						<p className='text-gray-500 small mb-0'>
							@{userReport.nickname} &#8226;{' '}
							{dayjs(userReport.created_at).format('MMM D, YYYY, hh:mm A') ?? '-'}
						</p>
						<p className='mb-0 small text-gray-900 fw-medium'>
							{userReport.feedback[0].text}
						</p>
					</div>
				</div>
			))}
		</div>
	);
};

export { AccordionHeader, AIComments, UserComments };
