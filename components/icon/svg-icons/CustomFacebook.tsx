import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomFacebook = (props: SVGProps<SVGSVGElement>) => (
	<svg width='24' height='24' viewBox='0 0 24 24' fill='none' {...props}>
		<g id='Facebook' clipPath='url(#clip0_29417_31491)'>
			<path
				id='Vector'
				d='M22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 16.84 5.44 20.87 10 21.8V15H8V12H10V9.5C10 7.57 11.57 6 13.5 6H16V9H14C13.45 9 13 9.45 13 10V12H16V15H13V21.95C18.05 21.45 22 17.19 22 12Z'
				fill='currentColor'
			/>
		</g>
		<defs>
			<clipPath id='clip0_29417_31491'>
				<rect width='24' height='24' fill='white' />
			</clipPath>
		</defs>
	</svg>
);
export default SvgCustomFacebook;
