import React from 'react';
import { IconUpload, IconImport, IconExport } from './icons';
import { usePhotoEditor } from './context';
import { Button } from './button';

export const PhotoEditorHeader: React.FC = () => {
	const { actions, image } = usePhotoEditor();
	const { handlePhotoUpload, handleExport, handleImport } = actions;

	return (
		<div className="photo-editor__header">
			<h1 className="photo-editor__title">Photo Editor</h1>
			<div className="photo-editor__header-actions">
				<Button
					as="label"
					htmlFor="jsonSelector"
					className="photo-editor__action-button"
					icon={<IconUpload />}
				>
					Import JSON
					<input
						type="file"
						id="jsonSelector"
						className="photo-editor__upload-input"
						accept=".json"
						onChange={handleImport}
					/>
				</Button>
				<Button
					as="label"
					htmlFor="fileSelector"
					className="photo-editor__upload-label"
					icon={<IconImport />}
				>
					Upload Image
					<input
						type="file"
						id="fileSelector"
						className="photo-editor__upload-input"
						accept="image/jpeg,image/png,image/gif"
						onChange={handlePhotoUpload}
					/>
				</Button>
				<Button
					className="photo-editor__action-button"
					onClick={handleExport}
					disabled={!image}
					icon={<IconExport />}
				>
					Export JSON
				</Button>
			</div>
		</div>
	);
};
