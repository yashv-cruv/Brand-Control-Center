/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import React, { FC, useEffect, useState, useRef, useCallback } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import UserInvitation from '@components/UserInvitation';
import Button from '@components/bootstrap/Button';
import { bccCbMemberInviteAPI, getCommunitiesAPI } from '@lib/api/onbordingstep';
import Avatar from '@components/Avatar';
import CommunityPlaceholder from '@assets/images/community-placeholder.png';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import NoResultsState from '@common/partial/CommonNoResult';
import Spinner from '@components/bootstrap/Spinner';
import { IcEarth } from '@assets/icons/ic-earth';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { debounce } from '../../../../helpers/helpers';
// import DiscardChangesModal from './DiscardChangesModal';

interface AddCommunityMemberModalProps {
	isOpenAddCM: boolean;
	setIsOpenAddCM(val: boolean): void;
	resetPage?: () => void;
}

const SelectCommunity = ({
	communityList,
	selectedCommunities,
	setSelectedCommunities,
	lastCommunityElementRef,
	isLoading,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	trackEvent,
}: {
	communityList: any;
	selectedCommunities: any;
	setSelectedCommunities: React.Dispatch<React.SetStateAction<any>>;
	lastCommunityElementRef: (node: HTMLDivElement) => void;
	isLoading: boolean;
	trackEvent?: any;
}) => {
	const handleCardClick = (communityId: string) => {
		// trackEvent('CommunitySelected', {});
		setSelectedCommunities((prevSelectedCommunities: any) => {
			const isSelected = prevSelectedCommunities.some(
				(community: any) => community.community_id === communityId,
			);

			if (isSelected) {
				return prevSelectedCommunities.filter(
					(community: any) => community.community_id !== communityId,
				);
			}
			const selectedCommunity = communityList.find(
				(community: any) => community.community_id === communityId,
			);
			if (selectedCommunity) {
				return [...prevSelectedCommunities, selectedCommunity];
			}

			return prevSelectedCommunities;
		});
	};

	return (
		<div className='h-100'>
			{!isLoading && communityList.length === 0 ? (
				<NoResultsState />
			) : (
				<div>
					{communityList.map((community: any, index: number) => (
						<div
							key={community.community_id}
							ref={
								communityList.length === index + 1 ? lastCommunityElementRef : null
							}
							className={`border p-3 mt-3 rounded d-flex cursor-pointer gap-3 ${
								selectedCommunities.some(
									(selected: any) =>
										selected.community_id === community.community_id,
								)
									? 'bg-light border-primary'
									: ''
							}`}
							onClick={() => handleCardClick(community.community_id)}>
							<Avatar
								src={community.dp ?? PlaceholderImg}
								size={40}
								placeholder={PlaceholderImg}
								onError={(e) => onImageError(e, 'user')}
							/>
							<div className='w-100'>
								<div className='d-flex justify-content-between align-items-center w-100'>
									<div className='d-flex flex-column w-100'>
										<div className='d-flex justify-content-between align-items-center'>
											<span className='text-body-emphasis fw-semibold text-nowrap text-overflow-clamp-1 wb-break-all'>
												{community.name}
											</span>
											<div className='d-flex align-items-center gap-2'>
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
												<Icon
													size='lg'
													color={
														selectedCommunities.some(
															(selected: any) =>
																selected.community_id ===
																community.community_id,
														)
															? 'primary'
															: 'dark'
													}
													icon={
														selectedCommunities.some(
															(selected: any) =>
																selected.community_id ===
																community.community_id,
														)
															? 'CheckCircleFilled'
															: 'RadioButtonUnchecked'
													}
												/>
											</div>
										</div>
										<small className='text-body-secondary fw-medium text-gray-600'>
											@{community.handle}
										</small>
									</div>
								</div>
								<small className='text-overflow-clamp-3 fw-normal my-2 text-gray-600 wb-break-all'>
									{community.description}
								</small>
								<small className='fw-normal text-gray-700'>
									{community.no_of_loops} Groups {community.no_of_videos} Videos
								</small>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

const AddCommunityMemberModal: FC<AddCommunityMemberModalProps> = ({
	isOpenAddCM,
	setIsOpenAddCM,
	resetPage,
}) => {
	const { track } = useRudderEvents();
	const [step, setStep] = useState('Select Community');
	const [communityList, setCommunityList] = useState<any>([]);
	const [showMore, setShowMore] = useState(false);
	const [selectedCommunities, setSelectedCommunities] = useState<string[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [state, setState] = useState({ query_string: '', pageNo: 1 });
	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [isDiscardOpen, setIsDiscardOpen] = useState(false);
	const observer = useRef<IntersectionObserver | null>(null);

	const communitiesToShow = showMore
		? (selectedCommunities ?? [])
		: (selectedCommunities?.slice(0, 8) ?? []);

	const loadCommunities = useCallback(async () => {
		if (isOpenAddCM) {
			setIsLoading(true);
			const payload = { limit: 10, page_no: state.pageNo, query_string: state.query_string };
			const filteredPayload = Object.fromEntries(
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				Object.entries(payload).filter(([key, value]) => value !== null && value !== ''),
			);
			try {
				const data = await getCommunitiesAPI(filteredPayload);
				if (data.code === 200) {
					setCommunityList((prev: any) => [...prev, ...data.data.communities]);
					if (data.data.communities.length < 10) setHasMore(false);
				}
			} catch (error) {
				console.error('GET COMMUNITIES ERROR::', error);
				setHasMore(false);
			} finally {
				setIsLoading(false);
			}
		}
	}, [state.pageNo, isOpenAddCM, state.query_string]);

	useEffect(() => {
		setState((prevState) => ({ ...prevState, pageNo: 1 }));
		if (isOpenAddCM) {
			setStep('Select Community');
			setSelectedCommunities([]);
			setCommunityList([]);
		}

		return () => {
			// eslint-disable-next-line @typescript-eslint/no-use-before-define
			handleSearchChange({ target: { value: '' } } as React.ChangeEvent<HTMLInputElement>);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpenAddCM]);

	useEffect(() => {
		loadCommunities();
	}, [state.pageNo, loadCommunities, state.query_string]);

	const lastCommunityElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					setState((prevState) => ({ ...prevState, pageNo: prevState.pageNo + 1 }));
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore],
	);

	const handleRemoveCommunity = (communityIdToRemove: string) => {
		const updatedCommunities = selectedCommunities.filter(
			(community: any) => community.community_id !== communityIdToRemove,
		);
		setSelectedCommunities(updatedCommunities);
	};

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setCommunityList([]);
			setHasMore(true);
			setState((prevState) => ({ ...prevState, query_string: value, pageNo: 1 }));
		}, 400),
	).current;

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);
		debouncedUpdatePagination(value);
	};

	const reactNodes = {
		headerChildren: (
			<OffCanvasHeader className='p-0 pb-4' setOpen={setIsOpenAddCM}>
				<OffCanvasTitle id='upcomingEdit'>
					<Icon
						icon='ArrowBack'
						size='lg'
						className='me-3 cursor-pointer'
						onClick={() => setStep('Select Community')}
					/>
					Add Community Members
				</OffCanvasTitle>
			</OffCanvasHeader>
		),
		cancelChildren: (
			<Button
				type='button'
				color='primary'
				isLink
				className='mx-2'
				onClick={() => setIsDiscardOpen(true)}>
				Cancel
			</Button>
		),
		listOfCommunities: (
			<div>
				<div className='py-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<p className='fw-semibold'>Selected Communities</p>
				<div className='d-flex flex-wrap gap-2'>
					{communitiesToShow.map((item: any) => (
						<div
							key={item.community_id}
							className='d-flex align-items-center gap-1 rounded-5 bg-light-100 padding-top-4 padding-right-8 padding-bottom-4 padding-left-6'>
							<Avatar
								src={item.dp || CommunityPlaceholder}
								color='light'
								placeholder={CommunityPlaceholder}
								size={24}
							/>
							<small className='text-gray-700 fw-normal'>{item.name}</small>
							<Icon
								onClick={() => handleRemoveCommunity(item.community_id)}
								icon='Close'
								size='lg'
								className='text-gray-600'
							/>
						</div>
					))}
					{selectedCommunities !== null && selectedCommunities?.length > 8 && (
						<div
							className='d-flex align-items-center gap-1 rounded-5 bg-light-100 cursor-pointer padding-top-4 padding-right-8 padding-bottom-4 padding-left-6'
							role='button'
							tabIndex={0}
							onClick={() => {
								setShowMore(!showMore);
							}}
							onKeyDown={(event) => {
								if (event.key === 'Enter' || event.key === ' ') {
									setShowMore(!showMore);
								}
							}}>
							<span className='text text-primary'>
								{showMore ? 'View Less' : `${selectedCommunities.length - 8}+ More`}
							</span>
						</div>
					)}
				</div>
			</div>
		),
	};

	const listOfCommunityIds = selectedCommunities.map((community: any) => community.community_id);

	return (
		<OffCanvas
			setOpen={setIsOpenAddCM}
			isOpen={isOpenAddCM}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			{/* <DiscardChangesModal
				isOpen={isDiscardOpen}
				setIsOpen={setIsDiscardOpen}
				setSideModalState={setIsOpenAddCM}
			/> */}
			<GenericModal
				isOpen={isDiscardOpen}
				config={modalConfigs.discardCommunitySelected}
				onClose={() => setIsDiscardOpen(false)}
				onProceed={() => {
					setIsOpenAddCM(false);
					setIsDiscardOpen(false);
				}}
			/>
			{step === 'Select Community' ? (
				<div className='d-flex flex-column h-100'>
					<OffCanvasHeader setOpen={setIsOpenAddCM}>
						<OffCanvasTitle id='upcomingEdit'>Select Community</OffCanvasTitle>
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
									onChange={handleSearchChange}
								/>
							</InputGroup>
						</FormGroup>
					</div>
					<OffCanvasBody className='flex-grow-1 overflow-auto'>
						<SelectCommunity
							communityList={communityList}
							selectedCommunities={selectedCommunities}
							setSelectedCommunities={setSelectedCommunities}
							lastCommunityElementRef={lastCommunityElementRef}
							isLoading={isLoading}
							trackEvent={track}
						/>
						{isLoading && (
							<div className='d-flex justify-content-center align-items-center mt-3'>
								<Spinner color='info' />
							</div>
						)}
					</OffCanvasBody>
					<div className='px-3'>
						<Button
							type='button'
							color='primary'
							className='px-4 my-3'
							isDisable={selectedCommunities.length === 0}
							onClick={() => {
								setStep('Modal');
								// track('NextClicked', {});
							}}>
							Next
						</Button>
					</div>
				</div>
			) : (
				<OffCanvasBody className='h-100'>
					<UserInvitation
						workflowName={
							selectedCommunities.length > 1
								? 'added-as-member-to-multiple-communities'
								: 'added-as-community-member'
						}
						modalType='community_members'
						selectedCommunities={selectedCommunities}
						reactNodes={reactNodes}
						apiCallFunction={bccCbMemberInviteAPI}
						listOfCommunityIds={listOfCommunityIds ?? []}
						fileUploadConfig={{
							maxFileSize: 50,
							uploadPath: 'uploads/brands/community_members_invitation/',
							types: ['csv'],
						}}
						resetPage={() => {
							if (resetPage) resetPage();
						}}
						onSuccess={() => {
							setIsOpenAddCM(false);
						}}
					/>
				</OffCanvasBody>
			)}
		</OffCanvas>
	);
};

export default AddCommunityMemberModal;
