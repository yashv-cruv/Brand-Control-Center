interface QuestOption {
	id: string;
	label: string;
}

interface RadioOptionGroupProps {
	options: QuestOption[];
	name: string;
	value: string;
	onChange: (value: string) => void;
}

const RadioOptionGroup = ({ options, name, value, onChange }: RadioOptionGroupProps) => {
	return (
		<div className='d-flex flex-column gap-3'>
			{options.map((option) => (
				<div
					key={option.id}
					className='form-check d-flex align-items-center m-0 border-radius-12'
					style={{
						border: `2px solid ${value === option.id ? '#0d6efd' : '#dee2e6'}`,
						padding: '12px 8px 12px 32px',
						transition: 'border-color 0.2s ease',
					}}>
					<label
						className='d-flex align-items-center w-100 m-0 fs-16px cursor-pointer'
						htmlFor={option.id}>
						<input
							type='radio'
							className='form-check-input w-20px h-20px margin-right-12 mt-0 shadow-none'
							name={name}
							id={option.id}
							checked={value === option.id}
							onChange={() => onChange(option.id)}
							style={{
								outline: 'none',
							}}
						/>
						{option.label}
					</label>
				</div>
			))}
		</div>
	);
};

export default RadioOptionGroup;
