import React, { FC } from 'react';
// no default image required for modules
import Checkbox from './Checkbox';

interface IModule {
	module_id: string;
	name?: string;
}
interface IFilterModules {
	selectedModules?: IModule[];
	setSelectedModules?: React.Dispatch<React.SetStateAction<IModule[]>>;
}

const ModulesFilter: FC<IFilterModules> = ({
	selectedModules = [],
	setSelectedModules = () => {},
}) => {
	const modules: IModule[] = [
		{ module_id: 'social_import', name: 'Social Import' },
		{ module_id: 'uploads', name: 'Direct Import' },
		{ module_id: 'clipit', name: 'Clip It' },
	];

	const isSelected = (id: string) => !!selectedModules.find((m) => m.module_id === id);

	const toggle = (module: IModule) => {
		if (isSelected(module.module_id)) {
			setSelectedModules(selectedModules.filter((m) => m.module_id !== module.module_id));
		} else {
			setSelectedModules([...selectedModules, module]);
		}
	};

	return (
		<div style={{ maxWidth: 560 }} className='p-3'>
			<div className='d-flex flex-column gap-2'>
				{modules.map((mod) => (
					<label
						key={mod.module_id}
						htmlFor={`module-${mod.module_id}`}
						className='d-flex align-items-center gap-2 cursor-pointer'
						style={{ userSelect: 'none' }}>
						<Checkbox
							id={`module-${mod.module_id}`}
							checked={isSelected(mod.module_id)}
							onChange={() => toggle(mod)}
						/>
						<span className='fw-normal text-gray-900'>{mod.name}</span>
					</label>
				))}
			</div>
		</div>
	);
};

export default ModulesFilter;
