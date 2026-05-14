import Icon from '@components/icon/Icon';
import classNames from 'classnames';
import React, { useCallback, useRef, useState } from 'react';
import { createUseStyles } from 'react-jss';

interface PlanColorFieldProps {
	value: string;
	disabled?: boolean;
	onChange: (color: string) => void;
}

const useStyles = createUseStyles({
	customSelect: { maxWidth: 'fit-content' },
	selectedValue: {
		padding: '7px 14px',
		border: '1px solid #F8F9FA',
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
		'&.is-invalid': {
			border: '1px solid #f35421',
		},
		'&.is-disabled': {
			pointerEvents: 'none',
		},
	},
});

const PlanColorField: React.FC<PlanColorFieldProps> = ({ value, disabled, onChange }) => {
	const classes = useStyles();
	const colorInputRef = useRef(null);
	const [color, setColor] = useState(value || '#000000');

	const handleColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setColor(event.target.value);
	};

	const handleFocusOut = useCallback(() => {
		onChange(color);
	}, [color, onChange]);

	React.useEffect(() => {
		document.addEventListener('mousedown', handleFocusOut);
		return () => {
			document.removeEventListener('mousedown', handleFocusOut);
		};
	}, [handleFocusOut]);

	return (
		<div className={classes.customSelect}>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
			<div
				className={classNames(
					'd-flex align-items-center justify-content-between w-100 gap-2 border-radius-14 bg-gray-100',
					classes.selectedValue,
					{
						'cursor-default bg-gray-200 is-disabled': disabled,
					},
				)}
				onClick={() => {
					if (disabled) return;
					// @ts-ignore
					colorInputRef.current.click();
				}}>
				<span
					className='rounded'
					style={{ backgroundColor: color, width: 20, height: 20 }}
				/>
				<input
					type='color'
					className='opacity-0'
					style={{ width: 0, height: 0 }}
					ref={colorInputRef}
					defaultValue={value}
					onChange={handleColorChange}
				/>
				<Icon icon='KeyboardArrowDown' size='lg' className='flex-shrink-0' />
			</div>
		</div>
	);
};

export default PlanColorField;
