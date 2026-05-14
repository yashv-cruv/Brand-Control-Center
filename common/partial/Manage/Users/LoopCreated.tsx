/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-nested-ternary */
import React, { FC, useEffect, useState } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import Avatar from '@components/Avatar';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { onImageError } from '@common/function/onImageError';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import NoResultsState from '@common/partial/CommonNoResult';
import { getLoopsByUser } from '@lib/api/brand';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { IcEarth } from '@assets/icons/ic-earth';

interface CommunityCreatedModalProps {
	createdLoops: boolean;
	setCreatedLoops(val: boolean): void;
	userId: string | null;
	listType: string | null;
}

interface Access {
	action_id: number;
	access_type_id: number;
}

interface Loop {
	name: string;
	access: Access[];
}

interface Community {
	community_id: string;
	handle: string;
	name: string;
	description: string | null;
	color_code: string;
	text_color_code: string;
	dp: string | null;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	type: number;
	loops: Loop[];
}

const LoopCreatedModal: FC<CommunityCreatedModalProps> = ({
	createdLoops,
	setCreatedLoops,
	userId,
	listType,
}) => {
	const [communities, setCommunities] = useState<Community[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		const loadLoops = async () => {
			if (userId && (listType === 'user_created_loop' || listType === 'user_joined_loop')) {
				const payload = {
					user_id: userId,
					user_created_loop: listType === 'user_created_loop',
					user_joined_loop: listType === 'user_joined_loop',
				};
				setIsLoading(true);
				try {
					const res = await getLoopsByUser(payload);
					setCommunities(res.data.loops);
				} catch (err: any) {
					const errorCode = err.response?.data?.code;
					if (errorCode === '1003') {
						showNotification('Oops, something went wrong!', 'No Communities Found');
					}
				} finally {
					setIsLoading(false);
				}
			}
		};

		loadLoops();
	}, [userId, listType]);

	const filteredCommunities = communities.filter(
		(community) =>
			community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			community.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			community.loops.some((loop) =>
				loop.name.toLowerCase().includes(searchTerm.toLowerCase()),
			),
	);

	// eslint-disable-next-line react/no-unstable-nested-components
	const LoopPrivacyInfo = ({
		actionId,
		accessTypeId,
	}: {
		actionId: number;
		accessTypeId: number;
	}) => {
		let icon;
		let text;

		if (actionId === 3 && accessTypeId === 5) {
			icon = <IcEarth className='h-16px' />;
			text = 'Everyone';
		} else if (actionId === 4 && accessTypeId === 7) {
			icon = <Icon icon='Groups' size='lg' className='text-gray-600' />;
			text = 'Visible to community members only';
		} else {
			icon = <Icon icon='Moderators' size='lg' className='text-gray-600' />;
			text = 'Visible to Group Members only';
		}

		return (
			<div className='d-flex align-items-center gap-1'>
				{icon}
				<small className='text-gray-600'>{text}</small>
			</div>
		);
	};

	return (
		<OffCanvas
			setOpen={setCreatedLoops}
			isOpen={createdLoops}
			titleId='communityCreated'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setCreatedLoops}>
				<OffCanvasTitle id='communityCreated' className='text-gray-900'>
					{listType === 'user_created_loop' ? 'Groups Created' : 'Groups Joined'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<div className='mb-2 px-3'>
				<FormGroup>
					<InputGroup>
						<InputGroupText>
							<Icon
								className='text-black-50 fs-3'
								icon='Search'
								forceFamily='material'
							/>
						</InputGroupText>
						<Input
							id='searchInput'
							placeholder='Search'
							aria-label='Search'
							aria-describedby='addon1'
							value={searchTerm}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setSearchTerm(e.target.value)
							}
						/>
					</InputGroup>
				</FormGroup>
			</div>
			<OffCanvasBody>
				{isLoading ? (
					<div className='d-flex justify-content-center align-items-center h-50'>
						<Spinner />
					</div>
				) : filteredCommunities.length === 0 ? (
					<NoResultsState />
				) : (
					<div>
						{filteredCommunities.map((community) => (
							<div className='mt-4' key={community.community_id}>
								<div className='d-flex gap-3'>
									<Avatar
										src={community.dp ?? PlaceholderImg}
										size={40}
										placeholder={PlaceholderImg}
										onError={(e) => onImageError(e, 'user')}
									/>
									<div className='w-100'>
										<div className='d-flex justify-content-between align-items-center w-100'>
											<div className='d-flex flex-column w-100'>
												<div className='d-flex justify-content-between align-items-end'>
													<span className='text-body-emphasis fw-semibold text-black'>
														{community.name.length > 20
															? `${community.name.slice(0, 17)}...`
															: community.name}
													</span>
													<span className='d-flex gap-1 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
														{community.type === 2 ? (
															<Icon icon='Lock' size='lg' />
														) : (
															<IcEarth className='h-16px' />
														)}
														<small className='fw-medium'>
															{community.type === 2
																? 'Private'
																: 'Public'}
														</small>
													</span>
												</div>
												<small className='text-body-secondary fw-medium text-gray-600'>
													@{community.handle}
												</small>
											</div>
										</div>
									</div>
								</div>
								<DecorativeList curvatureMarginFromTop={0.5}>
									<div className='h-10px' />
									{community.loops.map((loop) => (
										<li
											className='bg-gray-100 margin-left-20 margin-bottom-10 border-radius-12 border-gray-300'
											style={{
												padding: '12px',
											}}
											key={loop.name}>
											<span className='text-body-emphasis fw-medium text-black'>
												{loop.name}
											</span>
											<LoopPrivacyInfo
												actionId={loop.access[0].action_id}
												accessTypeId={loop.access[0].access_type_id}
											/>
										</li>
									))}
								</DecorativeList>
							</div>
						))}
					</div>
				)}
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default LoopCreatedModal;
