
import React from 'react';
import type { ImageFile, EnhancementOption } from '../types';
import { ImageCard } from './ImageCard';

interface ImageGridProps {
    images: ImageFile[];
    onEnhance: (id: string) => void;
    onRemove: (id: string) => void;
    onSelect: (image: ImageFile) => void;
    onEnhancementChange: (id: string, enhancement: EnhancementOption) => void;
    isProcessingAny: boolean;
}

export const ImageGrid: React.FC<ImageGridProps> = ({ 
    images, 
    onEnhance, 
    onRemove, 
    onSelect,
    onEnhancementChange,
    isProcessingAny 
}) => {
    if (images.length === 0) {
        return null;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map(image => (
                <ImageCard
                    key={image.id}
                    image={image}
                    onEnhance={onEnhance}
                    onRemove={onRemove}
                    onSelect={onSelect}
                    onEnhancementChange={onEnhancementChange}
                    isProcessingAny={isProcessingAny}
                />
            ))}
        </div>
    );
};
