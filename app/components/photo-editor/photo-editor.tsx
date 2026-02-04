import React from 'react';
import { PhotoEditorHeader } from '../header/header';
import { PhotoEditorMain } from '../main/main';
import { PhotoEditorProvider } from '../../context/context';

const PhotoEditorContent = () => (
	<div className="photo-editor" data-testid="photo-editor">
		<PhotoEditorHeader />
		<PhotoEditorMain />
	</div>
);

export const PhotoEditor = () => (
	<PhotoEditorProvider>
		<PhotoEditorContent />
	</PhotoEditorProvider>
);
