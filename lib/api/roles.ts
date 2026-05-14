/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable import/no-cycle */
import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function createRoleAPI(payload: {
	role: string;
	description: string;
	permissions: { [key: string]: Record<string, unknown> };
	emails: string[];
}) {
	const { role, description, permissions, emails } = payload;

	const finalPayload: {
		role: string;
		description: string;
		permissions: { [key: string]: Record<string, unknown> };
		emails?: string[];
	} = {
		role,
		description,
		permissions,
	};

	if (emails.length > 0) {
		finalPayload.emails = emails;
	}
	return api
		.post(routes.roles, finalPayload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in role creation API::', error);
			throw error;
		});
}

export async function updateRoleAPI(payload: {
	_id: string;
	role?: string;
	description?: string;
	permissions?: { [key: string]: Record<string, boolean | string> };
}) {
	return api
		.put(routes.roles, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in role update API::', error);
			throw error;
		});
}

export async function deleteRoleAPI(payload: { role_ids: string[] }) {
	return api
		.delete(routes.roles, { data: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in role deletion API::', error);
			throw error;
		});
}

export async function getRolesAPI(params: {
	page_no: number;
	limit: number;
	sort_by?: string | null;
	sort_dir?: string | null;
}) {
	return api
		.get(routes.roles, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get roles list API::', error);
			throw error;
		});
}

export async function getRoleDetailsAPI(params: { role_id: string }) {
	return api
		.get(routes.role, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get role details API::', error);
			throw error;
		});
}

export async function checkBrandUserExistAPI(email: string) {
	return api
		.get(routes.brandUsersExists, { params: { email } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in brand users exists API::', error);
			throw error;
		});
}

export async function inviteBrandUsersAPI({ ...payload }: { emails: string[]; role_id: string }) {
	return api
		.post(routes.brandUsersInvite, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in invite brand users API::', error);
			throw error;
		});
}

export async function getBrandUsersAPI(params: {
	page_no: number;
	limit: number;
	sort_by?: string | null;
	sort_dir?: string | null;
	query_string?: string | null;
}) {
	return api
		.get(routes.brandUsersList, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand users API::', error);
			throw error;
		});
}

export async function changeBrandUserRoleAPI({
	...payload
}: {
	user_id: string;
	new_role_id: string;
}) {
	return api
		.put(routes.brandUsersRole, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in change brand users role API::', error);
			throw error;
		});
}

/* Removed the specific user role, so the user still exists but has no role assigned */
export async function removeBrandUserRoleAPI({ ...payload }: { user_id: string }) {
	return api
		.delete(routes.brandUsers, { data: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in remove brand users role API::', error);
			throw error;
		});
}

export async function getBrandUsersByRoleIdAPI(params: {
	role_id: string;
	page_no: number;
	limit: number;
	sort_by?: string | null;
	sort_dir?: string | null;
	query_string?: string | null;
}) {
	return api
		.get(routes.brandRoleUsers, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand users by role API::', error);
			throw error;
		});
}

export async function getBrandUserPermissionsAPI(token?: string) {
	// Handled initially branch choose from the login screen case
	if (token) {
		try {
			const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v1${routes.brandUserPermissions}`;
			const response = await fetch(apiEndpoint, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const result = await response.json();
			return result;
		} catch (error) {
			console.error('Error in get brand permission API::', error);
			throw error;
		}
	}

	// For general cases
	return api
		.get(routes.brandUserPermissions)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand permission API::', error);
			throw error;
		});
}

export async function brandOwnershipTransferAPI({ ...payload }: { user_id: string }) {
	return api
		.post(routes.brandOwnershipTransfer, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in brand ownership transfer role API::', error);
			throw error;
		});
}

export async function brandOwnershipTransferResendAPI({ ...payload }: { user_id: string }) {
	return api
		.post(routes.brandOwnershipTransferResend, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in resend brand ownership transfer role API::', error);
			throw error;
		});
}

export async function brandOwnershipTransferCancelAPI({ ...payload }: { user_id: string }) {
	return api
		.delete(routes.brandOwnershipTransferCancel, {
			data: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in cancel brand ownership transfer role API::', error);
			throw error;
		});
}

export async function brandOwnershipTransferDetailsAPI(token: string) {
	return api
		.get(routes.brandOwnershipTransferDetails, { headers: { 'x-encrypted-token': token } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get Ownership Transfer Details API::', error);
			throw error;
		});
}

export async function brandOwnershipTransferAcceptAPI(token: any) {
	return api
		.post(routes.brandOwnershipTransferAccept, {}, { headers: { 'x-encrypted-token': token } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in Ownership Transfer Accept API::', error);
			throw error;
		});
}

export async function userInviteResendAPI(params: { user_id: string }) {
	return api
		.get(routes.brandUsersResendInvite, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in User Invite Resend API::', error);
			throw error;
		});
}
