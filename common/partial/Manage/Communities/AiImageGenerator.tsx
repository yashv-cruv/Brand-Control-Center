import React, { FC, useState, useEffect } from 'react';
import axios from 'axios';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalHeader,
	ModalTitle,
	ModalFooter,
} from '@components/bootstrap/Modal';
import Textarea from '@components/bootstrap/forms/Textarea';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import api from '@lib/axios-middleware';

interface IAiImageGeneratorProps {
	height: number;
	width: number;
	onImageGenerated: (file: File) => Promise<void>;
	btnId?: string;
	isDisabled?: boolean;
}

const AiImageGenerator: FC<IAiImageGeneratorProps> = ({
	height,
	width,
	onImageGenerated,
	btnId,
	isDisabled,
}) => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [prompt, setPrompt] = useState('');
	const [isGenerating, setIsGenerating] = useState(false);
	const [generatedFile, setGeneratedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string>('');
	const [isAccepting, setIsAccepting] = useState(false);

	const generateAiImage = async (
		promptText: string,
		height: number,
		width: number,
	): Promise<File> => {
		try {
			const params = {
				prompt: promptText,
				height: height,
				width: width,
				num_inference_steps: 20,
			};

			const response = await api.get('/ds/ds-backend/genai/generate-image', {
				params,
				responseType: 'blob',
				timeout: 60000,
			});

			const blob = response.data;
			const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
			const file = new File([blob], `ai-generated-${uniqueId}.png`, { type: 'image/png' });
			return file;
		} catch (err) {
			console.error('AI image generation error:', err);
			throw err;
		}
	};

	const handleGenerateClick = async () => {
		if (!prompt.trim()) return;
		setIsGenerating(true);

		try {
			const file = await generateAiImage(prompt, height, width);
			setGeneratedFile(file);
			const url = URL.createObjectURL(file);
			setPreviewUrl(url);
		} catch (err) {
			console.error('Error generating image:', err);
		} finally {
			setIsGenerating(false);
		}
	};

	const handleAccept = async () => {
		if (generatedFile) {
			setIsAccepting(true);
			try {
				await onImageGenerated(generatedFile);
				setIsModalOpen(false);
				setPrompt('');
				setGeneratedFile(null);
				setPreviewUrl('');
			} catch (error) {
				console.error('Error handling generated image:', error);
			} finally {
				setIsAccepting(false);
			}
		}
	};

	const handleCancel = () => {
		setIsModalOpen(false);
		setPrompt('');
		setGeneratedFile(null);
		setPreviewUrl('');
	};

	useEffect(() => {
		return () => {
			if (previewUrl) {
				URL.revokeObjectURL(previewUrl);
			}
		};
	}, [previewUrl]);

	return (
		<>
			{!isDisabled && (
				<div
					className='bg-primary d-flex align-items-center justify-content-center cursor-pointer h-32px w-32px'
					style={{
						borderRadius: '9999px',
						opacity: isDisabled ? 0.5 : 1,
					}}
					role='button'
					tabIndex={0}
					onClick={() => {
						if (isDisabled) return;
						setIsModalOpen(true);
					}}
					aria-label={btnId}>
					<Icon icon='AutoFixHigh' size='lg' color='light' />
				</div>
			)}

			<Modal isOpen={isModalOpen} setIsOpen={setIsModalOpen}>
				<ModalHeader>
					<ModalTitle id='generate-ai-image'>Generate AI Image</ModalTitle>
				</ModalHeader>
				<ModalBody>
					<p className='mb-2'>Enter a prompt to generate your image:</p>
					<Textarea
						className='mb-3'
						placeholder="e.g. 'A friendly robot holding a Genuin sign in a modern office'"
						value={prompt}
						onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
							setPrompt(e.target.value)
						}
					/>
					{previewUrl && (
						<div className='text-center margin-bottom-14'>
							<img src={previewUrl} alt='AI Generated Preview' className='w-100' />
						</div>
					)}
				</ModalBody>
				<ModalFooter>
					<Button
						color='primary'
						isLink
						onClick={handleCancel}
						isDisable={isGenerating || isAccepting}>
						Cancel
					</Button>
					<Button
						color='primary'
						onClick={handleGenerateClick}
						isDisable={isGenerating || isAccepting || !prompt.trim()}>
						{isGenerating && (
							<Spinner className='me-2' color='light' inButton isSmall />
						)}
						{generatedFile ? 'Generate Again' : 'Generate'}
					</Button>
					<Button
						color='primary'
						onClick={handleAccept}
						isDisable={isGenerating || isAccepting || !generatedFile}>
						{isAccepting && <Spinner className='me-2' color='light' inButton isSmall />}
						Accept
					</Button>
				</ModalFooter>
			</Modal>
		</>
	);
};

export default AiImageGenerator;
