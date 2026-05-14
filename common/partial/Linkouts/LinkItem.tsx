import Link from 'next/link';
import classNames from 'classnames';
import { type MouseEventHandler } from 'react';
import Icon from '@components/icon/Icon';

type LinkItemProps = {
	title?: string | null;
	link: string;
	hasImage?: boolean;
	containerWidth: number | null;
	onClick?: MouseEventHandler<HTMLAnchorElement>;
};

const LinkItem = ({ link, hasImage = false, title, onClick, containerWidth }: LinkItemProps) => {
	return (
		<Link
			target='_blank'
			href={link}
			className={classNames(
				'd-flex w-100 align-items-center justify-content-between gap-3 p-2 text-decoration-none border-radius-8',
				{
					'bg-gray-200': !hasImage,
				},
			)}
			onClick={onClick}
			rel='noreferrer'>
			<span className='d-flex align-items-center gap-2'>
				{!title && <Icon className='flex-shrink-0' icon='Link' size='lg' />}
				<p
					className='fw-medium m-0 text-truncate'
					style={{
						maxWidth: (containerWidth && `${(containerWidth - 12) / 1.5}px`) ?? '150px',
					}}>
					{title && title !== '' ? title : link}
				</p>
			</span>
			{!hasImage && <Icon icon='ArrowForwardIos' className='flex-shrink-0' />}
		</Link>
	);
};

export default LinkItem;
