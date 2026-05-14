import type { SVGProps } from 'react';
import * as React from 'react';

const CustomAdd = (props: SVGProps<SVGSVGElement>) => (
	<svg
		width='14'
		height='14'
		viewBox='0 0 14 14'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}>
		<line x1='7' y1='3.27841e-08' x2='7' y2='14' stroke='#585C61' strokeWidth='1.5' />
		<line y1='7' x2='14' y2='7' stroke='#585C61' strokeWidth='1.5' />
	</svg>
);
export default CustomAdd;
