import {
	privateCommunityLoopConfig,
	publicCommunityLoopconfig,
} from '@common/function/privacyConfig';
import { Action, CommunityLoopConfig, MappedAction } from './type';

export const getChangedValues = (values: any, initialValues: any): { [key: string]: any } => {
	return Object.keys(values).reduce(
		(changedValues, key) => {
			if (values[key] !== initialValues[key]) {
				changedValues[key] = values[key];
			}
			return changedValues;
		},
		{} as { [key: string]: any },
	);
};

export const getDefaultAccessTypes = (selectType1: number) => {
	if (selectType1 === 1) {
		// Public Community
		return {
			accessTypeOne:
				publicCommunityLoopconfig
					.find((config) => config.id === 3)
					?.access_types.find((option) => option.is_default)?.id || '5',
			accessTypeTwo:
				publicCommunityLoopconfig
					.find((config) => config.id === 5)
					?.access_types.find((option) => option.is_default)?.id || '9',
		};
	}

	return {
		accessTypeOne:
			privateCommunityLoopConfig
				.find((config) => config.id === 4)
				?.access_types.find((option) => option.is_default)?.id || '7',
		accessTypeTwo:
			privateCommunityLoopConfig
				.find((config) => config.id === 6)
				?.access_types.find((option) => option.is_default)?.id || '11',
	};
};

export const getAccessTypeObjects = (selectType2: number, values: any) => {
	if (selectType2 === 1) {
		// Public Community
		const accessTypeOne = publicCommunityLoopconfig
			.find((config) => config.id === 3)
			?.access_types.find((option) => option.id === Number(values.accessTypeOne));

		const accessTypeTwo = publicCommunityLoopconfig
			.find((config) => config.id === 5)
			?.access_types.find((option) => option.id === Number(values.accessTypeTwo));

		return {
			accessTypeOne: accessTypeOne
				? { action_id: 3, access_type_id: accessTypeOne.id }
				: null,
			accessTypeTwo: accessTypeTwo
				? { action_id: 5, access_type_id: accessTypeTwo.id }
				: null,
		};
	}

	if (selectType2 === 2) {
		// Private Community
		const accessTypeOne = privateCommunityLoopConfig
			.find((config) => config.id === 4)
			?.access_types.find((option) => option.id === Number(values.accessTypeOne));

		const accessTypeTwo = privateCommunityLoopConfig
			.find((config) => config.id === 6)
			?.access_types.find((option) => option.id === Number(values.accessTypeTwo));

		return {
			accessTypeOne: accessTypeOne
				? { action_id: 4, access_type_id: accessTypeOne.id }
				: null,
			accessTypeTwo: accessTypeTwo
				? { action_id: 6, access_type_id: accessTypeTwo.id }
				: null,
		};
	}

	return { accessTypeOne: null, accessTypeTwo: null };
};

export const getAccessTypeTitles = (
	actions: Action[] | undefined,
	configs: CommunityLoopConfig[] | undefined,
): MappedAction[] => {
	if (!actions || !Array.isArray(actions)) {
		console.error("Error: 'actions' is undefined or not an array");
		return [];
	}

	if (!configs || !Array.isArray(configs)) {
		console.error("Error: 'configs' is undefined or not an array");
		return [];
	}

	return actions.map(({ action_id, access_type_id }) => {
		const foundConfig = configs.find((config) => config.id === action_id);
		const foundAccessType = foundConfig?.access_types.find(
			(type) => type.id === access_type_id,
		);

		return {
			action_id,
			access_type_id,
			title: foundAccessType ? foundAccessType.title : null,
		};
	});
};
