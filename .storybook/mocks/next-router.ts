export const useRouter = () => ({
	push: () => Promise.resolve(true),
	replace: () => Promise.resolve(true),
	back: () => {},
	forward: () => {},
	prefetch: () => Promise.resolve(),
	query: {},
	pathname: '/',
	asPath: '/',
	basePath: '',
	locale: undefined,
	locales: [],
	defaultLocale: undefined,
	isReady: true,
	isFallback: false,
	isPreview: false,
	events: {
		on: () => {},
		off: () => {},
		emit: () => {},
	},
	route: '/',
});

export const usePathname = () => '/';
export const useSearchParams = () => new URLSearchParams();

export const Router = {
	events: {
		on: () => {},
		off: () => {},
		emit: () => {},
	},
};

export default { useRouter, Router };
