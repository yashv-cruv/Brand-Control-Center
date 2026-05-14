import { FC, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import CommunityCreatedModal from '@common/partial/Manage/Users/CommunityCreated';
import Badge from '@components/bootstrap/Badge';
import LoopCreatedModal from '@common/partial/Manage/Users/LoopCreated';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { COLORS } from '@styles/colors';
import { IUser, TPagination } from '../../../../type/common/user-type';

interface IUsersTable {
	filteredUsers: IUser[];
	handleRemove: (id: string) => void;
	viewType: number;
	setPaginationConfig: (config: TPagination) => void;
	paginationConfig: TPagination;
}

const useStyles = createUseStyles({
	button: {
		backgroundColor: COLORS.light100,
		'&:hover, &:focus': {
			backgroundColor: COLORS.gray700,
			'& $icon': {
				color: COLORS.white,
			},
		},
	},
});

const UsersTable: FC<IUsersTable> = ({
	filteredUsers,
	handleRemove,
	viewType,
	setPaginationConfig,
	paginationConfig,
}) => {
	const [createdCommunities, setCreatedCommunities] = useState<boolean>(false);
	const [createdLoops, setCreatedLoops] = useState<boolean>(false);
	const [userId, setUserId] = useState<string | null>(null);
	const [listType, setListType] = useState<string | null>(null);

	const classes = useStyles();
	const clipboard = useClipboard();

	const memberType = (type: number) => {
		const typeProperties: any = {
			1: { color: 'warning', icon: 'StarBorder', text: 'Brand Owner' },
			2: { color: 'info', icon: 'PeopleAlt', text: 'Creator' },
		};

		const properties = typeProperties[type];

		return properties ? (
			<Badge className='fw-medium' isLight color={properties.color}>
				<Icon size='lg' icon={properties.icon} /> {properties.text}
			</Badge>
		) : (
			<span>--</span>
		);
	};

	const headersMap: any = {
		0: ['Name', 'Type', 'Contact', 'Communities', 'Groups', 'Post', ''],
		1: ['Name', 'Contact', 'Community Created', 'Groups', 'Post', ''],
		2: ['Name', 'Community Joined', ''],
		3: ['Name', 'Groups Joined', 'Groups Created', ''],
	};

	const getHeaders = () => headersMap[viewType] || [];

	const getAvatarCell = (user: IUser) => (
		<td className='p-3'>
			<div className='align-items-center text- d-flex gap-2'>
				<Avatar
					src={
						user.is_avatar
							? `${process.env.NEXT_PUBLIC_MEDIA_URL}/webapp_assets/assets/avatar/${user.profile_image}.gif`
							: getWebpUrlForImage(user.profile_image_s || user.profile_image)
					}
					size={40}
					placeholder={PlaceholderImg}
					onError={(e) => onImageError(e, 'user')}
				/>
				<div className='d-flex flex-column'>
					<span className='text-gray-900'>{user.name}</span>
					<small className='text-gray-600'>@{user.nickname}</small>
				</div>
			</div>
		</td>
	);

	const getContactCell = (user: IUser) => (
		<td className='p-3'>
			<div className='d-flex flex-column'>
				<span className='text-gray-900'>{user.email || '--'}</span>
				<small className='text-gray-600'>{user.phone ? `+${user.phone}` : '--'}</small>
			</div>
		</td>
	);

	const getClickableCell = (value: number | undefined, onClick: () => void) => (
		<td className='p-3'>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
			<span
				onClick={value !== 0 ? onClick : undefined}
				className={`${value !== 0 && 'text-primary cursor-pointer'}`}>
				{value || '--'}
			</span>
		</td>
	);

	const getCells = (user: IUser) => {
		const cells = [getAvatarCell(user)];

		switch (viewType) {
			case 0:
				cells.push(
					<td className='p-3'>{memberType(user.user_type)}</td>,
					getContactCell(user),
					<td className='p-3'>{user.no_of_community_created || '--'}</td>,
					<td className='p-3'>{user.no_loop_created || '--'}</td>,
					<td className='p-3'>{user.no_of_post_created || '--'}</td>,
				);
				break;
			case 1:
				cells.push(
					getContactCell(user),
					getClickableCell(user.no_of_community_created, () => {
						setUserId(user.member_id);
						setListType('user_comunity_created');
						setCreatedCommunities(true);
					}),
					<td className='p-3'>{user.no_loop_created || '--'}</td>,
					<td className='p-3'>{user.no_of_post_created || '--'}</td>,
				);
				break;
			case 2:
				cells.push(
					getClickableCell(user.no_of_community_joined, () => {
						setUserId(user.member_id);
						setListType('user_community_joined');
						setCreatedCommunities(true);
					}),
				);
				break;
			case 3:
				cells.push(
					getClickableCell(user.no_of_loop_joined, () => {
						setUserId(user.member_id);
						setListType('user_joined_loop');
						setCreatedLoops(true);
					}),
					getClickableCell(user.no_loop_created, () => {
						setUserId(user.member_id);
						setListType('user_created_loop');
						setCreatedLoops(true);
					}),
				);
				break;
			default:
				break;
		}

		cells.push(
			<td className='p-3'>
				<Dropdown direction='start'>
					<DropdownToggle hasIcon={false}>
						<Button
							aria-label='More options'
							className={classNames(
								'px-2 border-radius-12 border-0',
								classes.button,
							)}>
							<Icon icon='MoreHoriz' className='fs-18px text-black' />
						</Button>
					</DropdownToggle>
					<DropdownMenu className='py-2'>
						<DropdownItem className='px-2' onClick={() => window.open(user.share_url)}>
							<Button>
								<Icon icon='AccountCircle' size='2x' className='me-2' />
								View Profile
							</Button>
						</DropdownItem>
						<DropdownItem
							className='px-2'
							onClick={() => {
								clipboard.copy(user.share_url);
								showNotification('Copied', 'Profile URL copied!');
							}}>
							<Button>
								<Icon icon='Share' size='2x' className='me-2' />
								Share
							</Button>
						</DropdownItem>
						{viewType === 1 && (
							<>
								<DropdownItem isDivider />
								<DropdownItem
									className='px-2'
									onClick={() => {
										handleRemove(user.member_id);
									}}>
									<Button>
										<Icon icon='Delete' size='2x' className='me-2' />
										Remove
									</Button>
								</DropdownItem>
							</>
						)}
					</DropdownMenu>
				</Dropdown>
			</td>,
		);

		return cells;
	};

	const headerToSortKeyMap: Record<string, string | null> = {
		Name: 'users',
		Type: 'type',
		Contact: 'contact',
		Communities: 'communities',
		'Community Created': 'communities',
		Groups: 'loops',
		'Groups Created': 'loops_created',
		Post: 'post',
		'Community Joined': 'communities_joined',
		'Groups Joined': 'loops_joined',
		'': null,
	};

	const handleSortClick = (header: string) => {
		let newSortBy = headerToSortKeyMap[header];
		let newSortDir: 'asc' | 'desc' | null;

		switch (paginationConfig.sortDir) {
			case null:
				newSortDir = 'asc';
				break;
			case 'asc':
				newSortDir = 'desc';
				break;
			case 'desc':
				newSortBy = null;
				newSortDir = null;
				break;
			default:
				newSortDir = null;
				break;
		}

		// Todo: Resolve this error once change sortBy type to string
		// @ts-ignore
		setPaginationConfig({ sortBy: newSortBy, sortDir: newSortDir });
	};

	return (
		<>
			<CommunityCreatedModal
				createdCommunities={createdCommunities}
				setCreatedCommunities={setCreatedCommunities}
				userId={userId}
				listType={listType}
			/>
			<LoopCreatedModal
				createdLoops={createdLoops}
				setCreatedLoops={setCreatedLoops}
				userId={userId}
				listType={listType}
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom table-hover'>
					<thead>
						<tr>
							{getHeaders().map((header: string) => (
								<th
									key={header}
									onClick={() => {
										if (header !== 'Contact') handleSortClick(header);
									}}
									className='text-gray-900 p-3'>
									<div className='d-flex gap-1 align-items-center'>
										{header}
										{header !== '' &&
											header !== 'Contact' &&
											(paginationConfig.sortBy ===
											headerToSortKeyMap[header] ? (
												<SvgCustomSort
													sortDir={paginationConfig.sortDir ?? ''}
												/>
											) : (
												<SvgCustomSort />
											))}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{filteredUsers.length === 0 ? (
							<tr>
								<td colSpan={getHeaders().length} className='p-3 text-center'>
									No data found
								</td>
							</tr>
						) : (
							filteredUsers.map((user) => (
								<tr key={user.member_id}>{getCells(user)}</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default UsersTable;
