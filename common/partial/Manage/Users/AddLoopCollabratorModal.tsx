/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import React, { FC, useEffect, useState } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import UserInvitation from '@components/UserInvitation';
import Button from '@components/bootstrap/Button';
import { bccCbCollaboratorInviteAPI } from '@lib/api/onbordingstep';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import { IcEarth } from '@assets/icons/ic-earth';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import { getLoopsByUser } from '@lib/api/brand';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import Spinner from '@components/bootstrap/Spinner';
import NoResultsState from '@common/partial/CommonNoResult';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';

interface AddLoopCollaboratorModalProps {
	isOpenAddLC: boolean;
	setIsOpenAddLC(val: boolean): void;
	resetPage?: () => void;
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

const SelectCommunity = ({
	communityList,
	selectedLoops,
	setSelectedLoops,
	searchTerm,
	isLoading,
}: {
	communityList: any;
	selectedLoops: any;
	setSelectedLoops: React.Dispatch<React.SetStateAction<any>>;
	searchTerm: string;
	isLoading: boolean;
}) => {
	const handleCardClick = (loopId: string) => {
		setSelectedLoops((prevSelectedLoops: any) => {
			const isSelected = prevSelectedLoops.some((loop: any) => loop.loop_id === loopId);

			if (isSelected) {
				return prevSelectedLoops.filter((loop: any) => loop.loop_id !== loopId);
			}
			const selectedCommunity = communityList
				.flatMap((community: any) => community.loops)
				.find((loop: any) => loop.loop_id === loopId);
			if (selectedCommunity) {
				return [...prevSelectedLoops, selectedCommunity];
			}

			return prevSelectedLoops;
		});
	};

	const filteredLoops = communityList.filter(
		(community: any) =>
			community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			community.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			community.loops.some((loop: any) =>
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

	if (isLoading)
		return (
			<div className='d-flex justify-content-center align-items-center mt-3'>
				<Spinner color='primary' />
			</div>
		);

	return (
		<div className='h-100'>
			{filteredLoops.length === 0 ? (
				<NoResultsState />
			) : (
				<div>
					{filteredLoops.map((community: any) => (
						<div className='mt-4' key={community.community_id}>
							<div className='d-flex gap-3'>
								<Avatar
									src={getWebpUrlForImage(community.dp) ?? PlaceholderImg}
									size={40}
									placeholder={PlaceholderImg}
									onError={(e) => onImageError(e, 'user')}
								/>
								<div className='w-100'>
									<div className='d-flex justify-content-between align-items-center w-100'>
										<div className='d-flex flex-column w-100'>
											<div className='d-flex justify-content-between align-items-end'>
												<span className='text-body-emphasis fw-semibold text-black text-nowrap text-overflow-clamp-1 wb-break-all'>
													{community.name}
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
								{community.loops.map((loop: any) => (
									<li
										className='d-flex justify-content-between align-items-center bg-gray-100 margin-bottom-10 margin-left-20 border-radius-12 border-gray-300 cursor-pointer'
										style={{
											padding: '12px',
										}}
										onClick={() => handleCardClick(loop.loop_id)}
										key={loop.name}>
										<div>
											<span className='text-body-emphasis fw-medium text-black'>
												{loop.name}
											</span>

											<LoopPrivacyInfo
												actionId={loop.access[0].action_id}
												accessTypeId={loop.access[0].access_type_id}
											/>
										</div>
										<Icon
											size='lg'
											className='flex-shrink-0'
											color={
												selectedLoops.some(
													(selectedLoop: any) =>
														selectedLoop.loop_id === loop.loop_id,
												)
													? 'info'
													: 'light'
											}
											icon={
												selectedLoops.some(
													(selectedLoop: any) =>
														selectedLoop.loop_id === loop.loop_id,
												)
													? 'CheckCircleFilled'
													: 'RadioButtonUnchecked'
											}
										/>
									</li>
								))}
							</DecorativeList>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

const AddLoopCollaboratorModal: FC<AddLoopCollaboratorModalProps> = ({
	isOpenAddLC,
	setIsOpenAddLC,
	resetPage,
}) => {
	const [step, setStep] = useState('SELECT_LOOP');
	const [isLoading, setIsLoading] = useState(false);
	const [communityList, setCommunityList] = useState<Community[]>([]);
	const [showMore, setShowMore] = useState(false);
	const [selectedLoops, setSelectedLoops] = useState<string[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const loopsToShow = showMore ? (selectedLoops ?? []) : (selectedLoops?.slice(0, 8) ?? []);

	useEffect(() => {
		if (isOpenAddLC) {
			setStep('SELECT_LOOP');
			setSelectedLoops([]);
			setIsLoading(true);
			getLoopsByUser({})
				.then((data: any) => {
					if (data.code === 200) {
						setCommunityList(data.data.loops);
					}
				})
				.catch((error: any) => {
					console.error('GET COMMUNITIES ERROR::', error);
				})
				.finally(() => setIsLoading(false));
		}

		return () => {
			setSearchTerm('');
		};
	}, [isOpenAddLC]);

	const reactNodes = {
		headerChildren: (
			<OffCanvasHeader className='p-0 pb-4' setOpen={setIsOpenAddLC}>
				<OffCanvasTitle id='upcomingEdit'>
					<Icon
						icon='ArrowBack'
						size='lg'
						className='me-3 cursor-pointer'
						onClick={() => setStep('SELECT_LOOP')}
					/>
					Add Members
				</OffCanvasTitle>
			</OffCanvasHeader>
		),
		cancelChildren: (
			<Button
				type='button'
				color='primary'
				isLink
				className='mx-2'
				onClick={() => setIsOpenAddLC(false)}>
				Cancel
			</Button>
		),
		listOfCommunities: (
			<div>
				<div className='py-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<p className='fw-semibold'>Selected Groups</p>
				<div className='d-flex flex-wrap gap-2'>
					{loopsToShow.map((item: any) => (
						<div
							key={item.loop_id}
							className='d-flex align-items-center gap-1 rounded-5 bg-light-100'
							style={{
								padding: '6px 10px 6px 8px',
							}}>
							<span className='text-gray-700 fw-normal'>{item.name}</span>
						</div>
					))}
					{selectedLoops !== null && selectedLoops?.length > 8 && (
						<div
							className='d-flex align-items-center gap-1 rounded-5 bg-light-100 cursor-pointer'
							role='button'
							tabIndex={0}
							style={{
								padding: '4px 8px 4px 6px',
							}}
							onClick={() => {
								setShowMore(!showMore);
							}}
							onKeyDown={(event) => {
								if (event.key === 'Enter' || event.key === ' ') {
									setShowMore(!showMore);
								}
							}}>
							<span className='text text-primary'>
								{showMore ? 'View Less' : `${selectedLoops.length - 8}+ More`}
							</span>
						</div>
					)}
				</div>
			</div>
		),
	};

	const listOfLoops = selectedLoops.map((item: any) => item.loop_id);

	return (
		<OffCanvas
			setOpen={setIsOpenAddLC}
			isOpen={isOpenAddLC}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			{step === 'SELECT_LOOP' ? (
				<div className='d-flex flex-column h-100'>
					<OffCanvasHeader setOpen={setIsOpenAddLC}>
						<OffCanvasTitle id='upcomingEdit'>Select Groups</OffCanvasTitle>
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
					<OffCanvasBody className='flex-grow-1 overflow-auto'>
						<SelectCommunity
							communityList={communityList}
							selectedLoops={selectedLoops}
							setSelectedLoops={setSelectedLoops}
							searchTerm={searchTerm}
							isLoading={isLoading}
						/>
					</OffCanvasBody>
					<div className='px-3'>
						<Button
							type='button'
							color='primary'
							className='px-4 my-3'
							isDisable={selectedLoops.length === 0}
							onClick={() => {
								setStep('Modal');
							}}>
							Next
						</Button>
					</div>
				</div>
			) : (
				<OffCanvasBody className='h-100'>
					<UserInvitation
						workflowName={
							selectedLoops?.length > 1
								? 'added-as-member-to-multiple-groups'
								: 'added-as-group-member'
						}
						modalType='loop'
						reactNodes={reactNodes}
						apiCallFunction={bccCbCollaboratorInviteAPI}
						listOfLoops={listOfLoops ?? []}
						fileUploadConfig={{
							maxFileSize: 50,
							uploadPath: 'uploads/brands/loop_collaborators_invitation/',
							types: ['csv'],
						}}
						resetPage={() => {
							if (resetPage) resetPage();
						}}
						onSuccess={() => {
							setIsOpenAddLC(false);
						}}
						selectedLoops={selectedLoops}
					/>
				</OffCanvasBody>
			)}
		</OffCanvas>
	);
};

export default AddLoopCollaboratorModal;
