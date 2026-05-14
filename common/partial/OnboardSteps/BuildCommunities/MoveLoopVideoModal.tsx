import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import SearchInput from '@components/forms/SearchInput';
import Badge from '@components/bootstrap/Badge';
import Alert from '@components/bootstrap/Alert';
import showNotification from '@components/extras/showNotification';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import NoSearchFoundIcon from '@assets/images/no-search-found.png';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { eeGetCommunitySearchAPI, eeGetLoopSearchAPI, moveVideoAPI } from './api';
import { useModal } from '../../../../context/modalHandlerContext';

interface IModalProps {
	videoId: string[];
	modalStatus: boolean;
	setModalStatus(val: boolean): void;
	onSuccess: (arg: { groupId: string }) => void;
	onFailure?: (arg: { groupId: string }) => void;
	handleLastStepCompletion?: () => void;
}

type TStep = 'SELECT_COMMUNITY' | 'SELECT_LOOP' | 'SUCCESS';

type TCommunity = {
	id: string;
	profile_image: string;
	name: string;
	handle: string;
	is_new: boolean;
	destination_brand: {
		logo: string;
		name: string;
	};
};

type TCommunityList = {
	selected: { id: string } | null;
	communities: TCommunity[] | [];
	isLoading: boolean;
	handleOnSelect: (arg: TCommunity) => void;
	onClickModal?: () => void;
};

type TLoop = {
	id: string;
	name: string;
	description: string;
	is_new: boolean;
};

type TLoopList = {
	selectedLoop: { id: string } | null;
	community: TCommunity;
	data: TLoop[] | [];
	hasSelection?: boolean;
	hasSearch?: boolean;
	hasFailed?: boolean;
	isLoading: boolean;
	inputSearchValue?: string;
	handleOnSelect?: (arg: unknown) => void;
	handleSearch?: (str: string) => void;
	onClickModal?: () => void;
};

const CommunityList = ({
	selected,
	communities,
	isLoading,
	handleOnSelect,
	onClickModal,
}: TCommunityList) => {
	if (isLoading) {
		return (
			<div
				className='d-flex align-items-center justify-content-center'
				style={{ minHeight: 260 }}>
				<Spinner color='primary' />
			</div>
		);
	}

	if (communities.length === 0) {
		return (
			<div
				className='text-center bg-gray-100 rounded-1 '
				style={{ paddingTop: '80px', paddingBottom: '80px' }}>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img src={NoSearchFoundIcon} alt='NoSearchFoundIcon' height={60} />
				<p className='m-0 text-gray-900 fw-semibold mt-3'>No Results Found</p>
				<small className='text-gray-600'>Please try different keywords</small>
			</div>
		);
	}

	return (
		<div>
			{communities.map((community) => (
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
				<div
					key={community.id}
					className={classNames(
						'border p-3 mt-3 rounded d-flex align-items-center cursor-pointer gap-3',
						{
							'bg-light border-info': selected?.id === community?.id,
						},
					)}
					onClick={() => handleOnSelect(community)}>
					<Icon
						className='flex-shrink-0'
						size='lg'
						color={selected?.id === community?.id ? 'info' : 'light'}
						icon={
							selected?.id === community?.id
								? 'RadioButtonCheckedAlt'
								: 'RadioButtonUncheckedAlt'
						}
					/>
					<Avatar
						src={
							getWebpUrlForImage(community?.profile_image) ?? defaultImg('community')
						}
						size={40}
						placeholder={defaultImg('community')}
						onError={(e) => onImageError(e, 'community')}
					/>
					<div className='w-100'>
						<div className='d-flex justify-content-between align-items-center w-100'>
							<div className='d-flex justify-content-between w-100'>
								<div className='d-flex flex-column'>
									<span className='text-body-emphasis fw-semibold'>
										{community && community?.name?.length > 30
											? `${community?.name?.slice(0, 30)}...`
											: community?.name || 'THIS IS A COMMUNITY'}
										{community?.is_new && (
											<Badge
												color='success'
												isLight
												className='border fw-medium border-success-subtle bg-l25-success ms-2'
												rounded={1}>
												New
											</Badge>
										)}
									</span>
									<small className='text-body-secondary fw-medium text-gray-600'>
										@{community?.handle || ''}
									</small>
								</div>
								<div className='align-items-center bg-gray-100 d-flex gap-2 p-2 rounded-5'>
									<Avatar
										src={
											getWebpUrlForImage(community.destination_brand?.logo) ??
											defaultImg('community')
										}
										size={24}
										placeholder={defaultImg('community')}
										onError={(e) => onImageError(e, 'community')}
									/>
									{community.destination_brand?.name}
								</div>
							</div>
						</div>
					</div>
				</div>
			))}
			<Button
				onClick={() => {
					if (onClickModal) onClickModal();
				}}
				color='primary'
				isOutline
				className='border text-gray-800 px-3 py-3 w-100 mt-3 text-start bg-transparent'>
				<span className='bg-primary-subtle w-40px h-40px p-2 d-inline-block border-radius-12 me-3'>
					<Icon icon='Add' size='2x' color='primary' />
				</span>
				Create a new Community
			</Button>
		</div>
	);
};

const LoopList = ({
	selectedLoop,
	community,
	data,
	hasSelection = true,
	hasSearch = true,
	hasFailed = false,
	isLoading,
	inputSearchValue,
	handleOnSelect,
	handleSearch,
	onClickModal,
}: TLoopList) => {
	if (isLoading) {
		return (
			<div
				className='d-flex align-items-center justify-content-center'
				style={{ minHeight: 260 }}>
				<Spinner color='primary' />
			</div>
		);
	}

	return (
		<div className='mt-4' key={community.id}>
			<div className='d-flex gap-3'>
				<Avatar
					src={getWebpUrlForImage(community?.profile_image) ?? defaultImg('community')}
					size={40}
					placeholder={defaultImg('community')}
					onError={(e) => onImageError(e, 'community')}
				/>
				<div className='w-100'>
					<div className='d-flex justify-content-between align-items-center w-100'>
						<div className='d-flex flex-column w-100'>
							<div className='d-flex align-items-start gap-2'>
								<span className='text-body-emphasis fw-semibold text-black text-overflow-clamp-1'>
									{community.name}
								</span>
								{/* <CommunityTypeInfo type={community?.type ?? null} /> */}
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
				{hasSearch && (
					<div className='ms-4 py-3'>
						<SearchInput
							id='community-search'
							value={inputSearchValue ?? ''}
							onChange={(val) => handleSearch && handleSearch(val)}
						/>
					</div>
				)}

				{data?.length === 0 && inputSearchValue !== '' && (
					<li
						className='text-center bg-gray-100 rounded-1 margin-left-20'
						style={{ paddingTop: '80px', paddingBottom: '80px' }}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={NoSearchFoundIcon} alt='NoSearchFoundIcon' height={60} />
						<p className='m-0 text-gray-900 fw-semibold mt-3'>No Results Found</p>
						<small className='text-gray-600'>Please try different keywords</small>
					</li>
				)}

				{data.length === 0 && inputSearchValue === '' && (
					<li
						className='text-center bg-gray-100 rounded-1 '
						style={{ marginLeft: 20, paddingTop: '80px', paddingBottom: '80px' }}>
						<p className='m-0 text-gray-900 fw-semibold mt-3'>No Groups Found</p>
					</li>
				)}

				{data.length > 0 &&
					data?.map((loop: TLoop) => (
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
						<li
							className={classNames(
								'd-flex align-items-center gap-2 border-gray-300 border-radius-12 margin-bottom-10 margin-left-20 border',
								{
									'bg-light border-primary':
										!hasFailed && hasSelection && selectedLoop?.id === loop.id,
									'cursor-pointer': hasSelection,
									'bg-gray-100': !hasSelection,
									'border-danger': hasFailed && selectedLoop?.id === loop.id,
								},
							)}
							style={{
								padding: '12px',
							}}
							onClick={() => handleOnSelect && handleOnSelect(loop)}
							key={loop.name}>
							{hasSelection && (
								<Icon
									size='lg'
									className='flex-shrink-0'
									color={
										selectedLoop && selectedLoop.id === loop.id
											? 'info'
											: 'light'
									}
									icon={
										selectedLoop && selectedLoop.id === loop.id
											? 'RadioButtonCheckedAlt'
											: 'RadioButtonUncheckedAlt'
									}
								/>
							)}
							<div className='d-flex align-items-center justify-content-between w-100'>
								<div className='d-flex flex-column me-2'>
									<span className='fw-medium text-black d-flex align-items-center gap-2'>
										{loop.name}
										{loop.is_new && (
											<Badge
												color='success'
												isLight
												className='border fw-medium border-success-subtle bg-l25-success'
												rounded={1}>
												New
											</Badge>
										)}
									</span>

									<small className='text-gray-700 text-overflow-clamp-1'>
										{loop.description || '--'}
									</small>
								</div>
							</div>
						</li>
					))}
				<li className='margin-left-20'>
					<Button
						onClick={() => {
							if (onClickModal) onClickModal();
						}}
						color='primary'
						isOutline
						className='border text-gray-800 px-3 py-3 w-100 text-start bg-transparent'>
						<span className='bg-primary-subtle w-40px h-40px p-2 d-inline-block border-radius-12 me-3'>
							<Icon icon='Add' size='2x' color='primary' />
						</span>
						Create a new Group
					</Button>
				</li>
			</DecorativeList>
		</div>
	);
};

const AlertMessages = ({
	type,
	name,
	selectedVideos = 0,
}: {
	type: 'SELECT' | 'SUCCESS' | 'FAILED';
	name?: string;
	selectedVideos: number;
}) => {
	const videoText = selectedVideos > 1 ? 'videos' : 'video';
	if (type === 'SUCCESS') {
		return (
			<Alert color='success' className='py-2' rounded={1} isLight borderWidth={1}>
				<Icon icon='CheckCircle' color='success' size='lg' className='me-2 flex-shrink-0' />
				<span className='small text-gray-800 fw-medium'>
					<b className='fw-semibold text-gray-900'>
						{selectedVideos} {videoText}
					</b>{' '}
					have been moved to community {name ?? ''}.
				</span>
			</Alert>
		);
	}

	if (type === 'FAILED') {
		return (
			<Alert
				color='danger'
				className='text-black py-2 bg-l10-danger'
				rounded={1}
				isLight
				borderWidth={1}>
				<span className='small text-gray-700 fw-medium'>
					Failed to move{' '}
					<b className='fw-semibold text-gray-900'>
						{selectedVideos} selected {videoText}
					</b>{' '}
					to the community/group. Please try again.
				</span>
			</Alert>
		);
	}

	return (
		<Alert
			color='warning'
			className='text-black py-2 bg-l10-warning'
			rounded={1}
			isLight
			borderWidth={1}>
			<span className='small text-gray-700'>
				<b className='fw-semibold text-gray-900'>
					{selectedVideos} {videoText}
				</b>{' '}
				have been selected for move the community/group.
			</span>
		</Alert>
	);
};

const MoveLoopVideoModal = ({
	videoId,
	modalStatus,
	setModalStatus,
	onSuccess,
	onFailure,
	handleLastStepCompletion,
}: IModalProps) => {
	const { openModal, setOnDoneCallback } = useModal();
	const savedCommunityRef = useRef<any>(null);
	const [communityList, setCommunityList] = useState([]);
	const [loopList, setLoopList] = useState([]);
	const [selectedCommunity, setSelectedCommunity] = useState<any>(null);
	const [selectedLoop, setSelectedLoop] = useState<any>(null);
	const [isFailedToMove, setIsFailedToMove] = useState(false);
	const [step, setStep] = useState<TStep>('SELECT_COMMUNITY');
	const [isMoving, setIsMoving] = useState(false);
	const [isFetching, setIsFetching] = useState(false);
	const [inputSearchValue, setInputSearchValue] = useState('');
	const [filteredList, setFilteredList] = useState<{ communities: TCommunity[]; loops: TLoop[] }>(
		{
			communities: [],
			loops: [],
		},
	);

	const onClose = () => {
		setSelectedCommunity(null);
		setSelectedLoop(null);
		setInputSearchValue('');
		setFilteredList({ communities: [], loops: [] });
		setStep('SELECT_COMMUNITY');
		setModalStatus(false);
	};

	const modalTitle = {
		SELECT_COMMUNITY: 'Select community',
		SELECT_LOOP: 'Select group',
		SUCCESS: 'Video(s) Successfully Transferred',
	};

	useEffect(() => {
		if (modalStatus) {
			setIsFetching(true);
			eeGetCommunitySearchAPI()
				.then((data) => {
					if (data.code === 200) {
						setCommunityList(data.data);
						setFilteredList({ communities: data.data, loops: [] });
					}
				})
				.catch(() => setCommunityList([]))
				.finally(() => setIsFetching(false));
		}
	}, [modalStatus]);

	const getLoopList = (id: string) => {
		setIsFetching(true);
		eeGetLoopSearchAPI(id)
			.then((data) => {
				if (data.code === 200) {
					setLoopList(data.data);
					setFilteredList((prev) => ({
						loops: data.data,
						communities: prev.communities,
					}));
				}
			})
			.catch(() => setLoopList([]))
			.finally(() => setIsFetching(false));
	};

	const loopMoveVideo = (id: string[]) => {
		setIsMoving(true);
		moveVideoAPI({
			videoId: id,
			communityId: selectedCommunity.id,
			loopId: selectedLoop.id,
		})
			.then((data) => {
				if (data.code === 200) {
					setStep('SUCCESS');
					onSuccess({ groupId: selectedLoop.id });
				} else {
					onFailure?.({ groupId: selectedLoop.id });
					showNotification(
						'Video could not be moved!',
						'Action could not be performed, please try again.',
					);
				}
			})
			.catch((error) => {
				onFailure?.({ groupId: selectedLoop.id });
				showNotification(
					'Video could not be moved!',
					'Action could not be performed, please try again.',
				);
				console.log('Failed to move video:', error);
			})
			.finally(() => setIsMoving(false));
	};

	const filterList = (searchValue: string, list: any) => {
		return list.filter(
			({ handle, name }: any) =>
				handle?.toLowerCase().includes(searchValue) ||
				name?.toLowerCase().includes(searchValue),
		);
	};

	const handleSearch = (val: string, type: 'COMMUNITY' | 'LOOP') => {
		setInputSearchValue(val);
		const searchValue = val.toLowerCase();
		const listToFilter = type === 'COMMUNITY' ? communityList : loopList;
		const searchedData = filterList(searchValue, Object.values(listToFilter));

		// Set the filtered data accordingly
		setFilteredList(
			type === 'COMMUNITY'
				? { communities: searchedData, loops: [] }
				: { loops: searchedData, communities: filteredList.communities },
		);
	};

	const movedLoop = loopList?.find((loop: TLoop) => loop?.id === selectedLoop?.id);

	return (
		<Modal
			isCentered
			isOpen={modalStatus}
			setIsOpen={(open) => {
				if (!open) {
					onClose();
					if (step === 'SUCCESS') {
						handleLastStepCompletion?.();
					}
				}
			}}
			isScrollable
			titleId='community-and-loop-selection'
			isAnimation={false}
			size='lg'>
			<ModalHeader
				setIsOpen={(open) => {
					if (!open) {
						onClose();
						if (step === 'SUCCESS') {
							handleLastStepCompletion?.();
						}
					}
				}}
				className='me-2 p-4'>
				<ModalTitle
					id='community-and-loop-selection'
					className='fw-semibold d-flex align-items-center gap-2'>
					{step === 'SELECT_LOOP' && (
						<Icon
							icon='ArrowBack'
							className='cursor-pointer flex-shrink-0'
							onClick={() => {
								setStep('SELECT_COMMUNITY');
							}}
						/>
					)}
					{modalTitle[step]}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className={classNames('pt-0 px-4', { 'pb-0': step === 'SUCCESS' })}>
				<div className='row'>
					<div className='col-12'>
						<Card stretch shadow='none' className='h-100 rounded-0 p-0 m-0'>
							{step === 'SELECT_COMMUNITY' && (
								<CardHeader className='px-0 py-0'>
									<SearchInput
										id='community-search'
										value={inputSearchValue}
										onChange={(val) => handleSearch(val, 'COMMUNITY')}
									/>
								</CardHeader>
							)}
							<CardBody isScrollable className='m-0 p-0 overflow-x-hidden h-100'>
								{step === 'SELECT_COMMUNITY' && (
									<CommunityList
										communities={filteredList?.communities ?? []}
										selected={selectedCommunity}
										handleOnSelect={(cm: TCommunity) =>
											setSelectedCommunity(cm)
										}
										isLoading={isFetching}
										onClickModal={() => {
											setOnDoneCallback((data: any) => {
												if (data?.id) {
													setSelectedCommunity(data);
													setStep('SELECT_LOOP');
													getLoopList(data.id);
												}
												setModalStatus(true);
											});
											onClose();
											openModal('community');
										}}
									/>
								)}

								{step === 'SELECT_LOOP' && (
									<LoopList
										data={filteredList?.loops ?? []}
										community={selectedCommunity}
										selectedLoop={selectedLoop}
										hasFailed={isFailedToMove}
										handleOnSelect={(loop: any) => {
											setSelectedLoop(loop);
											if (isFailedToMove) setIsFailedToMove(false);
										}}
										isLoading={isFetching}
										inputSearchValue={inputSearchValue}
										handleSearch={(val) => handleSearch(val, 'LOOP')}
										onClickModal={() => {
											const communityDetials = selectedCommunity?.id
												? JSON.stringify({
														id: selectedCommunity.id,
														name: selectedCommunity.name,
														type: selectedCommunity.type,
													})
												: undefined;
											const snapshot = selectedCommunity;
											savedCommunityRef.current = snapshot;
											setOnDoneCallback(() => {
												savedCommunityRef.current = null;
												setModalStatus(true);
											});
											openModal('group', communityDetials);
											onClose();
										}}
									/>
								)}

								{step === 'SUCCESS' && (
									<div className='mt-3'>
										<AlertMessages
											type='SUCCESS'
											name={selectedCommunity?.name}
											selectedVideos={videoId.length}
										/>
										<LoopList
											data={movedLoop ? [movedLoop] : []}
											community={selectedCommunity}
											selectedLoop={selectedLoop}
											hasSelection={false}
											hasSearch={false}
											isLoading={false}
										/>
									</div>
								)}
							</CardBody>
						</Card>
					</div>
				</div>
			</ModalBody>
			<ModalFooter className='justify-content-between shadow-lg py-4 px-3'>
				{step !== 'SUCCESS' ? (
					<>
						{isFailedToMove ? (
							<AlertMessages type='FAILED' selectedVideos={videoId.length} />
						) : (
							<AlertMessages type='SELECT' selectedVideos={videoId.length} />
						)}
						<div className='d-flex align-items-center gap-3'>
							<Button color='primary' isLink onClick={onClose} isDisable={isMoving}>
								Cancel
							</Button>
							<Button
								color='primary'
								isDisable={
									step === 'SELECT_COMMUNITY'
										? !selectedCommunity
										: !selectedLoop || isMoving
								}
								onClick={() => {
									if (step === 'SELECT_COMMUNITY') {
										getLoopList(selectedCommunity.id);
										setStep('SELECT_LOOP');
										setInputSearchValue('');
									} else {
										loopMoveVideo(videoId);
									}
								}}>
								{isMoving && step === 'SELECT_LOOP' && (
									<Spinner isSmall inButton color='light' />
								)}
								{step === 'SELECT_COMMUNITY' ? 'Next' : 'Move'}
							</Button>
						</div>
					</>
				) : (
					<Button
						color='primary'
						isLight
						rounded={1}
						className='fs-6 p-3 w-100'
						onClick={() => {
							onClose();
							handleLastStepCompletion?.();
						}}>
						Ok
					</Button>
				)}
			</ModalFooter>
		</Modal>
	);
};

MoveLoopVideoModal.propTypes = {
	modalStatus: PropTypes.bool.isRequired,
	setModalStatus: PropTypes.func.isRequired,
};

export default MoveLoopVideoModal;
