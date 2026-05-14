import React from 'react';
import classNames from 'classnames';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { generatePath } from '@hooks/useBrandRouter';
import { useEmbedStore } from './store';
import { dashboardPagesMenu } from '../../../menu';

interface Embed {
	_id: string;
	name: string;
	style: string;
	type: string;
	brand_id: number;
	customization: any;
	__v: number;
}

interface EmbedCardProps {
	embed: Embed;
	selectedEmbed: string;
	setSelectedEmbed: (id: string) => void;
	setDeleteItemModal: (modalData: { name: string; id: string }) => void;
	setIsDeleteModalOpen: (isOpen: boolean) => void;
}

const ActiveBadge = () => {
	return (
		<span
			className='w-8px h-8px rounded-circle flex-shrink-0'
			style={{ backgroundColor: '#77CE1A' }}
		/>
	);
};

const EmbedCard: React.FC<EmbedCardProps> = ({
	embed,
	selectedEmbed,
	setSelectedEmbed,
	setDeleteItemModal,
	setIsDeleteModalOpen,
}: any) => {
	const { setEmbedData, setIsRedirection, setIsFormikDirty } = useEmbedStore();

	const copyCodeToClipboard = (id: string) => {
		navigator.clipboard
			.writeText(id)
			.then(() => {
				showNotification('Success!', 'Text copied to clipboard');
			})
			.catch((err) => {
				console.error('Failed to copy code: ', err);
			});
	};

	const handleKeyDown = (e: any) => {
		if (e.key === 'Enter' || e.key === ' ') {
			setSelectedEmbed(embed._id);
		}
	};

	const getEmbedType = () => {
		if (embed?.type === 'brand_feed') return 'Brand Feed';
		if (embed?.type === 'community_feed') return 'Community Feed';
		return 'Group Feed';
	};

	const getEmbedStyle = () => {
		if (embed?.style === 'standard_wall') return 'Standard Wall';
		if (embed?.style === 'feed') return 'Feed';
		return 'Carousel';
	};

	const EMBED_URL = generatePath(`${dashboardPagesMenu.grow.subMenu.embed.path}/${embed._id}`, {
		type: embed?.is_default ? 'isDefault' : 'isEdit',
	});
	// `${dashboardPagesMenu.grow.subMenu.embed.path}/${embed._id}${
	// 	embed?.is_default ? '?type=isDefault' : '?type=isEdit'
	// }`;

	return (
		<div
			className={classNames('card p-3 rounded-1 border d-flex gap-2 shadow-none mb-3', {
				'border-primary': embed._id === selectedEmbed,
			})}
			key={embed._id}
			onClick={() => setSelectedEmbed(embed._id)}
			onKeyDown={handleKeyDown}
			role='button'
			tabIndex={0}>
			<div className='d-flex justify-content-between'>
				<div className='d-flex flex-column flex-grow-1 gap-2'>
					<div className='d-flex align-items-center flex-grow-1 gap-1'>
						<h5 className='fw-semibold text-overflow-clamp-1 name wb-break-all m-0 pe-1'>
							{embed.name}
						</h5>
						{embed.is_live && <ActiveBadge />}
					</div>
					<p className='text-gray-900 mb-0'>
						{getEmbedType()}
						<span className='text-gray-500 mx-2'>&#8226;</span>
						{getEmbedStyle()}
					</p>
				</div>
				<Dropdown direction='start'>
					<DropdownToggle hasIcon={false}>
						<Button className='ad-card-action'>
							<Icon icon='MoreHoriz' className='ad-card-menu fs-4 border-0' />
						</Button>
					</DropdownToggle>
					<DropdownMenu className='py-2'>
						<DropdownItem className='px-2'>
							<Button
								icon={isReadOnlyField('onsite') ? 'RemoveRedEye' : 'Create'}
								isLight
								className='px-3 py-0'
								isDisable={!hasPermission('onsite', ['edit', 'view'], true)}
								tag='a'
								to={EMBED_URL}
								onClick={() => {
									setIsRedirection(false);
									setIsFormikDirty(false);
								}}>
								{isReadOnlyField('onsite') ? 'View Embed' : 'Edit Embed'}
							</Button>
						</DropdownItem>
						{embed?.is_default && (
							<DropdownItem className='px-2'>
								<Button
									icon='CustomDuplicate'
									isLight
									className='px-3 py-0'
									isDisable={!hasPermission('onsite', ['create', 'edit'])}
									tag='a'
									to={generatePath(dashboardPagesMenu.grow.subMenu.preview.path, {
										type: 'isDuplicate',
									})}
									// to='/grow/on-site/embed/preview?type=isDuplicate'
									onClick={() => {
										setEmbedData(embed);
										setIsRedirection(false);
										setIsFormikDirty(false);
									}}>
									Duplicate Embed
								</Button>
							</DropdownItem>
						)}
						<DropdownItem className='px-2'>
							<Button
								icon='ContentCopy'
								isLight
								className='px-3 py-0'
								onClick={() => copyCodeToClipboard(embed._id)}>
								Copy Embed ID
							</Button>
						</DropdownItem>
						{!embed?.is_default && (
							<DropdownItem className='px-2'>
								<Button
									isLight
									className='px-3 py-0'
									isDisable={!hasPermission('onsite', 'delete')}
									onClick={() => {
										setDeleteItemModal({ name: embed.name, id: embed._id });
										setIsDeleteModalOpen(true);
									}}>
									<Icon icon='Delete' className='me-1' />
									Delete Embed
								</Button>
							</DropdownItem>
						)}
					</DropdownMenu>
				</Dropdown>
			</div>
		</div>
	);
};

export default EmbedCard;
