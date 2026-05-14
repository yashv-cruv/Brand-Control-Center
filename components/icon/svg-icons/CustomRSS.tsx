import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomRSS = (props: SVGProps<SVGSVGElement>) => (
	<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512' id='rss' {...props}>
		<rect width='512' height='512' fill='#f80' rx='15%'></rect>
		<circle cx='145' cy='367' r='35' fill='#fff'></circle>
		<path
			fill='none'
			stroke='#fff'
			stroke-width='60'
			d='M109 241c89 0 162 73 162 162m114 0c0-152-124-276-276-276'></path>
	</svg>
);
export default SvgCustomRSS;
