import React, { useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import {
	capitalizeFirstLetter,
	groupPermissions,
	jointSelectionConfig,
	permissionConfig,
} from './helper';
import { IGroupedPermissions, IPermissionData, TPermissionKey } from './types';

interface IPermissionsTable {
	data: IPermissionData;
	isViewOnly?: boolean;
	getPemissions?: (arg: IGroupedPermissions) => void;
	currentRoleId?: string;
}

const PermissionsTable: React.FC<IPermissionsTable> = ({
	data,
	isViewOnly = false,
	getPemissions,
	currentRoleId,
}) => {
	const [groupedPermissions, setGroupedPermissions] = useState({});
	const [selectedGroup, setSelectedGroup] = useState<string>(
		Object.entries(permissionConfig)[0][0],
	);
	const [permissions, setPermissions] = useState<IGroupedPermissions>(groupedPermissions);

	useEffect(() => {
		if (data) {
			const grouped = groupPermissions(data, permissionConfig);
			setGroupedPermissions(grouped);
			setPermissions(grouped);
		}
	}, [data]);

	useEffect(() => {
		// Select first group tab on role change
		setSelectedGroup(Object.entries(permissionConfig)[0][0]);
	}, [currentRoleId]);

	const handleCheckboxChange = (item: string, key: TPermissionKey) => {
		const updated = { ...permissions };
		const currentPermissions = updated[selectedGroup][item];
		const newValue = !currentPermissions[key];
		const targetResource = currentPermissions.resource;

		// Update selectedGroup (original logic)
		updated[selectedGroup] = {
			...permissions[selectedGroup],
			[item]: { ...currentPermissions, [key]: newValue },
		};

		if (jointSelectionConfig[item]?.includes(key)) {
			jointSelectionConfig[item].forEach((jointKey) => {
				updated[selectedGroup][item][jointKey] = newValue;
			});
		}

		if (['create', 'edit', 'delete'].includes(key) && newValue) {
			updated[selectedGroup][item].view = true;
		}

		if (key === 'view' && !newValue) {
			['create', 'edit', 'delete'].forEach((perm) => {
				updated[selectedGroup][item][perm as TPermissionKey] = false;
			});
		}

		// Update other groups with matching resource
		Object.keys(permissions).forEach((group) => {
			Object.entries(permissions[group]).forEach(([groupItem, groupPerms]) => {
				if (groupPerms.resource === targetResource) {
					updated[group][groupItem] = {
						...groupPerms,
						[key]: newValue,
					};

					if (jointSelectionConfig[groupItem]?.includes(key)) {
						jointSelectionConfig[groupItem].forEach((jointKey) => {
							updated[group][groupItem][jointKey] = newValue;
						});
					}

					if (['create', 'edit', 'delete'].includes(key) && newValue) {
						updated[group][groupItem].view = true;
					}

					if (key === 'view' && !newValue) {
						['create', 'edit', 'delete'].forEach((perm) => {
							updated[group][groupItem][perm as TPermissionKey] = false;
						});
					}
				}
			});
		});

		if (getPemissions) getPemissions(Object.assign({}, ...Object.values(updated)));

		return updated;
	};

	const handleHeaderCheckboxChange = (key: TPermissionKey) => {
		const allChecked = Object.values(permissions[selectedGroup]).every((p) => p[key]);
		const newValue = !allChecked;
		const updated: IGroupedPermissions = { ...permissions, [selectedGroup]: {} };

		// 1. Update selectedGroup (original logic)
		Object.entries(permissions[selectedGroup]).forEach(([item, permission]) => {
			updated[selectedGroup][item] = { ...permission, [key]: newValue };

			if (jointSelectionConfig[item]?.includes(key)) {
				jointSelectionConfig[item].forEach((jointKey) => {
					updated[selectedGroup][item][jointKey] = newValue;
				});
			}

			if (['create', 'edit', 'delete'].includes(key) && newValue) {
				updated[selectedGroup][item].view = true;
			}

			if (key === 'view' && !newValue) {
				['create', 'edit', 'delete'].forEach((perm) => {
					updated[selectedGroup][item][perm as TPermissionKey] = false;
				});
			}
		});

		// 2. Update other groups with matching resource
		Object.keys(permissions).forEach((group) => {
			if (group === selectedGroup) return;

			Object.entries(permissions[group]).forEach(([item, permission]) => {
				const selectedItem = Object.values(permissions[selectedGroup]).find(
					(p) => p.resource === permission.resource,
				);

				if (selectedItem) {
					if (!updated[group]) updated[group] = {};
					updated[group][item] = { ...permission, [key]: newValue };

					if (jointSelectionConfig[item]?.includes(key)) {
						jointSelectionConfig[item].forEach((jointKey) => {
							updated[group][item][jointKey] = newValue;
						});
					}

					if (['create', 'edit', 'delete'].includes(key) && newValue) {
						updated[group][item].view = true;
					}

					if (key === 'view' && !newValue) {
						['create', 'edit', 'delete'].forEach((perm) => {
							updated[group][item][perm as TPermissionKey] = false;
						});
					}
				}
			});
		});

		if (getPemissions) getPemissions(Object.assign({}, ...Object.values(updated)));

		return updated;
	};

	if (Object.values(permissions).length === 0 || !permissions) {
		return null;
	}

	return (
		<div>
			<div className='overflow-x-scroll mb-4 w-100'>
				<div className='d-flex gap-3 border-bottom sdk-tabs'>
					{Object.keys(groupedPermissions).map((group, index) => (
						<Button
							key={index?.toString()}
							className={`p-1 rounded-0 d-flex align-items-center fw-medium ${
								selectedGroup === group ? 'text-primary active' : 'text-gray-700'
							}`}
							style={{ whiteSpace: 'nowrap' }}
							onClick={() => setSelectedGroup(group)}>
							{group}
						</Button>
					))}
				</div>
			</div>

			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							<th>Permissions</th>
							{(['create', 'edit', 'delete', 'view'] as TPermissionKey[]).map(
								(key) => {
									const allChecked = Object.values(
										permissions[selectedGroup],
									).every((p) => p[key]);

									const someChecked = Object.values(
										permissions[selectedGroup],
									).some((p) => p[key]);
									return (
										<th key={key} className={isViewOnly ? 'text-center' : ''}>
											{isViewOnly ? (
												<small>{capitalizeFirstLetter(key)}</small>
											) : (
												<span className='d-flex align-items-center gap-2'>
													<input
														type='checkbox'
														checked={Object.values(
															permissions[selectedGroup],
														).every((p) => p[key])}
														ref={(el) => {
															if (el)
																el.indeterminate =
																	someChecked && !allChecked;
														}}
														onChange={() =>
															handleHeaderCheckboxChange(key)
														}
														className='w-16px h-16px'
													/>
													{capitalizeFirstLetter(key)}
												</span>
											)}
										</th>
									);
								},
							)}
						</tr>
					</thead>
					<tbody>
						{Object.entries(permissions[selectedGroup] || {}).map(
							([item, permission]) => (
								<tr key={item}>
									<td>{permission?.label || item}</td>
									{(['create', 'edit', 'delete', 'view'] as TPermissionKey[]).map(
										(key) => (
											<td
												key={key}
												className={
													isViewOnly ? 'text-center' : 'text-start'
												}
												aria-label={key}>
												{(!isViewOnly || permission[key]) && (
													<input
														type='checkbox'
														checked={permission[key]}
														onChange={() =>
															handleCheckboxChange(item, key)
														}
														style={{
															verticalAlign: 'middle',
														}}
														className='w-16px h-16px'
														disabled={isViewOnly}
													/>
												)}
											</td>
										),
									)}
								</tr>
							),
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default PermissionsTable;
