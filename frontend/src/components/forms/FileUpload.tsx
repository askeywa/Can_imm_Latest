/**
 * File Upload Component
 * Handles file uploads with drag and drop support
 */

import React, { useRef, useState } from 'react';
import { CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { fileUploadService } from '../../services/file-upload.service';

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number; // in MB
  name?: string;
  value?: string[]; // Array of file URLs instead of File objects
  onChange?: (urls: string[]) => void;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = '.pdf,.jpg,.jpeg,.png',
  multiple = false,
  maxFiles = 5,
  maxSize = 10,
  name,
  value = [],
  onChange,
  className = ''
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return `File size must be less than ${maxSize}MB`;
    }

    // Check file type
    const acceptedTypes = accept.split(',').map(type => type.trim());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!acceptedTypes.includes(fileExtension)) {
      return `File type not supported. Accepted types: ${accept}`;
    }

    return null;
  };

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newErrors: string[] = [];
    const validFiles: File[] = [];

    // Check if adding these files would exceed maxFiles
    if (value.length + fileArray.length > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} files allowed`);
      setErrors(newErrors);
      return;
    }

    // Validate files first
    fileArray.forEach(file => {
      const error = validateFile(file);
      if (error) {
        newErrors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    if (validFiles.length === 0) {
      return;
    }

    // Upload files
    setIsUploading(true);
    setErrors([]);

    try {
      const uploadedFiles = await fileUploadService.uploadMultipleFiles(validFiles);
      const uploadedUrls = uploadedFiles.map(file => file.url);
      const newUrls = multiple ? [...value, ...uploadedUrls] : uploadedUrls;
      onChange?.(newUrls);
    } catch (error) {
      console.error('File upload error:', error);
      setErrors([error instanceof Error ? error.message : 'Failed to upload files']);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = async (index: number) => {
    const fileUrl = value[index];
    const newUrls = value.filter((_, i) => i !== index);
    
    // Delete file from server
    if (fileUrl) {
      try {
        await fileUploadService.deleteFile(fileUrl);
      } catch (error) {
        console.error('Error deleting file:', error);
        // Continue with removal even if deletion fails
      }
    }
    
    onChange?.(newUrls);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isUploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        } ${
          isDragOver
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={isUploading ? undefined : openFileDialog}
      >
        <CloudArrowUpIcon className={`mx-auto h-12 w-12 mb-4 ${
          isUploading ? 'text-blue-400 animate-pulse' : 'text-gray-400'
        }`} />
        <p className="text-sm text-gray-600 mb-2">
          {isUploading 
            ? 'Uploading files...' 
            : isDragOver 
              ? 'Drop files here' 
              : 'Click to upload or drag and drop'
          }
        </p>
        <p className="text-xs text-gray-500">
          {accept} (max {maxSize}MB each, up to {maxFiles} files)
        </p>
        <input
          ref={fileInputRef}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          disabled={isUploading}
          className="hidden"
        />
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <ul className="text-sm text-red-600 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* File List */}
      {value.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Uploaded Files:</h4>
          <div className="space-y-2">
            {value.map((fileUrl, index) => {
              const filename = fileUrl.split('/').pop() || 'Unknown file';
              const extension = filename.split('.').pop()?.toUpperCase() || 'FILE';
              return (
                <div
                  key={index}
                  className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-xs font-medium text-blue-600">
                          {extension}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {filename}
                      </p>
                      <p className="text-xs text-gray-500">
                        <a 
                          href={fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          View file
                        </a>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="flex-shrink-0 ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
