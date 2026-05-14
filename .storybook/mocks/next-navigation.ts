export const useRouter = () => ({
	push: () => Promise.resolve(true),
	replace: () => Promise.resolve(true),
	back: () => {},
	forward: () => {},
	prefetch: () => Promise.resolve(),
	refresh: () => {},
});

export const usePathname = () => '/';
export const useSearchParams = () => new URLSearchParams();
export const useParams = () => ({});
export const redirect = () => {};
export const notFound = () => {};
