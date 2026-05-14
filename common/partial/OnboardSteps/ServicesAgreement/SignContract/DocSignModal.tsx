import React, { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';

interface SignContractPreview {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	offlinePDF: string;
}

const DocSignModal: FC<SignContractPreview> = ({ isOpen, setIsOpen, offlinePDF }) => {
	const [iframeLoaded, setIframeLoaded] = useState(false);

	useEffect(() => {
		window.addEventListener('message', function (event) {
			// Check if the message is from the iframe
			if (event.data === 'DOC Screen') {
				setIsOpen(false);
			}
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		setIframeLoaded(false);
	}, [isOpen]);

	const handleIframeLoad = () => {
		setIframeLoaded(true);
	};

	const handleClose = () => {
		setIsOpen(false);
	};

	return (
		<OffCanvas
			customWidth='800px'
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={handleClose}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					Contract
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody
				style={{
					height: 'calc(100vh - 120px)',
				}}>
				{!iframeLoaded && (
					<div className='text-center w-100 h-100 d-flex align-items-center justify-content-center'>
						<Spinner />
					</div>
				)}
				<iframe
					src={offlinePDF}
					title='PDF Content'
					style={{
						display: iframeLoaded ? 'block' : 'none',
					}}
					id='myIframe'
					className='w-100 h-100'
					onLoad={handleIframeLoad}
				/>
			</OffCanvasBody>
			<div className='d-flex p-3 gap-3'>
				<Button type='button' color='primary' isOutline onClick={handleClose}>
					Cancel
				</Button>
			</div>
		</OffCanvas>
	);
};

DocSignModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default DocSignModal;
