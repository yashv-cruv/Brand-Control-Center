import React from 'react';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Spinner from '@components/bootstrap/Spinner';
import classNames from 'classnames';

interface BrandCardProps {
	logo: string;
	name: string;
	communitiesCount?: number;
	displayArrowButton?: boolean;
	isLoading?: boolean;
	onBrandClick?: () => void;
}

const BrandCard = ({
	logo,
	name,
	communitiesCount,
	displayArrowButton,
	isLoading,
	onBrandClick,
}: BrandCardProps) => {
	return (
		<div
			className={classNames('bg-body border border-blue-300 border-radius-12', {
				'cursor-default': isLoading,
				'cursor-pointer': !isLoading && onBrandClick,
			})}
			style={{
				padding: '8px 12px',
				boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.10)',
			}}
			tabIndex={0}
			role='button'
			onClick={() => {
				if (isLoading) return;
				onBrandClick?.();
			}}
			onKeyDown={(e) => {
				if (isLoading) return;
				if (e.key === 'Enter' || e.key === ' ') {
					onBrandClick?.();
				}
			}}>
			<div className='d-flex align-items-center gap-3'>
				<Avatar
					src={logo || defaultImg('user')}
					size={40}
					onError={(e) => onImageError(e, 'user')}
				/>
				<div className='d-flex align-items-center justify-content-between flex-grow-1 gap-2'>
					<div
						className='d-flex flex-column justify-content-between align-items-start'
						style={{ minWidth: 0 }}>
						<p className='fs-14px text-gray-900 fw-semibold text-start text-overflow-clamp-1 wb-break-all m-0'>
							{name}
						</p>
						{communitiesCount !== undefined && (
							<span className='fs-10px text-gray-900'>
								{communitiesCount || 0} communities
							</span>
						)}
					</div>

					{displayArrowButton && (
						<Button className='p-1 border-0' isDisable>
							{isLoading ? (
								<Spinner isSmall />
							) : (
								<Icon
									icon='ArrowForwardIos'
									className='text-gray-900 w-12px h-12px'
								/>
							)}
						</Button>
					)}
				</div>
			</div>
		</div>
	);
};

export { BrandCard };
