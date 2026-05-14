import { useState } from 'react';

interface RangeSliderProps {
	id: string;
	label: string;
	min?: number;
	max?: number;
	defaultValue?: number;
	formatTooltip?: (value: number) => string;
}

const RangeSlider = ({
	id,
	label,
	min = 0,
	max = 100,
	defaultValue = 50,
	formatTooltip = (value) => `${value}`,
}: RangeSliderProps) => {
	const [value, setValue] = useState<number>(defaultValue); // Type the state as a number
	const percentage = ((value - min) / (max - min)) * 100;

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setValue(parseInt(e.target.value, 10));
	};

	return (
		<div className='mb-4'>
			<label
				htmlFor={id}
				className='form-label d-flex justify-content-between align-items-center'>
				<span className='text-black'>{label}</span>
				<span
					className='badge bg-light text-dark fs-14px border-radius-16'
					style={{
						padding: '6px 12px',
					}}>
					{formatTooltip(value)}
				</span>
			</label>
			<div className='position-relative'>
				<input
					type='range'
					className='form-range'
					id={id}
					min={min}
					max={max}
					value={value}
					onChange={handleChange}
					style={
						{
							'--track-color': '#0d6efd',
							'--thumb-color': '#000',
						} as React.CSSProperties
					}
				/>
				<style>{`
                    input[type="range"] {
                        -webkit-appearance: none;
                        width: 100%;
                        height: 8px;
                        border-radius: 4px;
                        background: linear-gradient(
                            to right,
                            var(--track-color) ${percentage}%,
                            #dee2e6 ${percentage}%
                        );
                        outline: none;
                        padding: 0;
                        margin: 0;
                    }

                    input[type="range"]::-webkit-slider-thumb {
                        -webkit-appearance: none;
                        appearance: none;
                        width: 20px;
                        height: 20px;
                        border-radius: 50%;
                        background: var(--thumb-color);
                        cursor: pointer;
                        border: none;
                        margin-top: -6px; /* Centers the thumb vertically */
                        box-shadow: 0 0 2px rgba(0,0,0,0.2);
                    }

                    input[type="range"]::-moz-range-thumb {
                        width: 20px;
                        height: 20px;
                        border-radius: 50%;
                        background: var(--thumb-color);
                        cursor: pointer;
                        border: none;
                        margin-top: -6px;
                        box-shadow: 0 0 2px rgba(0,0,0,0.2);
                    }

                    input[type="range"]::-ms-thumb {
                        width: 20px;
                        height: 20px;
                        border-radius: 50%;
                        background: var(--thumb-color);
                        cursor: pointer;
                        border: none;
                        margin-top: -6px;
                        box-shadow: 0 0 2px rgba(0,0,0,0.2);
                    }

                    input[type="range"]::-webkit-slider-runnable-track {
                        -webkit-appearance: none;
                        height: 8px;
                    }

                    input[type="range"]::-moz-range-track {
                        height: 8px;
                    }

                    input[type="range"]::-ms-track {
                        height: 8px;
                    }
                `}</style>
			</div>
		</div>
	);
};

export default RangeSlider;
