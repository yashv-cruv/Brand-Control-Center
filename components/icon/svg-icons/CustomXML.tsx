import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomXML = (props: SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='25'
		height='25'
		viewBox='0 0 25 25'
		fill='none'
		{...props}>
		<rect x='0.25' y='0.25' width='24.5' height='24.5' rx='4.25' fill='white' />
		<rect
			x='0.25'
			y='0.25'
			width='24.5'
			height='24.5'
			rx='4.25'
			stroke='#DEE2E6'
			stroke-width='0.5'
		/>
		<path
			d='M0.5 14.5H24.5V20.5C24.5 22.7091 22.7091 24.5 20.5 24.5H4.5C2.29086 24.5 0.5 22.7091 0.5 20.5V14.5Z'
			fill='#F29C1D'
		/>
		<path
			d='M8.25798 19.5727L9.76998 22.0017H8.87398L7.77498 20.2377L6.74598 22.0017H5.85698L7.36898 19.5727L5.84998 17.1367H6.74598L7.85198 18.9147L8.88798 17.1367H9.77698L8.25798 19.5727Z'
			fill='white'
		/>
		<path
			d='M15.7701 17.1367V22.0017H14.9721V18.6697L13.4881 22.0017H12.9351L11.4441 18.6697V22.0017H10.6461V17.1367H11.5071L13.2151 20.9517L14.9161 17.1367H15.7701Z'
			fill='white'
		/>
		<path d='M17.6169 21.3577H19.2619V22.0017H16.8189V17.1367H17.6169V21.3577Z' fill='white' />
		<path
			d='M10 6L7.85355 8.14645C7.65829 8.34171 7.65829 8.65829 7.85355 8.85355L10 11'
			stroke='#F29C1D'
			stroke-linecap='round'
		/>
		<path
			d='M15 11L17.1464 8.85355C17.3417 8.65829 17.3417 8.34171 17.1464 8.14645L15 6'
			stroke='#F29C1D'
			stroke-linecap='round'
		/>
		<path d='M13.5 4.5L11.4904 12' stroke='#F29C1D' stroke-linecap='round' />
	</svg>
);
export default SvgCustomXML;
