import type { SVGProps } from 'react';
import * as React from 'react';

const CustomArrowCornerLeft = (props: SVGProps<SVGSVGElement>) => (
	<svg
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}>
		<path
			d='M6 6.5L14 14'
			stroke='#1D1F20'
			strokeWidth='2'
			strokeLinecap='square'
			strokeLinejoin='round'
		/>
		<path
			d='M15 7L15 15H7'
			stroke='#1D1F20'
			strokeWidth='2'
			strokeLinecap='square'
			strokeLinejoin='round'
		/>
	</svg>
);
export default CustomArrowCornerLeft;
