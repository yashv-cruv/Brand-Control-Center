import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';

type TBrandHandleSize = 'sm' | 'md' | 'lg';

const SIZE_CONFIG: Record<TBrandHandleSize, { avatar: number; nameCls: string; iconCls: string }> =
	{
		sm: { avatar: 16, nameCls: 'fs-10px', iconCls: 'w-10px h-10px' },
		md: { avatar: 20, nameCls: 'fs-12px', iconCls: 'w-12px h-12px' },
		lg: { avatar: 24, nameCls: 'fs-14px', iconCls: 'w-14px h-14px' },
	};

export const BrandHandle = ({
	avatar,
	name,
	size = 'md',
}: {
	avatar: string;
	name: string;
	size?: TBrandHandleSize;
}) => {
	const config = SIZE_CONFIG[size];

	return (
		<div className='d-flex align-items-center gap-1 bg-light-100 rounded width-fit-content p-1'>
			<Avatar
				src={avatar || defaultImg('user')}
				onError={(e) => onImageError(e, 'user')}
				size={config.avatar}
			/>
			<span className={`${config.nameCls} fw-medium`}>{name}</span>
			<Icon icon='Verified' color='primary' className={config.iconCls} />
		</div>
	);
};
