import React, { useState, useRef } from 'react';
import { ProductImage } from '../types.ts';
import { UploadIcon } from './icons';

interface Step0InputProps {
  onStart: (images: ProductImage[], description: string) => void;
}

const Step0_Input: React.FC<Step0InputProps> = ({ onStart }) => {
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<ProductImage[]>([]);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setError('');
      const newImages: ProductImage[] = [];
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newImages.push({
            name: file.name,
            base64: (reader.result as string).split(',')[1],
            type: file.type,
          });
          if (newImages.length === files.length) {
            setImages(prev => [...prev, ...newImages]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0 || !description.trim()) {
      setError('Please provide at least one image and a description.');
      return;
    }
    onStart(images, description);
  };

  return (
    <div className="animate-fade-in">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Start Your Video Project</h2>
            <p className="text-gray-400 mt-2">Upload your product images and provide a description to begin.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Product Images</label>
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-purple-500 transition-colors"
                >
                    <div className="space-y-1 text-center">
                        <UploadIcon />
                        <div className="flex text-sm text-gray-500">
                            <p className="pl-1">Upload files or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                </div>
                <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                
                {images.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-4">
                        {images.map((img, i) => (
                            <div key={i} className="relative">
                                <img src={`data:${img.type};base64,${img.base64}`} alt={img.name} className="h-24 w-24 object-cover rounded-md ring-2 ring-gray-700" />
                                <button type="button" onClick={() => setImages(imgs => imgs.filter((_, idx) => idx !== i))}
                                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">&times;</button>
                            </div>
                        ))}
                    </div>
                 )}
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300">Product Description</label>
                <textarea
                    id="description"
                    rows={6}
                    className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm text-white p-3"
                    placeholder="e.g., Product Name, Type, Brand, Color, key features..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </div>
            
            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="text-center pt-4">
                <button type="submit" className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                    Start Analysis
                </button>
            </div>
        </form>
    </div>
  );
};

export default Step0_Input;