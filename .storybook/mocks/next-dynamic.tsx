import { Suspense, lazy } from 'react';

const dynamic = (importFn: () => Promise<any>, _options?: any) => {
	const LazyComponent = lazy(importFn);
	const Wrapper = (props: any) => (
		<Suspense fallback={null}>
			<LazyComponent {...props} />
		</Suspense>
	);
	Wrapper.displayName = 'DynamicComponent';
	return Wrapper as any;
};

export default dynamic;
