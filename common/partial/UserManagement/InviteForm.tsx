import React, { FC, useRef, useState } from 'react';
import { debounce } from 'lodash';
import { generatePath } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import EmailTag from '@components/post-onboard/EmailTag';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
// import showNotification from '@components/extras/showNotification';
import { checkBrandUserExistAPI } from '@lib/api/roles';
import NotificationModal from '@common/partial/NotificationTemplate/Modal';
import RoleDropdown from './RoleDropdown';
import { TRole } from './type';
import { dashboardPagesMenu } from '../../../menu';

interface InviteFormProps {
	emailList: string[];
	setEmailList: (emails: string[]) => void;
	selectedRole: TRole;
	setSelectedRole: (role: TRole) => void;
	onCreateNewRole: () => void;
	roles: TRole[];
}

const InviteForm: FC<InviteFormProps> = ({
	emailList,
	setEmailList,
	selectedRole,
	setSelectedRole,
	onCreateNewRole,
	roles,
}) => {
	const [userExist, setUserExist] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [showPreviewTemplate, setShowPreviewTemplate] = useState(false);
	const [apiError, setApiError] = useState<string | null>(null);

	const debouncedApiCall = useRef(
		debounce(async (value: string) => {
			setIsLoading(true);
			try {
				const res = await checkBrandUserExistAPI(value);
				if (res.data.exists) {
					setUserExist(res.data.exists);
				}
			} catch (error: any) {
				if (error?.response?.data?.data?.err_msg) {
					const errMsg = error?.response?.data?.data?.err_msg?.email;
					setUserExist(true);
					setApiError(errMsg);
				}
			} finally {
				setIsLoading(false);
			}
		}, 500),
	).current;

	return (
		<>
			<NotificationModal
				isOpen={showPreviewTemplate}
				setIsOpen={setShowPreviewTemplate}
				workflowName='added-as-creator'
				brand={{}}
			/>

			<div className='col-12 mb-4'>
				<div className='d-flex justify-content-between align-items-center mb-2'>
					<label htmlFor='email' className='form-label text-gray-600 m-0'>
						Send to
					</label>
					<Button
						isLink
						type='button'
						color='primary'
						className='bg-transparent p-0'
						onClick={() => setShowPreviewTemplate(true)}>
						Preview Template
					</Button>
				</div>
				<EmailTag
					onChipAdd={setEmailList}
					chips={emailList}
					required={() => false}
					isExists={userExist}
					apiError={apiError}
					onValidEmail={(email) => {
						setApiError(null); // Clear API error on new valid email input
						setUserExist(false); // Clear existing error early
						// eslint-disable-next-line no-useless-escape
						const isEmailValid = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g.test(email);
						if (isEmailValid) {
							setIsLoading(true); // Early loading true for api call
							debouncedApiCall(email);
						}
					}}
					shouldPreventAction={userExist || isLoading}
				/>
			</div>
			<div className='col-12 mb-4'>
				<label htmlFor='email' className='form-label text-gray-600'>
					Assign as
				</label>
				<RoleDropdown
					selected={selectedRole.role}
					onChange={setSelectedRole}
					onCreateRole={onCreateNewRole}
					roles={roles}
					permission='manage_brand_users'
				/>
			</div>
			<div className='col-12 mb-4'>
				<div className='d-flex justify-content-between align-items-center mb-2'>
					<label htmlFor='email' className='form-label text-gray-600'>
						Permissions for <b>{selectedRole.role}</b>
					</label>
					<Tooltips
						title='This is a default role that you don’t have an access to edit permission'
						placement='left'
						className={selectedRole?.is_default ? 'me-3 d-block' : 'd-none'}>
						<Button
							isLink
							type='button'
							color='dark'
							className={`bg-transparent p-0 ${
								selectedRole?.is_default ? 'opacity-50 cursor-default' : ''
							}`}
							tag={selectedRole?.is_default ? undefined : 'a'}
							to={
								selectedRole?.is_default
									? undefined
									: generatePath(
											`${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${selectedRole._id}`,
										)
								// `/${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${selectedRole._id}`
							}>
							Edit Permissions{' '}
							{selectedRole?.is_default && (
								<Icon icon='info' size='2x' color='dark' className='fs-3' />
							)}
						</Button>
					</Tooltips>
				</div>
			</div>
		</>
	);
};

export default InviteForm;
