import type { SVGProps } from 'react';
import * as React from 'react';

const CustomCamera = (props: SVGProps<SVGSVGElement>) => {
	return (
		<svg width='24' height='24' viewBox='0 0 24 24' fill='none' {...props}>
			<g clip-path='url(#clip0_10212_147320)'>
				<path
					opacity='0.3'
					d='M4 17.9989H15.9989V6H4V17.9989ZM7.3797 12.8294L8.99955 14.9992L11.6193 11.4995L14.999 15.9991H4.99991L7.3797 12.8294Z'
					fill='currentColor'
				/>
				<path
					d='M11.6194 11.5L8.99964 14.9997L7.37979 12.8299L5 15.9996H14.9991L11.6194 11.5Z'
					fill='currentColor'
				/>
				<path
					d='M18 10.48V6C18 4.9 17.1 4 16 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H16C17.1 20 18 19.1 18 18V13.52L22 17.5V6.5L18 10.48ZM16 18H4V6H16V18Z'
					fill='currentColor'
				/>
			</g>
			<defs>
				<clipPath id='clip0_10212_147320'>
					<rect width='24' height='24' fill='white' />
				</clipPath>
			</defs>
		</svg>
	);
};

export default CustomCamera;
