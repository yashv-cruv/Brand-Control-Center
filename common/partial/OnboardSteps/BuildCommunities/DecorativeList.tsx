import { COLORS } from '@styles/colors';
import { ComponentProps, useEffect, useRef, useState } from 'react';
import { createUseStyles } from 'react-jss';

type Props = ComponentProps<'ul'> & {
	/**
	 * Accepts curvatureMarginFromTop from 0 to 1 values only
	 */
	curvatureMarginFromTop: number;
};

// TODO: configuration of margin parameters is pending in this component.
/**
 * Decoration will apply only on li elements.
 * @param param0
 * @returns
 */
export const DecorativeList = ({
	children,
	className,
	curvatureMarginFromTop,
	...props
}: Props) => {
	const useDecorativeListStyles = createUseStyles({
		decorativeList: {
			listStyle: 'none',
			borderLeft: '2px solid',
			marginLeft: '20px',
			position: 'relative',
			height: 'fit-content',
			paddingLeft: '0.87em',
			'& li': {
				position: 'relative',
				'&::before': {
					content: '""',
					width: '33px',
					height: '13px',
					borderBottomLeftRadius: '19px',
					borderBottom: `2px solid ${COLORS.gray300}`,
					borderLeft: `2px solid ${COLORS.gray300}`,
					position: 'absolute',
					left: '-33px',
					top: `${curvatureMarginFromTop * 100}%`,
					transform: 'translateY(-100%)',
				},
				'&.has-child::before': {
					display: 'none',
				},
			},
		},
	});
	const [lastLiHeight, setLastLiHeight] = useState(0);
	const ulRef = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const ulElement = ulRef.current;
		if (!ulElement) return;
		function onChange() {
			if (!ulElement) return;
			const li = ulElement.querySelector('ul>li:last-child');
			if (li) setLastLiHeight(li.clientHeight * (1 - curvatureMarginFromTop));
		}
		onChange();
		const obs = new ResizeObserver(onChange);
		if (ulElement) obs.observe(ulElement);

		// eslint-disable-next-line consistent-return
		return () => {
			obs.disconnect();
		};
	}, [curvatureMarginFromTop]);

	return (
		<ul
			ref={ulRef}
			className={useDecorativeListStyles().decorativeList}
			style={{
				borderImage: `linear-gradient(to bottom, ${COLORS.gray300} calc(100% - ${
					lastLiHeight + 13
				}px), transparent ${lastLiHeight}px) 1`,
			}}
			// eslint-disable-next-line react/jsx-props-no-spreading
			{...props}>
			{children}
		</ul>
	);
};
