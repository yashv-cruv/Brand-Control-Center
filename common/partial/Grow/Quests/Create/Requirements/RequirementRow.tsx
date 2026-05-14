import { questRequirementOptions } from '@common/data/questRequirementOptions';
import { Requirement } from '@common/partial/Quest/type';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import { capitalize } from 'lodash';
import { createUseStyles } from 'react-jss';

interface RequirementRowProps {
	requirement: Requirement;
	onUpdate: (id: string, field: keyof Requirement, value: string | number) => void;
	onDelete: (id: string) => void;
	error: any;
	isOnly: boolean;
	requirementsLength: number;
}
const useStyles = createUseStyles({
	dragHandle: {
		cursor: 'grab',
		'&:active': { cursor: 'grabbing' },
	},
	errorMessage: {
		position: 'absolute',
		bottom: -20,
		left: 0,
		fontSize: '12px',
		color: '#dc3545',
		whiteSpace: 'nowrap',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		maxWidth: '100%',
	},
});
const optionsMappings = new Map(Object.entries(questRequirementOptions));

const RequirementRow = ({
	requirement,
	onUpdate,
	onDelete,
	error,
	isOnly,
	requirementsLength,
}: RequirementRowProps) => {
	const classes = useStyles();

	return (
		<div className='position-relative pb-2 w-100'>
			<div className='d-flex align-items-center gap-3 p-4 bg-white border rounded transition w-100'>
				<Icon icon='DragHandle' size='lg' className={`text-muted ${classes.dragHandle}`} />

				<div className='d-flex align-items-center gap-3 flex-grow-1'>
					{/* Action dropdown */}
					<div className='position-relative w-25'>
						<CustomSelect
							showSelected
							placeholder=''
							value={requirement.action}
							onChange={(value) => {
								onUpdate(requirement.id, 'action', value);
							}}
							inputStyle={{ minWidth: '128px' }}
							// @ts-ignore
							options={Array.from(optionsMappings.keys()).map((key) => ({
								label: `${capitalize(key)}(s)`,
								value: key,
							}))}
						/>
						{error?.action && (
							<div className={classes.errorMessage}>{error.action}</div>
						)}
					</div>

					{/* Times input */}
					<div className='position-relative' style={{ width: '100px' }}>
						<Input
							type='number'
							className={`hideArrows form-control ${
								error?.times ? 'is-invalid' : ''
							}`}
							value={requirement.times}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								onUpdate(requirement.id, 'times', parseInt(e.target.value, 10) || 0)
							}
							min={1}
							placeholder='Times'
						/>
						{error?.times && <div className={classes.errorMessage}>{error.times}</div>}
					</div>

					{/* Title input */}
					<div className='position-relative flex-grow-1'>
						<Input
							type='text'
							className={`form-control ${error?.title ? 'is-invalid' : ''}`}
							value={requirement.title}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								onUpdate(requirement.id, 'title', e.target.value)
							}
							placeholder='Enter title'
						/>
						{error?.title && <div className={classes.errorMessage}>{error.title}</div>}
					</div>

					{/* Entity dropdown */}
					<div className='position-relative w-25'>
						<CustomSelect
							showSelected
							placeholder=''
							value={requirement.entity}
							onChange={(value) => {
								onUpdate(requirement.id, 'entity', value);
							}}
							inputStyle={{ minWidth: '128px' }}
							// @ts-ignore
							options={optionsMappings
								.get(requirement.action)
								.map((val) => ({ label: `${capitalize(val)}(s)`, value: val }))}
						/>
						{error?.entity && (
							<div className={classes.errorMessage}>{error.entity}</div>
						)}
					</div>

					{/* Delete button */}
					{requirementsLength > 1 && (
						<Button
							type='button'
							className='btn btn-link p-2 rounded-circle text-gray-600'
							onClick={() => onDelete(requirement.id)}
							isDisable={isOnly}>
							<Icon icon='Delete' size='2x' />
						</Button>
					)}
				</div>
			</div>
		</div>
	);
};
export default RequirementRow;
