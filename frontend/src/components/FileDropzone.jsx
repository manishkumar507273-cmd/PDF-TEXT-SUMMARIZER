import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

const FileDropzone = ({ onFileSelected, selectedFile, onClear }) => {
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    
    if (rejectedFiles && rejectedFiles.length > 0) {
      const fileError = rejectedFiles[0].errors[0];
      if (fileError.code === 'file-invalid-type') {
        setError('Invalid file type. Only PDF files are supported.');
      } else if (fileError.code === 'file-too-large') {
        setError('File is too large. Maximum size allowed is 10MB.');
      } else {
        setError(fileError.message);
      }
      return;
    }

    if (acceptedFiles && acceptedFiles.length > 0) {
      onFileSelected(acceptedFiles[0]);
    }
  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  });

  return (
    <Box sx={{ width: '100%' }}>
      {!selectedFile ? (
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'rgba(124, 90, 237, 0.3)',
            borderRadius: 4,
            p: 5,
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: isDragActive 
              ? 'rgba(124, 90, 237, 0.04)' 
              : 'rgba(255, 255, 255, 0.01)',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'rgba(124, 90, 237, 0.02)',
              '& .upload-icon': {
                transform: 'translateY(-4px)',
                color: 'primary.main',
              }
            },
            transition: 'all 0.25s ease-in-out',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <input {...getInputProps()} />
          <CloudUploadIcon 
            className="upload-icon"
            sx={{ 
              fontSize: 56, 
              color: 'text.secondary',
              transition: 'all 0.25s ease-in-out'
            }} 
          />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              Drag & Drop your PDF here
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to browse from files (Max 10MB)
            </Typography>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2.5,
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'primary.main',
            backgroundColor: 'rgba(124, 90, 237, 0.05)',
            position: 'relative',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
            <PictureAsPdfIcon sx={{ fontSize: 36, color: 'primary.main' }} />
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                {selectedFile.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={onClear} 
            size="small" 
            sx={{ 
              backgroundColor: 'background.paper',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              '&:hover': { backgroundColor: 'error.light', color: 'white' }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {error && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1.5, pl: 1, fontWeight: 500 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default FileDropzone;
