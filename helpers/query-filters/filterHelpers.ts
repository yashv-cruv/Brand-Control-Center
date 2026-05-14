export const stringFilter = (defaultValue = '') => ({
	default: defaultValue,
	parse: (value?: string | string[]) => (typeof value === 'string' ? value : defaultValue),
	serialize: (value: string) => (value && value !== defaultValue ? value : undefined),
});

export const numberFilter = (defaultValue = 1) => ({
	default: defaultValue,
	parse: (value?: string | string[]) => Number(value || defaultValue),
	serialize: (value: number) => (value !== defaultValue ? String(value) : undefined),
});

export const arrayFilter = (defaultValue: string[] = []) => ({
	default: defaultValue,
	parse: (value?: string | string[]) =>
		typeof value === 'string' ? value.split(',') : defaultValue,
	serialize: (value: string[]) => (value?.length ? value.join(',') : undefined),
});

export const booleanFilter = (defaultValue = false) => ({
	default: defaultValue,
	parse: (value?: string | string[]) => value === 'true',
	serialize: (value: boolean) => (value !== defaultValue ? String(value) : undefined),
});

/**
 * ISO date handling
 */
export const dateFilter = (defaultValue: Date | null = null) => ({
	default: defaultValue,
	parse: (value?: string | string[]) =>
		typeof value === 'string' ? new Date(value) : defaultValue,
	serialize: (value: Date | null) => (value ? value.toISOString() : undefined),
});
