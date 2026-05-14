import React from 'react';

interface DiamondIconProps {
	color?: string;
	width?: number;
	height?: number;
}

const DiamondIcon: React.FC<DiamondIconProps> = ({
	color = '#ADB5BD',
	width = 20,
	height = 20,
}) => {
	return (
		<svg
			width={width}
			height={height}
			viewBox='0 0 20 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'>
			<g clipPath='url(#clip0_2644_339594)'>
				<path
					d='M15.7888 2.98195C15.677 2.83292 15.532 2.71195 15.3654 2.62864C15.1988 2.54533 15.0151 2.50195 14.8288 2.50195H5.22876C5.04247 2.50195 4.85873 2.54533 4.69211 2.62864C4.52548 2.71195 4.38054 2.83292 4.26876 2.98195L1.59916 6.54275C1.43715 6.7589 1.35281 7.02339 1.35977 7.29343C1.36674 7.56346 1.46462 7.82325 1.63756 8.03075L9.10796 17.0708C9.22059 17.2052 9.36134 17.3134 9.52029 17.3876C9.67925 17.4618 9.85254 17.5003 10.028 17.5003C10.2034 17.5003 10.3767 17.4618 10.5356 17.3876C10.6946 17.3134 10.8353 17.2052 10.948 17.0708L18.4184 8.03075C18.5913 7.82325 18.6892 7.56346 18.6962 7.29343C18.7031 7.02339 18.6188 6.7589 18.4568 6.54275L15.7888 2.98195Z'
					stroke={color}
					strokeWidth='1.2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M4.67969 2.63672L10.0301 17.5031'
					stroke={color}
					strokeWidth='1.2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M15.3789 2.63672L10.0293 17.5031'
					stroke={color}
					strokeWidth='1.2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M1.35938 7.30176H18.6978'
					stroke={color}
					strokeWidth='1.2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					d='M6.42969 7.30195L10.0297 2.50195L13.6297 7.30195'
					stroke={color}
					strokeWidth='1.2'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
			</g>
			<defs>
				<clipPath id='clip0_2644_339594'>
					<rect
						width='19.2'
						height='19.2'
						fill='white'
						transform='translate(0.400391 0.400391)'
					/>
				</clipPath>
			</defs>
		</svg>
	);
};

export default DiamondIcon;
