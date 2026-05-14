import { useOptionsStore } from '@providers/store';

type TAction = 'create' | 'edit' | 'delete' | 'view';

type TPermissions = { create: boolean; edit: boolean; delete: boolean; view: boolean };

export function hasPermission(
	module: string,
	actions: TAction | TAction[],
	checkAtLeastOneAction?: boolean,
): boolean {
	const permissionsConfig = useOptionsStore?.getState()?.permissions;

	if (!permissionsConfig[module]) return false;

	const modulePermissions: TPermissions = permissionsConfig[module];

	const actionsToCheck = Array.isArray(actions) ? actions : [actions];

	const checkMethod = checkAtLeastOneAction ? 'some' : 'every';

	return actionsToCheck[checkMethod]((action) => {
		switch (action) {
			case 'create':
				return modulePermissions.create;
			case 'edit':
				return modulePermissions.edit;
			case 'delete':
				return modulePermissions.delete;
			case 'view':
				return modulePermissions.view;
			default:
				return false;
		}
	});
}

export function isReadOnlyField(module: string): boolean {
	const permissionsConfig = useOptionsStore?.getState()?.permissions;

	if (!permissionsConfig[module]) return false;

	const modulePermissions: TPermissions = permissionsConfig[module];

	const isReadOnly =
		modulePermissions.view === true &&
		modulePermissions.edit === false &&
		modulePermissions.delete === false &&
		modulePermissions.create === false;

	return isReadOnly;
}
