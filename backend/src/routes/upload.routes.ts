/**
 * File Upload Routes - Enhanced with debugging
 */

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken, requireClient, auditLog } from '../middleware/auth.middleware';
import logger from '../utils/logger';

const router = express.Router();

// Configure multer
const storage = multer.diskStorage({
  destination: (req: any, _file: any, cb: any) => {
    const uploadDir = path.join(
      process.cwd(), 
      'uploads', 
      'documents',
      req.tenantId?.toString() || 'unknown',
      req.user?.userId?.toString() || 'unknown'
    );
    
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req: any, file: any, cb: any) => {
    // Get context from form data
    const country = req.body.country || '';
    const status = req.body.status || '';
    
    console.log('📁 File naming context:', {
      country: country,
      status: status,
      originalName: file.originalname,
      bodyKeys: Object.keys(req.body)
    });
    
    // Create meaningful filename
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const originalName = path.parse(file.originalname).name;
    const extension = path.extname(file.originalname);
    
    // Create status-based label (only if we have a valid status)
    let statusLabel = '';
    if (status && status.toLowerCase() !== 'unknown' && status !== '') {
      switch (status.toLowerCase()) {
        case 'rejected':
        case 'refused':
          statusLabel = 'REFUSAL';
          break;
        case 'approved':
          statusLabel = 'APPROVAL';
          break;
        case 'pending':
          statusLabel = 'PENDING';
          break;
        case 'withdrawn':
          statusLabel = 'WITHDRAWN';
          break;
        case 'draft':
          statusLabel = 'DRAFT';
          break;
        default:
          statusLabel = status.toUpperCase();
      }
    }
    
    // Build filename parts
    const parts: string[] = [];
    
    // Add country prefix if provided
    if (country) {
      parts.push(country.toUpperCase());
    }
    
    // Add status if we have a valid one
    if (statusLabel) {
      parts.push(statusLabel);
    }
    
    // Always add the original filename, date, and UUID
    parts.push(originalName);
    parts.push(timestamp);
    parts.push(uuidv4().substring(0, 8));
    
    // Join all parts and add extension
    const meaningfulName = `${parts.join('_')}${extension}`;
    
    console.log(`📁 Generated filename: ${meaningfulName}`);
    cb(null, meaningfulName);
  }
});

const fileFilter = (_req: any, file: any, cb: any) => {
  const allowedTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, JPG, and PNG files are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 5
  }
});

/**
 * Debug endpoint - Check auth status
 * GET /api/v1/upload/debug
 */
router.get('/upload/debug',
  authenticateToken,
  (req: any, res: any) => {
    res.json({
      success: true,
      data: {
        authenticated: !!req.user,
        userId: req.user?.userId,
        tenantId: req.tenantId,
        userType: req.user?.userType,
        headers: {
          authorization: req.headers.authorization ? 'Present' : 'Missing',
          tenantId: req.headers['x-tenant-id'] || 'Missing'
        }
      }
    });
  }
);

/**
 * Upload multiple files
 * POST /api/v1/upload/multiple
 */
router.post('/upload/multiple',
  (req: any, _res: any, next: any) => {
    console.log('📥 Upload request received');
    console.log('Headers:', {
      contentType: req.headers['content-type'],
      authorization: req.headers.authorization ? 'Present' : 'Missing',
      tenantId: req.headers['x-tenant-id'] || 'Missing'
    });
    next();
  },
  authenticateToken,
  requireClient,
  (req: any, _res: any, next: any) => {
    console.log('🔐 Auth passed');
    console.log('User:', { userId: req.user?.userId, tenantId: req.tenantId });
    next();
  },
  upload.array('files', 5),
  auditLog('file.upload_multiple', 'Document'),
  async (req: any, res: any) => {
    try {
      console.log('📁 Multer processed');
      console.log('Files received:', req.files?.length || 0);
      
      const files = req.files as any[];
      
      if (!files || files.length === 0) {
        console.log('❌ No files in request');
        return res.status(400).json({
          success: false,
          error: {
            code: 'NO_FILES',
            message: 'No files provided'
          }
        });
      }

      // Validate file sizes
      const oversizedFiles = files.filter(file => file.size > 10 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        return res.status(413).json({
          success: false,
          error: {
            code: 'FILES_TOO_LARGE',
            message: `${oversizedFiles.length} file(s) exceed 10MB limit`
          }
        });
      }

          const uploadedFiles = files.map(file => {
            // Extract meaningful parts from the generated filename for display
            const meaningfulFilename = file.filename;
            const originalName = file.originalname;
            
            // Create full URL for the uploaded file
            const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
            const fullUrl = `${baseUrl}/uploads/documents/${req.tenantId}/${req.user.userId}/${file.filename}`;
            
            return {
              url: fullUrl,
              filename: meaningfulFilename,
              originalName: originalName,
              displayName: originalName, // For UI display
              size: file.size,
              mimeType: file.mimetype
            };
          });
      
      console.log('✅ Upload successful:', uploadedFiles.length, 'files');
      
      logger.info('Multiple files uploaded successfully', {
        tenantId: req.tenantId,
        userId: req.user?.userId,
        fileCount: files.length
      });

      res.status(200).json({
        success: true,
        data: uploadedFiles
      });
    } catch (error) {
      console.error('❌ Upload error:', error);
      
      logger.error('Multiple file upload failed', {
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'UPLOAD_FAILED',
          message: error instanceof Error ? error.message : 'Failed to upload files'
        }
      });
    }
  }
);

/**
 * Delete file
 * DELETE /api/v1/upload
 */
router.delete('/upload',
  authenticateToken,
  requireClient,
  auditLog('file.delete', 'Document'),
  async (req: any, res: any) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'NO_URL',
            message: 'No file URL provided'
          }
        });
      }

      // Extract and verify ownership
      const urlParts = url.split('/');
      const urlTenantId = urlParts[3];
      const urlUserId = urlParts[4];
      const filename = urlParts[5];
      
      if (urlTenantId !== req.tenantId?.toString() || urlUserId !== req.user?.userId?.toString()) {
        logger.warn('Attempted unauthorized file deletion', {
          tenantId: req.tenantId,
          userId: req.user?.userId,
          attemptedUrl: url
        });
        
        return res.status(403).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'You do not have permission to delete this file'
          }
        });
      }

      const filePath = path.join(process.cwd(), 'uploads', 'documents', urlTenantId, urlUserId, filename);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        
        logger.info('File deleted successfully', {
          tenantId: req.tenantId,
          userId: req.user?.userId,
          filename
        });

        res.status(200).json({
          success: true,
          message: 'File deleted successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          error: {
            code: 'FILE_NOT_FOUND',
            message: 'File not found'
          }
        });
      }
    } catch (error) {
      logger.error('File deletion failed', {
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'DELETE_FAILED',
          message: 'Failed to delete file'
        }
      });
    }
  }
);

export default router;