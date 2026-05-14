import React, { FC } from 'react';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardSubTitle,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';

interface EmbedBrandProps {
	onStepCompleted?: (step: string) => void;
}

const EmbedBrand: FC<EmbedBrandProps> = ({ onStepCompleted }) => {
	return (
		<Card stretch shadow='none'>
			<CardHeader className='p-0'>
				<CardTitle className='border-bottom fw-semibold mb-3 pb-3 pt-2 w-100'>
					Embed brand communities
				</CardTitle>
			</CardHeader>
			<CardBody isScrollable className='d-flex justify-content-center'>
				<div
					className='text-center d-flex flex-column justify-content-center'
					style={{ maxWidth: '260px' }}>
					<CardTitle tag='h1' className='h2'>
						Coming Soon!
					</CardTitle>
					<CardSubTitle tag='p'>
						Welcome to Brand Control Center! We will keep you posted as we near our
						launch day, see you then.
					</CardSubTitle>
				</div>
			</CardBody>
			<CardFooter className='p-0 border-top'>
				<CardFooterRight>
					<Button
						type='submit'
						color='primary'
						isLight
						className='px-4'
						onClick={() => {
							if (onStepCompleted) onStepCompleted('TAB_5');
						}}>
						Skip for now
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default EmbedBrand;
