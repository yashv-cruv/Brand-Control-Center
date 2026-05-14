import { Dispatch, type ReactNode, SetStateAction, useState } from 'react';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import SocialHandlesSelector from '../SocialHandlesSelector';

interface Props {
	children: ReactNode;
	data: any[];
	handlesByBrand: Record<number, string[]>;
	setHandlesByBrand: Dispatch<SetStateAction<Record<number, string[]>>>;
}

const SocialHandlesSelectorDropdown = ({
	children,
	data,
	handlesByBrand,
	setHandlesByBrand,
}: Props) => {
	const [open, setOpen] = useState(false);

	return (
		<Dropdown setIsOpen={setOpen} isOpen={open}>
			<DropdownToggle hasIcon={false}>{children}</DropdownToggle>
			<DropdownMenu size='xxxl' className='p-0' isAlignmentEnd isCloseAfterLeave={false}>
				<SocialHandlesSelector
					data={data}
					handlesByBrand={handlesByBrand}
					setHandlesByBrand={setHandlesByBrand}
					headerText='Handles'
					onCloseFilter={() => setOpen(false)}
				/>
			</DropdownMenu>
		</Dropdown>
	);
};

export default SocialHandlesSelectorDropdown;
