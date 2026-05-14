import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomDropbox = (props: SVGProps<SVGSVGElement>) => (
	<svg width='24' height='24' viewBox='0 0 24 24' fill='none' {...props}>
		<path
			d='M21 6.988L15.6885 3.6275L12 6.657L17.513 9.866L21 6.988ZM3 12.8235L8.4665 16.0275L12 13.3165L6.764 9.9845L3 12.8235ZM8.4665 3.6275L3 7.1505L6.764 9.9845L12 6.657L8.4665 3.6275ZM12 13.3165L15.6045 16.0275L21 12.8235L17.513 9.866L12 13.3165Z'
			fill='#1E88E5'
		/>
		<path
			d='M16.0975 16.8895L15.5235 17.231L14.9895 16.829L12 14.581L9.0775 16.823L8.5455 17.232L7.9665 16.8925L6.5 16.033V17.369L11.994 21L17.5 17.397V16.057L16.0975 16.8895Z'
			fill='#1E88E5'
		/>
	</svg>
);
export default SvgCustomDropbox;
