import { useState } from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from './FormHeader';
import useReactionClass from './useReactionClass';
import { TFormikProps } from './types';
import CustomReactionModal from './CustomReactionModal';

const REACTIONS_OPTIONS = [
	{ id: 'spark', label: 'Spark', icon: 'CustomSpark' },
	{ id: 'like', label: 'Like', icon: 'CustomLike' },
	{ id: 'thumbs_up', label: 'Thumbs Up', icon: 'CustomThumbsUp' },
	{ id: 'laugh', label: 'Laugh', icon: 'CustomLaugh' },
	{ id: 'support', label: 'Support', icon: 'CustomSupport' },
	{ id: 'custom', label: 'Custom' },
];

const RenderReactionImage = ({ reactionType }: { reactionType: string }) => {
	const { imageUrl } = useReactionClass(reactionType, 'onboarding');
	// eslint-disable-next-line @next/next/no-img-element
	return <img className='w-100' src={imageUrl} alt='In Feed Reaction' />;
};

const ReactionOptions = ({
	isOnBoarding,
	hasTypeCustom,
	formik,
	handleOnChange,
}: {
	isOnBoarding: boolean;
	hasTypeCustom: boolean;
	formik: TFormikProps;
	handleOnChange: (arg: string) => void;
}) => {
	const { values, handleChange } = formik;
	return (
		<div className='d-flex flex-column gap-3'>
			{REACTIONS_OPTIONS.map((reaction, index: number) => {
				/* Hide the custom option if a custom reaction has not been added */
				if (reaction.id === 'custom' && !hasTypeCustom) return null;

				return (
					<div
						className='d-flex align-items-center justify-content-between'
						key={index?.toString()}>
						{!isOnBoarding && (
							<label className='fw-medium' htmlFor={reaction.id}>
								{reaction?.icon && (
									<span className='me-2'>
										<Icon icon={reaction.icon} />
									</span>
								)}
								{reaction.label}
							</label>
						)}
						<Checks
							label={isOnBoarding ? reaction.label : ''}
							type='radio'
							id={reaction.id}
							value={reaction.id}
							name='reaction_type'
							onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
								handleChange(e);
								handleOnChange(e.target.value);
							}}
							checked={values.reaction_type}
							style={isOnBoarding ? {} : { width: '16px', height: '16px' }}
							disabled={isReadOnlyField('brand_assets')}
						/>
					</div>
				);
			})}
		</div>
	);
};

const CustomReactionRequest = ({
	isOnBoarding,
	hasTypeCustom,
	onContactUs,
	permissions,
}: {
	isOnBoarding: boolean;
	hasTypeCustom: boolean;
	onContactUs: () => void;
	permissions: string;
}) => {
	return (
		<>
			<hr className='my-3 text-gray-600' />
			<div className='d-flex align-items-start justify-content-between mt-3'>
				<span>
					<span className={isOnBoarding ? '' : 'fw-medium'}>
						{hasTypeCustom ? 'Customize' : 'Custom'}
					</span>
					<p className='small text-gray-600'>
						Contact support team to have your custom reaction icon
					</p>
				</span>
				<Button
					color='primary'
					className='flex-shrink-0'
					onClick={onContactUs}
					isDisable={!hasPermission(permissions, ['edit', 'create'], true)}>
					Contact Us
				</Button>
			</div>
		</>
	);
};

const InFeedReactionForm = ({
	formik,
	type,
	setActionType,
}: {
	formik: TFormikProps;
	type?: 'onboarding';
	setActionType?: (arg: string) => void;
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const isOnBoarding = type === 'onboarding';

	const hasTypeCustom = formik.values.reaction_type === 'custom';

	const handleOnChange = (id: string) => {
		if (setActionType) setActionType(id);
	};

	return (
		<>
			<CustomReactionModal isOpen={isOpen} setIsOpen={setIsOpen} />

			<FormHeader
				title='In-Feed Reaction'
				subTitle='Select an icon for social interaction that you want to show on your environment.'
			/>

			<div className={isOnBoarding ? 'col-6' : 'col-12'}>
				<ReactionOptions
					isOnBoarding={isOnBoarding}
					formik={formik}
					hasTypeCustom={hasTypeCustom}
					handleOnChange={handleOnChange}
				/>

				<CustomReactionRequest
					isOnBoarding={isOnBoarding}
					hasTypeCustom={hasTypeCustom}
					onContactUs={() => setIsOpen(true)}
					permissions='brand_assets'
				/>
			</div>

			{isOnBoarding && (
				<div className='col-6 col-xxl-4'>
					<RenderReactionImage reactionType={formik.values.reaction_type} />
				</div>
			)}
		</>
	);
};

export default InFeedReactionForm;
