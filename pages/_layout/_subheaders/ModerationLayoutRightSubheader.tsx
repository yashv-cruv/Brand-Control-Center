import { FC, useLayoutEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import Checks from '@components/bootstrap/forms/Checks';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import {
	getRequestsAutoAcceptAPI,
	updateRequestsAutoAcceptAPI,
} from '@lib/api/v2/moderateUserRequests';
import { COLORS } from '@styles/colors';
import { SubHeaderRight } from '../../../layout/SubHeader/SubHeader';

type TOptions = {
	creator: boolean;
	community: boolean;
	group: boolean;
};

const labels: Record<keyof TOptions, string> = {
	creator: 'Creator',
	community: 'Community Member',
	group: 'Group Member',
};

const useStyles = createUseStyles({
	dropdownBtn: {
		'&:first-child:active, &.btn.show': {
			borderColor: 'transparent !important',
		},
	},
	dropdownIcon: {
		width: 20,
		height: 20,
	},
	dropdownItem: {
		'&:hover': {
			color: COLORS.gray800,
		},
		borderRadius: 6,
		color: COLORS.gray800,
		fontWeight: 500,
	},
});

const ModerationLayoutRightSubheader: FC = () => {
	const classes = useStyles();
	const [checkedOptions, setCheckedOptions] = useState<TOptions>({
		creator: false,
		community: false,
		group: false,
	});
	const [isLoading, setIsLoading] = useState(false);

	const getRequestsAutoAcceptDetails = async () => {
		await getRequestsAutoAcceptAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					setCheckedOptions({
						creator: data.auto_accept_ks_to_cb_request,
						community: data.auto_accept_community_member_request,
						group: data.auto_accept_group_member_request,
					});
				}
			})
			.catch(() => setCheckedOptions(checkedOptions));
	};

	const handleAutoAccept = async (config: TOptions) => {
		const payload = {
			auto_accept_ks_to_cb_request: config.creator,
			auto_accept_community_member_request: config.community,
			auto_accept_group_member_request: config.group,
		};
		setIsLoading(true);

		updateRequestsAutoAcceptAPI(payload)
			.then(async ({ code }) => {
				if (code === 200) {
					await getRequestsAutoAcceptDetails();
					showNotification('Success!', 'Auto-accept has been updated successfully.');
				}
			})
			.catch(() => showNotification('Error', 'Something went wrong. Please try again later.'))
			.finally(() => setIsLoading(false));
	};

	const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, checked } = e.target;
		const updatedOptions = { ...checkedOptions, [name]: checked };
		setCheckedOptions(updatedOptions);
		handleAutoAccept(updatedOptions);
	};

	const getSelectedRoles = () => {
		return (
			Object?.entries(checkedOptions)
				.filter(([, value]) => value)
				.map(([key]) => labels[key as keyof TOptions])
				.join(', ') || 'Select Type'
		);
	};

	useLayoutEffect(() => {
		getRequestsAutoAcceptDetails();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<SubHeaderRight>
			<div>
				<Dropdown>
					<DropdownToggle hasIcon={false}>
						<Button className={`input-group p-0 ${classes.dropdownBtn}`}>
							<div className='input-group d-flex'>
								<span className='input-group-text gap-1 fw-medium text-gray-600'>
									Auto Accept
									<Tooltips
										title='Auto-Accept lets you approve all pending and future requests for the selected role instantly.'
										className='mb-2'>
										<Icon
											className='flex-shrink-1'
											icon='InfoOutline'
											size='lg'
										/>
									</Tooltips>
								</span>
								<span
									className='form-control text-start fw-medium'
									style={{ minWidth: '180px' }}>
									<span className='d-flex align-items-center justify-content-between'>
										<span
											className={`text-truncate ${
												getSelectedRoles() === 'Select Type'
													? 'text-gray-500'
													: ''
											}`}
											style={{ maxWidth: '140px' }}>
											{getSelectedRoles()}
										</span>
										<Icon
											icon='KeyboardArrowDown'
											className={`text-gray-600 flex-shrink-1 ${classes.dropdownIcon}`}
											size='lg'
										/>
									</span>
								</span>
							</div>
						</Button>
					</DropdownToggle>

					<DropdownMenu isAlignmentEnd>
						{(Object.keys(checkedOptions) as (keyof TOptions)[]).map((key) => (
							<DropdownItem
								key={key}
								className={isLoading ? 'user-select-none opacity-50' : ''}>
								<span className={classes.dropdownItem}>
									<Checks
										id={key}
										name={key}
										type='checkbox'
										onChange={handleToggle}
										checked={checkedOptions[key]}
										label={labels[key]}
										className='fw-medium text-gray-800'
										disabled={
											!hasPermission(
												'user_requests',
												['create', 'edit'],
												true,
											)
										}
									/>
								</span>
							</DropdownItem>
						))}
					</DropdownMenu>
				</Dropdown>
			</div>
		</SubHeaderRight>
	);
};

export default ModerationLayoutRightSubheader;
