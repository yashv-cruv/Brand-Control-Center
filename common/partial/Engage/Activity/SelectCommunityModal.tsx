import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import { IcEarth } from '@assets/icons/ic-earth';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import SearchInput from '@components/forms/SearchInput';
import Badge from '@components/bootstrap/Badge';
import Alert from '@components/bootstrap/Alert';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import NoSearchFoundIcon from '@assets/images/no-search-found.png';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';

interface IModalProps {
	modalStatus: boolean;
	setModalStatus(val: boolean): void;
}

type TCommunity = {
	community_id: string;
	dp: string | null;
	name: string;
	handle: string;
	type: number;
	loops?: TLoop[];
};

type TCommunityList = {
	selected: { community_id: string } | null;
	communities: TCommunity[] | [];
	handleOnSelect: (arg: unknown) => void;
};

type TAccess = {
	action_id: number;
	access_type_id: number;
};

type TLoop = {
	loop_id: string;
	name: string;
	description: string;
	access: TAccess[];
};

type TLoopList = {
	selectedLoop: { loop_id: string } | null;
	comunity: TCommunity[] | [];
	handleOnSelect: (arg: unknown) => void;
};

const statisData = {
	communities: [
		{
			community_id: 'yiu989698t7yiuyuyt87',
			dp: '',
			name: 'Ted-RMN',
			handle: 'tedtalenthub',
			type: 2,
		},
		{
			community_id: 'yiusi898t7yiuyuyt87',
			dp: '',
			name: 'TED - Ideas Worth Spreading',
			handle: 'tedtalenthub',
			type: 1,
		},
		{
			community_id: 'yiusi8joiue687yiuyuyt87',
			dp: '',
			name: 'TED - Digital Media',
			handle: 'tedtalenthub',
			type: 2,
		},
		{
			community_id: 'yiusi8j368e687yiuyuyt87',
			dp: '',
			name: 'TED - News',
			handle: 'tedtalenthub',
			type: 1,
		},
		{
			community_id: 'yiusi8jmihderi069uyuyt87',
			dp: '',
			name: 'TED - Geo Graphy',
			handle: 'tedtalenthub',
			type: 2,
		},
		{
			community_id: 'yiu9hjoio8t7yiuyuyt87',
			dp: '',
			name: 'Ted-Consumer',
			handle: 'tedtalenthub',
			type: 1,
		},
		{
			community_id: 'yiu9asoiu8t7yiuyuyt87',
			dp: '',
			name: 'Ted-Marketing',
			handle: 'tedtalenthub',
			type: 2,
		},
		{
			community_id: 'yiupoi8iu8t7yiuyuyt87',
			dp: '',
			name: 'Ted-Selling',
			handle: 'tedtalenthub',
			type: 1,
		},
		{
			community_id: 'yiu798j9u8t7yiuyuyt87',
			dp: '',
			name: 'Ted-Goods',
			handle: 'tedtalenthub',
			type: 2,
		},
	],
	community: [
		{
			community_id: 'yiusi898t7yiuyuyt87',
			dp: '',
			name: 'TED - Ideas Worth Spreading',
			handle: 'tedtalenthub',
			type: 1,
			loops: [
				{
					loop_id: '1cd7e309-27d0-4ed6-ac68-ca5081b47c5c',
					name: 'AIML Latest News',
					description:
						'Discover hundred of animated lessons, create customized lessons, and share your big ideas.',
					access: [
						{
							action_id: 3,
							access_type_id: 5,
						},
						{
							action_id: 5,
							access_type_id: 10,
						},
					],
				},
				{
					loop_id: '48a36877-90fa-47fa-96e1-69cd99a13d8e',
					name: 'e-Invoicing Insights',
					description:
						'Discover hundred of animated lessons, create customized lessons, and share your big ideas.',
					access: [
						{
							action_id: 5,
							access_type_id: 10,
						},
						{
							action_id: 3,
							access_type_id: 5,
						},
					],
				},
				{
					loop_id: 'd9690274-088e-428c-aad3-da961fa7600c',
					name: 'public loop',
					description:
						'Discover hundred of animated lessons, create customized lessons, and share your big ideas.',
					access: [
						{
							action_id: 5,
							access_type_id: 9,
						},
						{
							action_id: 3,
							access_type_id: 5,
						},
					],
				},
				{
					loop_id: 'b4916f70-9261-4be9-9ee4-dbb3ee8317de',
					name: 'private loop',
					description:
						'Discover hundred of animated lessons, create customized lessons, and share your big ideas.',
					access: [
						{
							action_id: 3,
							access_type_id: 6,
						},
						{
							action_id: 5,
							access_type_id: 10,
						},
					],
				},
				{
					loop_id: 'c49f6264-0294-420c-b761-d9ac12102f7c',
					name: 'Test',
					description:
						'Discover hundred of animated lessons, create customized lessons, and share your big ideas.',
					access: [
						{
							action_id: 3,
							access_type_id: 5,
						},
						{
							action_id: 3,
							access_type_id: 5,
						},
						{
							action_id: 5,
							access_type_id: 10,
						},
						{
							action_id: 5,
							access_type_id: 9,
						},
					],
				},
				{
					loop_id: '473caf64-c34a-4699-beb9-ee6d0cf4704c',
					name: 'Health Segments 1111',
					description: '',
					access: [
						{
							action_id: 5,
							access_type_id: 9,
						},
						{
							action_id: 3,
							access_type_id: 5,
						},
					],
				},
			],
		},
	],
};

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
		icon = <IcEarth height={16} />;
		text = 'Everyone';
	} else if (actionId === 4 && accessTypeId === 7) {
		icon = <Icon icon='Groups' size='lg' className='text-gray-600' />;
		text = 'Visible to community members only';
	} else {
		icon = <Icon icon='Moderators' size='lg' className='text-gray-600' />;
		text = 'Visible to Group Members only';
	}

	return (
		<div
			// className='d-flex align-items-center gap-1 flex-shrink-0'
			className='d-flex gap-1 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
			{icon}
			<small className='text-gray-600'>{text}</small>
		</div>
	);
};

const CommunityTypeInfo = ({ type }: { type: number | null }) => {
	return (
		<div className='d-flex align-items-center gap-2'>
			<span className='d-flex gap-1 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
				{type === 2 ? <Icon icon='LockOutline' size='lg' /> : <IcEarth height={16} />}
				<small className='fw-medium'>{type === 2 ? 'Private' : 'Public'}</small>
			</span>
		</div>
	);
};

const CommunityList = ({ selected, communities, handleOnSelect }: TCommunityList) => {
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
					className={classNames(
						'border p-3 mt-3 rounded d-flex align-items-center cursor-pointer gap-3',
						{
							'bg-light border-info':
								selected?.community_id === community?.community_id,
						},
					)}
					onClick={() => handleOnSelect(community)}>
					<Icon
						className='flex-shrink-0'
						size='lg'
						color={
							selected?.community_id === community?.community_id ? 'info' : 'light'
						}
						icon={
							selected?.community_id === community?.community_id
								? 'RadioButtonCheckedAlt'
								: 'RadioButtonUncheckedAlt'
						}
					/>
					<Avatar
						src={getWebpUrlForImage(community?.dp) ?? defaultImg('community')}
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
										<Badge
											color='success'
											isLight
											className='border fw-medium border-success-subtle bg-l25-success ms-2'
											rounded={1}>
											New
										</Badge>
									</span>
									<small className='text-body-secondary fw-medium text-gray-600'>
										@{community?.handle || ''}
									</small>
								</div>
								<CommunityTypeInfo type={community?.type ?? null} />
							</div>
						</div>
					</div>
				</div>
			))}
		</div>
	);
};

const LoopList = ({ selectedLoop, comunity, handleOnSelect }: TLoopList) => {
	return comunity?.map((community: TCommunity) => (
		<div className='mt-4' key={community.community_id}>
			<div className='d-flex gap-3'>
				<Avatar
					src={community.dp ?? defaultImg('community')}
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
								<CommunityTypeInfo type={community?.type ?? null} />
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
				<div className='ms-4 py-3'>
					<SearchInput id='community-search' value='' />
				</div>
				{community?.loops?.length === 0 ? (
					<li
						className='text-center bg-gray-100 rounded-1 margin-left-20'
						style={{ paddingTop: '80px', paddingBottom: '80px' }}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={NoSearchFoundIcon} alt='NoSearchFoundIcon' height={60} />
						<p className='m-0 text-gray-900 fw-semibold mt-3'>No Results Found</p>
						<small className='text-gray-600'>Please try different keywords</small>
					</li>
				) : (
					community?.loops?.map((loop: TLoop) => (
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
						<li
							className={classNames(
								'd-flex align-items-center gap-2 border-gray-300 margin-bottom-10 margin-left-20 border-radius-12 cursor-pointer',
								{
									'bg-light border-info': selectedLoop?.loop_id === loop.loop_id,
								},
							)}
							style={{
								padding: '12px',
							}}
							onClick={() => handleOnSelect(loop)}
							key={loop.name}>
							<Icon
								size='lg'
								className='flex-shrink-0'
								color={
									selectedLoop && selectedLoop.loop_id === loop.loop_id
										? 'info'
										: 'light'
								}
								icon={
									selectedLoop && selectedLoop.loop_id === loop.loop_id
										? 'RadioButtonCheckedAlt'
										: 'RadioButtonUncheckedAlt'
								}
							/>
							<div className='d-flex align-items-center justify-content-between w-100'>
								<div className='d-flex flex-column'>
									<span className='fw-medium text-black'>{loop.name}</span>
									<small className='text-gray-700 text-overflow-clamp-1'>
										{loop.description || '--'}
									</small>
								</div>
								<LoopPrivacyInfo
									actionId={loop.access[0].action_id}
									accessTypeId={loop.access[0].access_type_id}
								/>
							</div>
						</li>
					))
				)}
			</DecorativeList>
		</div>
	));
};

const SelectCommunityModal = ({ modalStatus, setModalStatus }: IModalProps) => {
	const [selectedCommunity, setSelectedCommunity] = useState(null);
	const [selectedLoop, setSelectedLoop] = useState(null);
	const [step, setStep] = useState<'SELECT_COMMUNITY' | 'SELECT_LOOP'>('SELECT_COMMUNITY');

	const onClose = () => {
		setModalStatus(false);
		setStep('SELECT_COMMUNITY');
		setSelectedCommunity(null);
		setSelectedLoop(null);
	};

	return (
		<Modal
			isCentered
			isOpen={modalStatus}
			setIsOpen={setModalStatus}
			isScrollable
			titleId='community-and-loop-selection'
			size='lg'>
			<ModalHeader setIsOpen={onClose}>
				<ModalTitle
					id='community-and-loop-selection'
					className='fw-semibold d-flex align-items-center gap-2'>
					{step === 'SELECT_LOOP' && (
						<Icon
							icon='ArrowBack'
							className='cursor-pointer flex-shrink-0'
							onClick={() => setStep('SELECT_COMMUNITY')}
						/>
					)}
					{step === 'SELECT_COMMUNITY' ? 'Select community' : 'Select group'}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='pt-0'>
				<div className='row'>
					<div className='col-12'>
						<Card stretch shadow='none' className='h-100 rounded-0 p-0 m-0'>
							{step === 'SELECT_COMMUNITY' && (
								<CardHeader className='px-0 py-0'>
									<SearchInput id='community-search' value='' />
								</CardHeader>
							)}
							<CardBody isScrollable className='m-0 p-0 overflow-x-hidden h-100'>
								{step === 'SELECT_COMMUNITY' && (
									<CommunityList
										communities={statisData.communities}
										selected={selectedCommunity}
										handleOnSelect={(cm: any) => setSelectedCommunity(cm)}
									/>
								)}

								{step === 'SELECT_LOOP' && (
									<LoopList
										comunity={statisData?.community ?? []}
										selectedLoop={selectedLoop}
										handleOnSelect={(loop: any) => setSelectedLoop(loop)}
									/>
								)}
							</CardBody>
						</Card>
					</div>
				</div>
			</ModalBody>
			<ModalFooter className='justify-content-between'>
				<Alert
					color='warning'
					className='text-black py-2'
					rounded={1}
					isLight
					borderWidth={0}>
					<span className='small text-gray-700'>
						<b className='fw-semibold text-gray-900'>1 video</b> have been selected for
						move the community/group.
					</span>
				</Alert>

				<div className='d-flex align-items-center gap-3'>
					<Button color='primary' isLink onClick={onClose}>
						Cancel
					</Button>
					<Button
						color='primary'
						isDisable={step === 'SELECT_COMMUNITY' ? !selectedCommunity : !selectedLoop}
						onClick={() => {
							if (step === 'SELECT_LOOP') {
								onClose();
							} else {
								setStep('SELECT_LOOP');
							}
						}}>
						{/* <Spinner isSmall inButton color='light' /> */}
						{step === 'SELECT_COMMUNITY' ? 'Next' : 'Move'}
					</Button>
				</div>
			</ModalFooter>
		</Modal>
	);
};

SelectCommunityModal.propTypes = {
	modalStatus: PropTypes.bool.isRequired,
	setModalStatus: PropTypes.func.isRequired,
};

export default SelectCommunityModal;
