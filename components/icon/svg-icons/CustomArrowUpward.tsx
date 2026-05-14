import type { SVGProps } from 'react';
import * as React from 'react';

const CustomArrowUpward = (props: SVGProps<SVGSVGElement>) => (
	<svg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'>
		<path
			d='M10.0013 17.5L10.0013 2.5'
			stroke='white'
			stroke-width='1.875'
			stroke-linecap='round'
		/>
		<path
			d='M5 7.5L9.70537 2.79463C9.86809 2.63191 10.1319 2.63191 10.2946 2.79463L15 7.5'
			stroke='white'
			stroke-width='1.875'
			stroke-linecap='round'
		/>
	</svg>
);

export default CustomArrowUpward;
