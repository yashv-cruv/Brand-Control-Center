export function getModalQueryParam({ modalName }: { modalName: string }): boolean {
	if (typeof window === 'undefined') return false;
	const searchParams = new URLSearchParams(window.location.search);
	const modalParam = searchParams.get('modal');

	return modalParam === modalName;
}

export function getTabQueryParam({
	key,
	defaultValue,
	isUppercase,
}: {
	key: string;
	defaultValue: string;
	isUppercase?: boolean;
}) {
	if (typeof window === 'undefined') return false;
	const searchParams = new URLSearchParams(window.location.search);
	const tabParam = searchParams.get(key);
	return isUppercase ? tabParam?.toUpperCase() : tabParam ?? defaultValue;
}

// eslint-disable-next-line consistent-return
export function updateQueryParams(params: { key: string; value: string }[]) {
	if (typeof window === 'undefined') return false;

	const url = new URL(window.location.href);
	// eslint-disable-next-line prefer-destructuring
	const searchParams = url.searchParams;

	params.forEach(({ key, value }) => {
		if (searchParams.has(key)) {
			searchParams.set(key, value);
		} else {
			searchParams.append(key, value);
		}
	});

	window.history.replaceState({}, '', url.toString());
}

// eslint-disable-next-line consistent-return
export function deleteQueryParams({ paramsToDelete }: { paramsToDelete: string[] }) {
	if (typeof window === 'undefined') return false;
	const pathName = window.location.pathname;
	const searchParams: any = new URLSearchParams(window.location.search);

	paramsToDelete.forEach((param) => {
		searchParams.delete(param);
	});

	if (searchParams.size === 0) {
		window.history.replaceState('', '', `${pathName}`);
	} else {
		window.history.replaceState('', '', `${pathName}?${searchParams.toString()}`);
	}
}

export function getQueryParam({ key }: { key: string }): string {
	if (typeof window === 'undefined') return '';
	const searchParams = new URLSearchParams(window.location.search);
	return searchParams.get(key) ?? '';
}

export function removeAllQueryParams() {
	if (typeof window === 'undefined') return;
	const pathName = window.location.pathname;
	window.history.replaceState('', '', pathName);
}

export function getValidTabFromParams(validTabs: string[], paramKey: string): string | null {
	const searchParams = new URLSearchParams(window.location.search);
	const tabName = searchParams.get(paramKey);
	return validTabs.includes(tabName ?? '') ? tabName : null;
}
