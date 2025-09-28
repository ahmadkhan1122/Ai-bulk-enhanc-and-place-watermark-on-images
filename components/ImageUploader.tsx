
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons';

interface ImageUploaderProps {
    onFilesSelect: (files: FileList) => void;
    disabled: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onFilesSelect, disabled }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            onFilesSelect(e.target.files);
        }
    };

    const handleDragEvent = (e: React.DragEvent<HTMLLabelElement>, isEntering: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        if(!disabled) setIsDragging(isEntering);
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (disabled) return;

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            onFilesSelect(files);
        }
    }, [disabled, onFilesSelect]);

    const baseClasses = "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300";
    const disabledClasses = "bg-slate-700 border-slate-600 cursor-not-allowed opacity-50";
    const enabledClasses = isDragging 
        ? "bg-cyan-900/50 border-cyan-400" 
        : "bg-slate-800 hover:bg-slate-700 border-slate-600 hover:border-slate-500";
    
    return (
        <label
            htmlFor="dropzone-file"
            className={`${baseClasses} ${disabled ? disabledClasses : enabledClasses}`}
            onDragEnter={(e) => handleDragEvent(e, true)}
            onDragLeave={(e) => handleDragEvent(e, false)}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onDrop={handleDrop}
        >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
                <p className="mb-2 text-sm text-slate-400">
                    <span className="font-semibold text-cyan-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500">PNG, JPG, WEBP, etc.</p>
            </div>
            <input
                id="dropzone-file"
                type="file"
                className="hidden"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                disabled={disabled}
            />
        </label>
    );
};
