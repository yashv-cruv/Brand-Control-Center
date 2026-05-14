import React, { useEffect, useRef, useState, FC } from 'react';
import { debounce } from 'lodash';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import SearchInput from '@components/forms/SearchInput';
import PaginationButtons from '@components/PaginationButtons';
import showNotification from '@components/extras/showNotification';
import NoResultsState from '@common/partial/CommonNoResult';
import {
	getBrandUsersByRoleIdAPI,
	getRoleDetailsAPI,
	getRolesAPI,
	updateRoleAPI,
} from '@lib/api/roles';
import { TActionType, TNewRoleFormValues } from '../type';
import BrandUserTable from '../BrandUser/BrandUserTable';
import ActionModal from '../ActionModal';
import ChangeRoleDrawer from '../ChangeRole';
import { TPaginationConfig } from './types';
import { dashboardPagesMenu } from '../../../../menu';
import { TRole } from '../BrandUser/type';

type TActionModalState = {
	id: string;
	action: TActionType;
} | null;

const paginationOpt = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	query: null,
};

interface IEditRole {
	roleId: string;
	onSetRoleName: (role: string) => void;
}

const EditRole: FC<IEditRole> = ({ roleId, onSetRoleName }) => {
	const router = useBrandRouter();

	const [isActionModalOpen, setIsActionModalOpen] = useState<TActionModalState>(null);
	const [isChangeRoleOpen, setIsChangeRoleOpen] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [assignedUsers, setAssignedUsers] = useState([]);
	const [noOfAssignedUsers, setNoOfAssignedUsers] = useState(0);
	const [roleDetails, setRoleDetails] = useState({});
	const [roles, setRoles] = useState([]);
	const [paginationConfig, setPaginationConfig] = useState<TPaginationConfig>(paginationOpt);

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Role name is required')
			.max(50, 'Maximum 50 characters are allowed for the role name')
			.test('not-only-spaces', 'Invalid role name', (value: string) => value?.trim() !== ''),
		description: Yup.string()
			.required('Role description is required')
			.max(160, 'Maximum 160 characters are allowed for the description')
			.test(
				'not-only-spaces',
				'Invalid description name',
				(value: string) => value?.trim() !== '',
			),
	});

	const formik = useFormik<TNewRoleFormValues>({
		initialValues: {
			// @ts-ignore
			name: roleDetails?.role || '',
			// @ts-ignore
			description: roleDetails?.description || '',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const payload = {
				_id: roleId as string,
				role: values.name,
				description: values.description,
			};
			updateRoleAPI(payload)
				.then(({ code, data }) => {
					if (code === 200) {
						setRoleDetails(data);
						showNotification('Success!', 'Role details has been updated successfully.');
					}
				})
				.catch(() => null)
				.finally(() => setSubmitting(false));
		},
	});

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setPaginationConfig((prevConfig) => ({
				...prevConfig,
				query: value,
				pageNo: 1,
			}));
		}, 400),
	).current;

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		setIsLoading(true);
		debouncedUpdatePagination(val);
	};

	const getRoleDetails = () => {
		if (!roleId) return;
		getRoleDetailsAPI({ role_id: roleId as string })
			.then(({ code, data }) => {
				if (code === 200) {
					setRoleDetails(data);
					onSetRoleName(data.role);
				}
			})
			.catch(() => setRoleDetails({}));
	};

	const getAssginedUsers = async (config: TPaginationConfig) => {
		if (!roleId) return;
		await getBrandUsersByRoleIdAPI({
			role_id: roleId as string,
			limit: config.limit,
			page_no: config.pageNo,
			query_string: config.query,
			sort_by: config.sortBy,
			sort_dir: config.sortDir,
		})
			.then(({ code, data }) => {
				if (code === 200) {
					setAssignedUsers(data?.users || []);
					setNoOfAssignedUsers(data?.pagination?.total || 0);
				}
			})
			.catch(() => {
				setAssignedUsers([]);
				setNoOfAssignedUsers(0);
			})
			.finally(() => setIsLoading(false));
	};

	const getRoles = () => {
		getRolesAPI({ page_no: 1, limit: 100 })
			.then(({ code, data }) => {
				if (code === 200) {
					setRoles(data.roles);
				}
			})
			.catch(() => setRoles([]));
	};

	useEffect(() => {
		getAssginedUsers(paginationConfig);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	useEffect(() => {
		getRoleDetails();
		getRoles();

		return () => {
			setRoles([]);
			setRoleDetails({});
			setAssignedUsers([]);
			setNoOfAssignedUsers(0);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [roleId]);

	const isEmptyState = !isLoading && searchInputVal === '' && assignedUsers?.length === 0;
	const hasNoSearchResults = !isLoading && searchInputVal !== '' && assignedUsers?.length === 0;
	const containerStyle = {
		height: '100%',
		maxHeight: `calc(100vh - 477px)`,
	};

	// Initial Loading View
	if (Object.values(roleDetails).length === 0 || !roleDetails) {
		return (
			<Card stretch className='rounded-4'>
				<CardBody className='align-content-center text-center'>
					<Spinner color='primary' />
				</CardBody>
			</Card>
		);
	}

	return (
		<>
			{/* User Remove Modal */}
			<ActionModal
				action={isActionModalOpen?.action || null}
				isOpen={!!isActionModalOpen}
				setIsOpen={() => setIsActionModalOpen(null)}
				items={{ id: isActionModalOpen?.id }}
				onSuccess={() => getAssginedUsers(paginationOpt)}
			/>

			{/* Change User Role Modal */}
			<ChangeRoleDrawer
				roles={roles?.filter((role: TRole) => role.role !== 'Owner')}
				userDetails={isChangeRoleOpen}
				isOpen={!!isChangeRoleOpen}
				setIsOpen={() => setIsChangeRoleOpen(null)}
				updateList={() => getAssginedUsers(paginationOpt)}
			/>

			<Card stretch className='rounded-4'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h4' className='h5 text-nowrap'>
							Edit Role
						</CardTitle>
					</CardLabel>
					<Button
						color='primary'
						isLight
						tag='a'
						to={router.generatePath(
							`${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${roleId}`,
						)}>
						Manage Permissions
					</Button>
				</CardHeader>
				<CardBody isScrollable className='pt-0'>
					<div className='col-md-12 mb-3'>
						<FormGroup
							id='name'
							label='Role Name'
							currentCharLength={formik.values.name.length}
							charLength={50}
							isRequired>
							<Input
								type='text'
								name='name'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								placeholder='Enter Title'
							/>
						</FormGroup>
					</div>
					<div className='col-md-12 mb-4'>
						<FormGroup
							id='description'
							label='Description'
							currentCharLength={formik.values.description.length}
							charLength={160}
							isRequired>
							<Textarea
								name='description'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.description}
								isValid={formik.isValid}
								isTouched={formik.touched.description}
								invalidFeedback={formik.errors.description}
								placeholder='Enter Description'
							/>
						</FormGroup>
					</div>
					<div className='col-12'>
						<div className='align-items-center justify-content-between mb-3 row'>
							<div className='col-6'>
								<h6 className='text-gray-800 mb-0'>
									Assigned Users{' '}
									{noOfAssignedUsers !== 0 && `(${noOfAssignedUsers})`}
								</h6>
							</div>
							{(isLoading && noOfAssignedUsers === 0) || isEmptyState ? null : (
								<div className='col-auto'>
									<SearchInput
										id='search-input'
										onChange={handleSearch}
										value={searchInputVal}
										placeholder='Search'
									/>
								</div>
							)}
						</div>
					</div>
					<div
						className='col-12'
						style={{
							...(isEmptyState || isLoading || hasNoSearchResults
								? containerStyle
								: {}),
						}}>
						{isLoading && (
							<div
								className='d-flex align-items-center justify-content-center h-100'
								style={{ ...(isEmptyState ? containerStyle : {}) }}>
								<Spinner color='primary' />
							</div>
						)}

						{isEmptyState && (
							<div className='d-flex flex-column align-items-center justify-content-center bg-l25-light rounded-1 h-100'>
								<p className='fw-medium text-gray-600 text-center'>
									You haven’t added any users to this role yet. <br /> Invite
									users to assign them the custom
									<br /> permissions you’ve created.
								</p>
								<Button
									color='primary'
									isLight
									tag='a'
									to={router.generatePath(
										dashboardPagesMenu.settings.subMenu.manageBrandUsers.path,
										{ inviteUser: 'true' },
									)}
									// to={`/${dashboardPagesMenu.settings.subMenu.manageBrandUsers.path}/?inviteUser=true`}
								>
									Invite User
								</Button>
							</div>
						)}

						{/* No results found */}
						<NoResultsState isShown={hasNoSearchResults} />

						{!isLoading && noOfAssignedUsers > 0 && (
							<BrandUserTable
								data={assignedUsers}
								onSetItem={(item: any, kind: any) => {
									if (kind !== 'change_role') {
										setIsActionModalOpen({ action: kind, id: item.user_id });
									}
									if (kind === 'change_role') {
										setIsChangeRoleOpen(item);
									}
								}}
								paginationConfig={paginationConfig}
								setPaginationConfig={setPaginationConfig}
								kind='edit'
							/>
						)}

						{noOfAssignedUsers > 0 && (
							<PaginationButtons
								data={noOfAssignedUsers}
								className='px-0 pb-0'
								label='users'
								setCurrentPage={(pageNo: number) =>
									setPaginationConfig((prev) => ({ ...prev, pageNo }))
								}
								currentPage={paginationConfig.pageNo}
								perPage={paginationConfig.limit}
								setPerPage={(limit: number) =>
									setPaginationConfig((prev) => ({ ...prev, limit, pageNo: 1 }))
								}
							/>
						)}
					</div>
				</CardBody>
				<CardFooter className='border-top'>
					<CardFooterRight>
						<Button
							color='primary'
							isLink
							isDisable={formik.isSubmitting}
							onClick={() => router.back()}>
							Cancel
						</Button>
						<Button
							isDisable={!formik.dirty || !formik.isValid || formik.isSubmitting}
							color='primary'
							onClick={formik.handleSubmit}>
							{formik.isSubmitting && <Spinner isSmall className='me-2' />}
							Save
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default EditRole;
