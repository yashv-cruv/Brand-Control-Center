import type { SVGProps } from 'react';
import * as React from 'react';

const CustomDuplicate = (props: SVGProps<SVGSVGElement>) => {
	return (
		<svg width='20' height='20' viewBox='0 0 20 20' fill='none' {...props}>
			<path
				opacity='0.3'
				d='M6.66602 5.8335H15.8327V17.5002H6.66602V5.8335Z'
				fill='currentColor'
			/>
			<path
				d='M13.3327 0.833496H3.33268C2.41602 0.833496 1.66602 1.5835 1.66602 2.50016V14.1668H3.33268V2.50016H13.3327V0.833496ZM15.8327 4.16683H6.66602C5.74935 4.16683 4.99935 4.91683 4.99935 5.8335V17.5002C4.99935 18.4168 5.74935 19.1668 6.66602 19.1668H15.8327C16.7493 19.1668 17.4993 18.4168 17.4993 17.5002V5.8335C17.4993 4.91683 16.7493 4.16683 15.8327 4.16683ZM15.8327 17.5002H6.66602V5.8335H15.8327V17.5002Z'
				fill='currentColor'
			/>
			<path
				d='M8.75 11.75H13.75'
				stroke='currentColor'
				strokeWidth='1.5'
				strokeLinecap='round'
			/>
			<path
				d='M11.25 9.25L11.25 14.25'
				stroke='currentColor'
				strokeWidth='1.5'
				strokeLinecap='round'
			/>
		</svg>
	);
};

export default CustomDuplicate;
