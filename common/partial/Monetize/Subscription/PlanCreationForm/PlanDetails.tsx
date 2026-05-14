import React, { useMemo, useState } from 'react';
import { createUseStyles } from 'react-jss';
import { debounce } from 'lodash';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { getPlanCommunitiesAPI, validatePlanNameAPI } from '@lib/api/goServices';
import Label from '@components/bootstrap/forms/Label';
import Spinner from '@components/bootstrap/Spinner';
import { FormikFormProps } from '../types';
import GroupSelection from '../GroupSelection';

const useStyles = createUseStyles({
	loader: {
		top: '37px',
		right: '15px',
	},
});

interface PlanDetailsProps {
	formik: FormikFormProps;
	onSelectedGroup: (values: any) => void;
}

interface PricingModelProps {
	id: string;
	icon: string;
	label: string;
	description: string;
	value: string;
	selectedValue: string;
	onSelect: (value: string) => void;
}

type PaginationConfig = {
	query: string;
	page: number;
};

const PricingModel: React.FC<PricingModelProps> = ({
	id,
	icon,
	label,
	description,
	value,
	selectedValue,
	onSelect,
}) => {
	const isSelected = selectedValue === value;

	const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			onSelect(value);
		}
	};

	return (
		<div
			className={`category-box flex-column align-items-start justify-content-start p-3 gap-2 ${
				isSelected ? 'active' : 'border-gray-300'
			}`}
			onClick={() => onSelect(value)}
			onKeyPress={handleKeyPress}
			role='button'
			tabIndex={0}
			aria-pressed={isSelected}
			aria-labelledby={`${id}Label`}
			id={id}>
			<div className='w-40px h-40px bg-blue-200 border-radius-10 d-flex align-items-center justify-content-center'>
				<Icon icon={icon} className='flex-shrink-0 fs-20px' color='primary' />
			</div>
			<Checks
				type='radio'
				id={id}
				label={label}
				name='pricingModel'
				value={value}
				onChange={() => onSelect(value)}
				checked={isSelected}
			/>
			<p className='small text-gray-600 m-0'>{description}</p>
		</div>
	);
};

const PlanDetails: React.FC<PlanDetailsProps> = (props) => {
	const classes = useStyles();
	const { formik, onSelectedGroup } = props;

	const [isFetching, setIsFetching] = useState(true);
	const [communities, setCommunities] = useState([]);
	const [hasNextCommunityPage, setHasNextCommunityPage] = useState(true);
	const [paginationConfig, setPaginationConfig] = useState<PaginationConfig>({
		query: '',
		page: 1,
	});
	const [loading, setLoading] = useState(false);

	const selectedGroups = useMemo(() => {
		if (!formik.values.groups || formik.values.groups === '') return [];
		return JSON.parse(formik.values.groups);
	}, [formik.values]);

	const mappingForDropdown = (data: any) => {
		if (!data || data?.length === 0) return [];
		return data.map((item: any) => ({
			value: item.uuid,
			label: item.name,
			avatar: item.profile_image,
			children: item.groups.map((group: any) => ({
				value: group.uuid,
				label: group.name,
			})),
		}));
	};

	const fetchCommunities = (config: PaginationConfig) => {
		setIsFetching(true);
		setHasNextCommunityPage(true);
		getPlanCommunitiesAPI({ ...config, limit: 10 })
			.then(({ code, data }) => {
				if (code !== 200) {
					setCommunities([]);
					setHasNextCommunityPage(false);
					return;
				}

				const mappedCommunities = mappingForDropdown(data);
				const isLastPage = mappedCommunities.length < 10;

				// If it's a next page and got no data, it's the end.
				if (config.page > 1 && mappedCommunities.length === 0) {
					setHasNextCommunityPage(false);
					return;
				}
				setCommunities((prev) =>
					config.page === 1 ? mappedCommunities : [...prev, ...mappedCommunities],
				);
				setHasNextCommunityPage(!isLastPage);
			})
			.catch((error) => {
				console.log('FETCH_GROUPS_ERROR::', error);
				setHasNextCommunityPage(false);
				setCommunities([]);
			})
			.finally(() => setIsFetching(false));
	};

	const validatePlanName = useMemo(
		() =>
			debounce(async (name: string) => {
				if (!name) return;

				try {
					setLoading(true);
					const res = await validatePlanNameAPI(name);
					if (res.code === 200) {
						formik.setFieldError('name', undefined);
					}
				} catch (error: any) {
					console.log('error', error?.response?.data?.message);
					formik.setFieldTouched('name', true, false);
					formik.setFieldError('name', error?.response?.data?.message);
				} finally {
					setLoading(false);
				}
			}, 1000),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[],
	);

	return (
		<div className='row gap-4'>
			<div className='col-12'>
				<p className='fw-medium mb-3 text-gray-800'>
					Pricing Model
					<span className='text-danger'> *</span>
				</p>
				<FormGroup>
					<ChecksGroup isInline className='d-flex gap-3 category'>
						<PricingModel
							id='categoryOne'
							icon='CustomPay'
							label='Pay as you go'
							description='Charge users a payment fee based on their actual usage.'
							value='pay_as_you_go'
							selectedValue={formik.values.pricingModel}
							onSelect={(value) => formik.setFieldValue('pricingModel', value)}
						/>
						<PricingModel
							id='categoryTwo'
							icon='CustomRecurring'
							label='Recurring Payment'
							description='Split the full bundle price over several monthly payments.'
							value='recurring_payment'
							selectedValue={formik.values.pricingModel}
							onSelect={(value) => formik.setFieldValue('pricingModel', value)}
						/>
					</ChecksGroup>
				</FormGroup>
			</div>
			<div className='position-relative'>
				<FormGroup
					className='col'
					id='name'
					label='Name'
					currentCharLength={formik?.values?.name?.length}
					charLength={24}
					isRequired>
					<Input
						id='name'
						value={formik.values.name}
						isTouched={formik.touched.name && !loading}
						invalidFeedback={formik.errors.name}
						isValid={formik.isValid}
						disabled={loading}
						onBlur={formik.handleBlur}
						onChange={(e: any) => {
							formik.handleChange(e);
							validatePlanName(e.target.value);
						}}
						placeholder='Enter plan name'
					/>
				</FormGroup>
				{loading && (
					<Spinner
						isSmall
						inButton
						color='primary'
						className={`position-absolute z-9 ${classes.loader}`}
					/>
				)}
			</div>
			<div className='col-12'>
				<Label htmlFor='exclusiveGroup' className='white-space-nowrap'>
					Exclusive Group Access <span className='text-danger'>*</span>
				</Label>
				<GroupSelection
					items={communities}
					selectedItems={selectedGroups}
					isLoadingNextPage={isFetching}
					hasNextPage={hasNextCommunityPage}
					onSelect={(selected) => {
						const newSelect = selected.map((item) => item.value);
						onSelectedGroup(newSelect);
						formik.setFieldValue('groups', JSON.stringify(selected));
					}}
					getNextPage={() => {
						const updatedConfig = {
							...paginationConfig,
							page: paginationConfig.page + 1,
						};
						setPaginationConfig(updatedConfig);
						fetchCommunities(updatedConfig);
					}}
					onSearch={(searchTerm) => {
						const updatedConfig = { query: searchTerm, page: 1 };
						setPaginationConfig(updatedConfig);
						fetchCommunities(updatedConfig);
					}}
				/>
			</div>
		</div>
	);
};

export default PlanDetails;
