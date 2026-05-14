import Button from '@components/bootstrap/Button';
import React, { useState } from 'react';

interface AccordionSection {
	id: number;
	content: React.ReactNode;
	header?: React.ReactNode;
}

const Accordion = ({ sections, status }: { sections: AccordionSection[]; status: any }) => {
	const [openSection, setOpenSection] = useState<number | null>(null);

	const toggleSection = (id: number) => {
		setOpenSection((prev) => (prev === id ? null : id));
	};

	return (
		<div className='w-100 mt-4'>
			{sections.map((section) => {
				const isOpen = openSection === section.id;
				return (
					<div key={section.id} className='border border-gray-300 rounded mb-4'>
						<Button
							onClick={() => toggleSection(section.id)}
							className='w-100 text-start px-0 border-0 bg-transparent'>
							{section.header}
						</Button>
						{isOpen && status !== 'processing' && (
							<div className='p-4 bg-white border-top'>{section.content}</div>
						)}
					</div>
				);
			})}
		</div>
	);
};

export default Accordion;
