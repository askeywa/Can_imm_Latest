/**
 * Client Routes
 * Handles client operations with proper tenant isolation
 * 
 * @module routes/client
 */

import { Router, Request, Response } from 'express';
import { authenticateToken, requireClient, auditLog, requirePermission, viewAsMiddleware } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/zod.middleware';
import { cacheConfigs } from '../middleware/cache.middleware';
import { z } from 'zod';
import { schemas } from '../utils/zod.schemas';
import { ValidationUtils } from '../utils/validation.utils';
import { validateVisaHistoryData, validateVisaHistoryDraft } from '../schemas/visa-history.schemas';
import { SanitizationUtils } from '../utils/sanitization.utils';
import logger from '../utils/logger';
import { User } from '../models/user.model';

const router = Router();

/**
 * Client Controllers
 * These will be implemented in separate controller files
 */
class ClientController {
  /**
   * Get my profile
   * GET /api/v1/client/my-profile
   */
  static async getMyProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user profile
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        {
          firstName: 1,
          lastName: 1,
          email: 1,
          'profile.phone': 1,
          'profile.dateOfBirth': 1,
          'profile.nationality': 1,
          'profile.address': 1,
          'profile.emergencyContact': 1
        }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          profile: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.profile.phone,
            dateOfBirth: user.profile.dateOfBirth,
            nationality: user.profile.nationality,
            address: user.profile.address,
            emergencyContact: user.profile.emergencyContact
          }
        }
      });
    } catch (error) {
      logger.error('Get client profile failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'PROFILE_RETRIEVAL_FAILED',
          message: 'Failed to retrieve profile'
        }
      });
    }
  }

  /**
   * Update my profile
   * PUT /api/v1/client/my-profile
   */
  static async updateMyProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      const updateData = req.body;
      
      // Validate required fields
      if (!updateData.firstName || !updateData.lastName) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'First name and last name are required'
          }
        });
        return;
      }

      // Prepare update object
      const updateObject: any = {
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        updatedAt: new Date()
      };

      // Add profile fields if they exist
      if (updateData.profile) {
        if (updateData.profile.phone) updateObject['profile.phone'] = updateData.profile.phone;
        if (updateData.profile.dateOfBirth) updateObject['profile.dateOfBirth'] = new Date(updateData.profile.dateOfBirth);
        if (updateData.profile.nationality) updateObject['profile.nationality'] = updateData.profile.nationality;
        if (updateData.profile.address) updateObject['profile.address'] = updateData.profile.address;
        if (updateData.profile.emergencyContact) updateObject['profile.emergencyContact'] = updateData.profile.emergencyContact;
      }

      // Add personal info data if it exists
      if (updateData.personalInfo) {
        updateObject['profile.personalInfo'] = updateData.personalInfo;
      }

      // Update user profile
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { $set: updateObject },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Client profile updated successfully', {
        userId,
        tenantId,
        updatedFields: Object.keys(updateData)
      });

      res.status(200).json({
        success: true,
        data: {
          profile: {
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            phone: updatedUser.profile.phone,
            dateOfBirth: updatedUser.profile.dateOfBirth,
            nationality: updatedUser.profile.nationality,
            address: updatedUser.profile.address,
            emergencyContact: updatedUser.profile.emergencyContact
          },
          message: 'Personal information updated successfully!'
        }
      });
    } catch (error) {
      logger.error('Update client profile failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'PROFILE_UPDATE_FAILED',
          message: 'Failed to update profile'
        }
      });
    }
  }

  /**
   * Get my applications
   * GET /api/v1/client/my-applications
   */
  static async getMyApplications(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.tenantId and req.user?.userId
      // TODO: Implement client applications retrieval logic
      
      // Mock data for testing
      const mockApplications = [
        {
          id: '1',
          type: 'visitor_visa',
          status: 'in_review',
          priority: 'medium',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          type: 'work_permit',
          status: 'approved',
          priority: 'high',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      res.status(200).json({
        success: true,
        data: {
          applications: mockApplications
        },
        message: 'Applications retrieved successfully'
      });
    } catch (error) {
      logger.error('Get client applications failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'APPLICATIONS_RETRIEVAL_FAILED',
          message: 'Failed to retrieve applications'
        }
      });
    }
  }

  /**
   * Create application
   * POST /api/v1/client/applications
   */
  static async createApplication(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.tenantId and req.user?.userId
      // TODO: Implement client application creation logic
      res.status(201).json({
        success: true,
        data: {
          application: {},
          message: 'Application created successfully'
        }
      });
    } catch (error) {
      logger.error('Create client application failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'APPLICATION_CREATION_FAILED',
          message: 'Failed to create application'
        }
      });
    }
  }

  /**
   * Update application
   * PUT /api/v1/client/applications/:id
   */
  static async updateApplication(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.params.id, req.tenantId, and req.user?.userId
      // TODO: Implement client application update logic
      res.status(200).json({
        success: true,
        data: {
          application: {},
          message: 'Application updated successfully'
        }
      });
    } catch (error) {
      const applicationId = req.params.id ? ValidationUtils.validateObjectId(req.params.id, 'Application ID') : undefined;
      logger.error('Update client application failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        applicationId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'APPLICATION_UPDATE_FAILED',
          message: 'Failed to update application'
        }
      });
    }
  }

  /**
   * Upload document
   * POST /api/v1/client/documents
   */
  static async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.tenantId and req.user?.userId
      // TODO: Implement client document upload logic
      res.status(201).json({
        success: true,
        data: {
          document: {},
          message: 'Document uploaded successfully'
        }
      });
    } catch (error) {
      logger.error('Upload client document failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'DOCUMENT_UPLOAD_FAILED',
          message: 'Failed to upload document'
        }
      });
    }
  }

  /**
   * Get application status
   * GET /api/v1/client/applications/:id/status
   */
  static async getApplicationStatus(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.params.id, req.tenantId, and req.user?.userId
      // TODO: Implement application status retrieval logic
      res.status(200).json({
        success: true,
        data: {
          status: {},
          message: 'Application status retrieved successfully'
        }
      });
    } catch (error) {
      const applicationId = req.params.id ? ValidationUtils.validateObjectId(req.params.id, 'Application ID') : undefined;
      logger.error('Get application status failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        applicationId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'STATUS_RETRIEVAL_FAILED',
          message: 'Failed to retrieve application status'
        }
      });
    }
  }

  /**
   * Change password
   * PUT /api/v1/client/change-password
   */
  static async changePassword(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Will use req.tenantId and req.user?.userId
      // TODO: Implement client password change logic
      res.status(200).json({
        success: true,
        data: {
          message: 'Password changed successfully'
        }
      });
    } catch (error) {
      logger.error('Change client password failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'PASSWORD_CHANGE_FAILED',
          message: 'Failed to change password'
        }
      });
    }
  }

  /**
   * Get education data
   * GET /api/v1/client/education-data
   */
  static async getEducationData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get education data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.educationData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Build education data with applications structure
      const rawEducationData = (user as any).profile?.educationData || {};
      const ensureRecordShape = (record: any, idx: number) => ({
        id: String(record?.id || `edu_rec_${Date.now()}_${idx}`),
        fromYear: record?.fromYear || '',
        fromMonth: record?.fromMonth || '',
        toYear: record?.toYear || '',
        toMonth: record?.toMonth || '',
        levelOfEducation: record?.levelOfEducation || '',
        fieldOfStudy: record?.fieldOfStudy || '',
        city: record?.city || '',
        schoolName: record?.schoolName || '',
        country: record?.country || '',
        province: record?.province || ''
      });

      let applications = Array.isArray(rawEducationData.applications) ? rawEducationData.applications : [];

      if ((!applications || applications.length === 0) && Array.isArray(rawEducationData.educationRecords) && rawEducationData.educationRecords.length > 0) {
        const convertedRecords = rawEducationData.educationRecords.map((record: any, idx: number) => ensureRecordShape(record, idx));
        applications = [{
          id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: 'Application 1',
          records: convertedRecords
        }];
      }

      const sanitizedApplications = (applications || []).map((app: any, index: number) => ({
        id: String(app?.id || `app_${Date.now()}_${index}`),
        title: app?.title || `Application ${index + 1}`,
        records: Array.isArray(app?.records)
          ? app.records.map((record: any, idx: number) => ensureRecordShape(record, idx))
          : [ensureRecordShape({}, 0)]
      }));

      const responseData = {
        hasPostSecondaryEducation: rawEducationData.hasPostSecondaryEducation || sanitizedApplications.length > 0,
        applications: sanitizedApplications
      };

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      logger.error('Get education data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'EDUCATION_DATA_RETRIEVAL_FAILED',
          message: 'Failed to retrieve education data'
        }
      });
    }
  }

  /**
   * Update education data
   * PUT /api/v1/client/education-data
   */
  static async updateEducationData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let educationData = req.body;

      if (educationData && Array.isArray(educationData.applications)) {
        educationData.applications = educationData.applications.map((app: any, index: number) => {
          let appId = app?.id;
          if (!appId || appId.startsWith('temp_')) {
            appId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          }

          const cleanedRecords = Array.isArray(app?.records)
            ? app.records.map((record: any) => ({
                id: String(record?.id || Date.now().toString() + Math.random().toString(36).substr(2, 5)),
                fromYear: record?.fromYear || '',
                fromMonth: record?.fromMonth || '',
                toYear: record?.toYear || '',
                toMonth: record?.toMonth || '',
                levelOfEducation: record?.levelOfEducation || '',
                fieldOfStudy: record?.fieldOfStudy || '',
                city: record?.city || '',
                schoolName: record?.schoolName || '',
                country: record?.country || '',
                province: record?.province || ''
              }))
            : [];

          return {
            id: String(appId),
            title: app?.title || `Application ${index + 1}`,
            records: cleanedRecords
          };
        });

        educationData.educationRecords = educationData.applications.flatMap((app: any) => app.records);
        educationData.hasPostSecondaryEducation = educationData.applications.length > 0;
      }

      // Update user with education data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.educationData': educationData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Education data updated successfully', {
        userId,
        tenantId,
        applicationsCount: educationData.applications?.length || 0,
        recordsCount: educationData.educationRecords?.length || 0
      });

      res.status(200).json({
        success: true,
        data: educationData,
        message: 'Education information saved successfully!'
      });
    } catch (error) {
      logger.error('Update education data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'EDUCATION_DATA_UPDATE_FAILED',
          message: 'Failed to update education data'
        }
      });
    }
  }

  /**
   * Get work data
   * GET /api/v1/client/work-data
   */
  static async getWorkData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get work data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.workData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      const rawWorkData = (user as any).profile?.workData || {};

      const ensureRecordShape = (record: any, idx: number) => ({
        id: String(record?.id || `rec_${Date.now()}_${idx}`),
        fromYear: record?.fromYear || '',
        fromMonth: record?.fromMonth || '',
        toYear: record?.toYear || '',
        toMonth: record?.toMonth || '',
        occupation: record?.occupation || '',
        city: record?.city || '',
        companyName: record?.companyName || '',
        country: record?.country || '',
        province: record?.province || ''
      });

      let applications = Array.isArray(rawWorkData.applications) ? rawWorkData.applications : [];

      // Migration: convert legacy workRecords array into single application
      if ((!applications || applications.length === 0) && Array.isArray(rawWorkData.workRecords) && rawWorkData.workRecords.length > 0) {
        const convertedRecords = rawWorkData.workRecords.map((record: any, idx: number) => ensureRecordShape(record, idx));
        applications = [{
          id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: 'Application 1',
          records: convertedRecords
        }];
      }

      const sanitizedApplications = (applications || []).map((app: any, index: number) => ({
        id: String(app?.id || `app_${Date.now()}_${index}`),
        title: app?.title || `Application ${index + 1}`,
        records: Array.isArray(app?.records)
          ? app.records.map((record: any, idx: number) => ensureRecordShape(record, idx))
          : [ensureRecordShape({}, 0)]
      }));

      const responseData = {
        hasWorkExperience: rawWorkData.hasWorkExperience || sanitizedApplications.length > 0,
        applications: sanitizedApplications
      };

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      logger.error('Get work data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'WORK_DATA_RETRIEVAL_FAILED',
          message: 'Failed to retrieve work data'
        }
      });
    }
  }

  /**
   * Update work data
   * PUT /api/v1/client/work-data
   */
  static async updateWorkData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let workData = req.body;

      if (workData && Array.isArray(workData.applications)) {
        workData.applications = workData.applications.map((app: any, index: number) => {
          let appId = app?.id;
          if (!appId || appId.startsWith('temp_')) {
            appId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          }

          const cleanedRecords = Array.isArray(app?.records)
            ? app.records.map((record: any) => ({
                id: String(record?.id || Date.now().toString() + Math.random().toString(36).substr(2, 5)),
                fromYear: record?.fromYear || '',
                fromMonth: record?.fromMonth || '',
                toYear: record?.toYear || '',
                toMonth: record?.toMonth || '',
                occupation: record?.occupation || '',
                city: record?.city || '',
                companyName: record?.companyName || '',
                country: record?.country || '',
                province: record?.province || ''
              }))
            : [];

          return {
            id: String(appId),
            title: app?.title || `Application ${index + 1}`,
            records: cleanedRecords
          };
        });

        // Maintain legacy workRecords array for backward compatibility
        workData.workRecords = workData.applications.flatMap((app: any) => app.records);
      }

      // Update user with work data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.workData': workData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Work data updated successfully', {
        userId,
        tenantId,
        applicationsCount: workData.applications?.length || 0,
        recordsCount: workData.workRecords?.length || 0
      });

      res.status(200).json({
        success: true,
        data: workData,
        message: 'Work information saved successfully!'
      });
    } catch (error) {
      logger.error('Update work data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'WORK_DATA_UPDATE_FAILED',
          message: 'Failed to update work data'
        }
      });
    }
  }

  /**
   * Delete work experience application
   * DELETE /api/v1/client/work-data/application/:applicationId
   */
  static async deleteWorkApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const applicationId = req.params.applicationId;

      console.log('🗑️ DELETE WORK APPLICATION REQUEST:', { userId, tenantId, applicationId });

      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.workData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      const workData = (user as any).profile?.workData || { hasWorkExperience: false, applications: [] };
      const currentApps = Array.isArray(workData.applications) ? workData.applications : [];

      console.log('📊 Current work applications:', currentApps.map((app: any) => ({ id: app?.id, type: typeof app?.id })));

      const filteredApps = currentApps.filter((app: any) => {
        const appId = String(app?.id || app?._id || '');
        const targetId = String(applicationId);
        const shouldKeep = appId !== targetId;
        console.log(`  Comparing ${appId} vs ${targetId} -> ${shouldKeep ? 'KEEP' : 'DELETE'}`);
        return shouldKeep;
      });

      if (currentApps.length === filteredApps.length) {
        res.status(404).json({
          success: false,
          error: {
            code: 'APPLICATION_NOT_FOUND',
            message: 'Application not found or already deleted'
          }
        });
        return;
      }

      const flattenedRecords = filteredApps.flatMap((app: any) => app.records || []);

      const updatedWorkData = {
        ...workData,
        applications: filteredApps,
        workRecords: flattenedRecords
      };

      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        {
          $set: {
            'profile.workData': updatedWorkData,
            updatedAt: new Date()
          }
        },
        { new: true }
      );

      if (!result) {
        res.status(500).json({
          success: false,
          error: {
            code: 'UPDATE_FAILED',
            message: 'Failed to update database'
          }
        });
        return;
      }

      console.log(`✅ Successfully deleted work application ${applicationId}`);

      logger.info('Work application deleted successfully', {
        userId,
        tenantId,
        applicationId,
        remainingCount: filteredApps.length
      });

      res.status(200).json({
        success: true,
        message: 'Application deleted successfully',
        data: { remainingCount: filteredApps.length }
      });
    } catch (error) {
      console.error('❌ Delete work application error:', error);
      logger.error('Delete work application failed', {
        tenantId: req.tenantId,
        userId: req.user?.userId,
        applicationId: req.params.applicationId,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'WORK_APPLICATION_DELETE_FAILED',
          message: 'Failed to delete work application'
        }
      });
    }
  }

  /**
   * Get travel data
   * GET /api/v1/client/travel-data
   */
  static async getTravelData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get travel data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.travelData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Return travel data or default structure
      const travelData = user.profile?.travelData || {
        hasTravelHistory: false,
        travelRecords: [{
          id: '1',
          fromYear: '',
          fromMonth: '',
          toYear: '',
          toMonth: '',
          country: '',
          location: '',
          purpose: ''
        }]
      };

      res.status(200).json({
        success: true,
        data: travelData
      });
    } catch (error) {
      logger.error('Get travel data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'TRAVEL_DATA_RETRIEVAL_FAILED',
          message: 'Failed to retrieve travel data'
        }
      });
    }
  }

  /**
   * Update travel data
   * PUT /api/v1/client/travel-data
   */
  static async updateTravelData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let travelData = req.body;

      // Clean and ensure IDs are strings (same pattern as visa history)
      if (travelData.applications && Array.isArray(travelData.applications)) {
        travelData.applications = travelData.applications.map((app: any) => {
          // Generate proper ID for temporary applications
          let appId = app.id;
          if (!appId || appId.startsWith('temp_')) {
            appId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          }
          
          // Ensure ID is always a string
          appId = String(appId);
          
          // Clean record IDs as well
          const cleanedRecords = (app.records || []).map((record: any) => ({
            ...record,
            id: String(record.id || Date.now().toString() + Math.random().toString(36).substr(2, 5))
          }));
          
          return {
            ...app,
            id: appId,
            records: cleanedRecords
          };
        });
      }

      // Update user with travel data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.travelData': travelData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Travel data updated successfully', {
        userId,
        tenantId,
        applicationsCount: travelData.applications?.length || 0,
        recordsCount: travelData.travelRecords?.length || 0
      });

      res.status(200).json({
        success: true,
        data: travelData,
        message: 'Travel information saved successfully!'
      });
    } catch (error) {
      logger.error('Update travel data failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'TRAVEL_DATA_UPDATE_FAILED',
          message: 'Failed to update travel data'
        }
      });
    }
  }

  /**
   * Delete a travel history application
   * DELETE /api/v1/client/travel-data/application/:applicationId
   */
  static async deleteTravelApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const applicationId = req.params.applicationId;

      console.log(`🗑️ DELETE TRAVEL APPLICATION REQUEST:`, { userId, tenantId, applicationId });

      if (!userId || !tenantId) {
        res.status(400).json({ 
          success: false, 
          error: { 
            code: 'MISSING_USER_INFO', 
            message: 'User ID or Tenant ID is missing' 
          } 
        });
        return;
      }

      // Fetch the user document with travel data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId }, 
        { 'profile.travelData': 1 }
      );

      if (!user) {
        console.log('❌ User not found');
        res.status(404).json({ 
          success: false, 
          error: { 
            code: 'USER_NOT_FOUND', 
            message: 'User not found' 
          } 
        });
        return;
      }

      const travelData = (user as any).profile?.travelData || { 
        hasTravelHistory: false, 
        applications: [] 
      };
      console.log(`📋 Current travel data:`, { 
        applicationsCount: travelData.applications?.length || 0 
      });

      const currentApps = travelData.applications || [];
      console.log(`📊 Current applications (${currentApps.length}):`, 
        currentApps.map((a: any) => ({ id: a.id, type: typeof a.id })));

      // Filter out the application to delete using the same pattern as visa history
      const filteredApps = currentApps.filter((app: any) => {
        const appId = String(app.id || app._id || '');
        const targetId = String(applicationId);
        const shouldKeep = appId !== targetId;
        console.log(`  Checking app: ${appId} vs ${targetId} -> ${shouldKeep ? 'KEEP' : 'DELETE'}`);
        return shouldKeep;
      });

      if (currentApps.length === filteredApps.length) {
        console.log('❌ Application not found in array');
        res.status(404).json({ 
          success: false, 
          error: { 
            code: 'APPLICATION_NOT_FOUND', 
            message: 'Application not found or already deleted' 
          } 
        });
        return;
      }

      // Build updated travel data structure
      const updatedTravelData = {
        ...travelData,
        applications: filteredApps
      };

      console.log(`💾 Saving updated travel data:`, { 
        newCount: filteredApps.length, 
        deletedCount: currentApps.length - filteredApps.length 
      });

      // Save the filtered array back to database using $set
      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.travelData': updatedTravelData, 
            updatedAt: new Date() 
          } 
        },
        { new: true }
      );

      if (!result) {
        console.log('❌ Update failed');
        res.status(500).json({ 
          success: false, 
          error: { 
            code: 'UPDATE_FAILED', 
            message: 'Failed to update database' 
          } 
        });
        return;
      }

      console.log(`✅ Successfully deleted travel application ${applicationId}`);
      console.log(`   Remaining applications: ${filteredApps.length}`);

      logger.info('Travel application deleted successfully', { 
        userId, 
        tenantId, 
        applicationId, 
        remainingCount: filteredApps.length 
      });

      res.status(200).json({ 
        success: true, 
        message: 'Application deleted successfully', 
        data: { remainingCount: filteredApps.length } 
      });

    } catch (error) {
      console.error('❌ Delete travel application error:', error);
      logger.error('Delete travel application failed', { 
        tenantId: req.tenantId, 
        userId: req.user?.userId, 
        applicationId: req.params.applicationId, 
        error: error instanceof Error ? error.message : 'Unknown error', 
        stack: error instanceof Error ? error.stack : undefined 
      });
      res.status(500).json({ 
        success: false, 
        error: { 
          code: 'DELETE_FAILED', 
          message: 'Failed to delete application', 
          details: error instanceof Error ? error.message : 'Unknown error' 
        } 
      });
    }
  }

  /**
   * Get visa history data
   * GET /api/v1/client/visa-history
   */
  static async getVisaHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get visa history data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.visaHistoryData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Return visa history data or default structure
      const visaHistoryData = user.profile?.visaHistoryData || {
        hasVisaHistory: false,
        countries: [],
        applications: {}
      };

      res.status(200).json({
        success: true,
        data: visaHistoryData
      });
    } catch (error) {
      logger.error('Get visa history failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_HISTORY_RETRIEVAL_FAILED',
          message: 'Failed to retrieve visa history'
        }
      });
    }
  }

  /**
   * Update visa history data
   * PUT /api/v1/client/visa-history
   */
  static async updateVisaHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let visaHistoryData = req.body;

      console.log('Received visa history data:', JSON.stringify(visaHistoryData, null, 2));

      // ADDED: Sanitize all input data
      visaHistoryData = SanitizationUtils.sanitizeVisaHistoryData(visaHistoryData);

      // Update user with visa history data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.visaHistoryData': visaHistoryData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Visa history updated successfully', {
        userId,
        tenantId,
        countriesCount: visaHistoryData.countries?.length || 0,
        applicationsCount: Object.keys(visaHistoryData.applications || {}).length
      });

      res.status(200).json({
        success: true,
        data: visaHistoryData,
        message: 'Visa history saved successfully!'
      });
    } catch (error) {
      logger.error('Update visa history failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_HISTORY_UPDATE_FAILED',
          message: 'Failed to update visa history'
        }
      });
    }
  }

  /**
   * Save visa history as draft
   * POST /api/v1/client/visa-history/draft
   */
  static async saveVisaHistoryDraft(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let visaHistoryData = req.body;

      // ADDED: Sanitize all input data (even for drafts)
      visaHistoryData = SanitizationUtils.sanitizeVisaHistoryData(visaHistoryData);

      // Update user with visa history draft data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.visaHistoryData': visaHistoryData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      logger.info('Visa history draft saved successfully', {
        userId,
        tenantId,
        countriesCount: visaHistoryData.countries?.length || 0,
        applicationsCount: Object.keys(visaHistoryData.applications || {}).length
      });

      res.status(200).json({
        success: true,
        data: visaHistoryData,
        message: 'Visa history draft saved successfully!'
      });
    } catch (error) {
      logger.error('Save visa history draft failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_HISTORY_DRAFT_SAVE_FAILED',
          message: 'Failed to save visa history draft'
        }
      });
    }
  }

  /**
   * Get visa info data
   * GET /api/v1/client/visa-info
   */
  static async getVisaInfo(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get visa info data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.visaInfoData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Return visa info data or default structure (even if visaInfoData doesn't exist yet)
      const visaInfoData = user.profile?.visaInfoData || {
        hasVisaHistory: false,
        countries: [],
        applications: {}
      };

      res.status(200).json({
        success: true,
        data: visaInfoData
      });
    } catch (error) {
      logger.error('Get visa info failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_INFO_GET_FAILED',
          message: 'Failed to get visa info'
        }
      });
    }
  }

  /**
   * Update visa info data
   * PUT /api/v1/client/visa-info
   */
  static async updateVisaInfo(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let visaInfoData = req.body;

      // Sanitize all input data
      visaInfoData = SanitizationUtils.sanitizeVisaHistoryData(visaInfoData);

      // Update user with visa info data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.visaInfoData': visaInfoData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: visaInfoData,
        message: 'Visa info updated successfully'
      });
    } catch (error) {
      logger.error('Update visa info failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_INFO_UPDATE_FAILED',
          message: 'Failed to update visa info'
        }
      });
    }
  }

  /**
   * Save visa info as draft
   * POST /api/v1/client/visa-info/draft
   */
  static async saveVisaInfoDraft(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      let visaInfoData = req.body;

      // Sanitize all input data (even for drafts)
      visaInfoData = SanitizationUtils.sanitizeVisaHistoryData(visaInfoData);

      // Update user with visa info draft data
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { 
          $set: { 
            'profile.visaInfoData': visaInfoData,
            updatedAt: new Date()
          } 
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: visaInfoData,
        message: 'Visa info draft saved successfully'
      });
    } catch (error) {
      logger.error('Save visa info draft failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'VISA_INFO_DRAFT_SAVE_FAILED',
          message: 'Failed to save visa info draft'
        }
      });
    }
  }

  /**
   * Get applications for a specific country
   * GET /api/v1/client/visa-history/country/:country
   */
  static async getCountryApplications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find user and get country-specific applications
      // We need to fetch the entire profile.visaHistoryData structure to access nested data
      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.visaHistoryData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Get country-specific applications or return empty array
      const countryData = user.profile?.visaHistoryData?.applications?.[country];
      const applications = countryData?.applications || [];

      console.log(`🔍 Backend Debug - Get Country Applications for ${country}:`);
      console.log(`   - User found: ${!!user}`);
      console.log(`   - Profile exists: ${!!user?.profile}`);
      console.log(`   - VisaHistoryData exists: ${!!user?.profile?.visaHistoryData}`);
      console.log(`   - Applications exists: ${!!user?.profile?.visaHistoryData?.applications}`);
      console.log(`   - Country data exists: ${!!countryData}`);
      console.log(`   - Applications count: ${applications.length}`);
      console.log(`   - Full country data:`, JSON.stringify(countryData, null, 2));

      res.status(200).json({
        success: true,
        data: applications
      });
    } catch (error) {
      logger.error('Get country applications failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        country: req.params.country,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'COUNTRY_APPLICATIONS_RETRIEVAL_FAILED',
          message: 'Failed to retrieve country applications'
        }
      });
    }
  }

  /**
   * Save a new application for a specific country
   * POST /api/v1/client/visa-history/country/:country/application
   */
  static async saveCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationData = req.body;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Generate unique application ID
      const applicationId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const application = {
        ...applicationData,
        id: applicationId,
        country: country
      };

      console.log(`💾 Backend Debug - Save Country Application for ${country}:`);
      console.log(`   - User ID: ${userId}`);
      console.log(`   - Tenant ID: ${tenantId}`);
      console.log(`   - Application data:`, JSON.stringify(application, null, 2));
      console.log(`   - Database path: profile.visaHistoryData.applications.${country}.applications`);

      // Update user's country-specific applications
      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        {
          $push: {
            [`profile.visaHistoryData.applications.${country}.applications`]: application
          },
          $inc: {
            [`profile.visaHistoryData.applications.${country}.count`]: 1
          },
          $set: {
            [`profile.visaHistoryData.applications.${country}.hasVisaHistory`]: true
          }
        },
        { new: true, upsert: true }
      );

      console.log(`   - Update result: ${!!result}`);
      if (result) {
        console.log(`   - Updated profile structure:`, JSON.stringify(result.profile?.visaHistoryData?.applications?.[country], null, 2));
      }

      if (!result) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      res.status(201).json({
        success: true,
        data: application
      });
    } catch (error) {
      logger.error('Save country application failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        country: req.params.country,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'COUNTRY_APPLICATION_SAVE_FAILED',
          message: 'Failed to save country application'
        }
      });
    }
  }

  /**
   * Update an existing application for a specific country
   * PUT /api/v1/client/visa-history/country/:country/application/:applicationId
   */
  static async updateCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationId = req.params.applicationId;
      const applicationData = req.body;
      
      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      // Find the user and get current data
      const user = await User.findOne({
        _id: userId,
        tenantId: tenantId
      });

      if (!user || !user.profile?.visaHistoryData?.applications?.[country]) {
        res.status(404).json({
          success: false,
          error: {
            code: 'APPLICATION_NOT_FOUND',
            message: 'Application not found'
          }
        });
        return;
      }

      // Find and update the specific application in the array
      const applications = user.profile.visaHistoryData.applications[country].applications || [];
      const applicationIndex = applications.findIndex((app: any) => app.id === applicationId);

      if (applicationIndex === -1) {
        res.status(404).json({
          success: false,
          error: {
            code: 'APPLICATION_NOT_FOUND',
            message: 'Application not found'
          }
        });
        return;
      }

      // Create updated application
      const updatedApplication = {
        ...applicationData,
        id: applicationId,
        country: country
      };

      // Update the specific application in the array
      applications[applicationIndex] = updatedApplication;

      // Save back to database
      const result = await User.findOneAndUpdate(
        { 
          _id: userId, 
          tenantId: tenantId
        },
        {
          $set: {
            [`profile.visaHistoryData.applications.${country}.applications`]: applications
          }
        },
        { new: true }
      );

      if (!result) {
        res.status(500).json({
          success: false,
          error: {
            code: 'UPDATE_FAILED',
            message: 'Failed to update application'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          ...applicationData,
          id: applicationId,
          country: country
        }
      });
    } catch (error) {
      logger.error('Update country application failed', { 
        tenantId: req.tenantId,
        userId: req.user?.userId,
        country: req.params.country,
        applicationId: req.params.applicationId,
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'COUNTRY_APPLICATION_UPDATE_FAILED',
          message: 'Failed to update country application'
        }
      });
    }
  }

  /**
   * Delete an application for a specific country
   * DELETE /api/v1/client/visa-history/country/:country/application/:applicationId
   */
  static async deleteCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationId = req.params.applicationId;

      console.log(`🗑️ DELETE REQUEST:`, { userId, tenantId, country, applicationId });

      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }

      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaHistoryData': 1 });

      if (!user) {
        console.log('❌ User not found');
        res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
        return;
      }

      const visaHistoryData = (user as any).profile?.visaHistoryData || { hasVisaHistory: false, countries: [], applications: {} };
      console.log(`📋 Current data for ${country}:`, visaHistoryData.applications?.[country]);

      const currentApps = visaHistoryData.applications?.[country]?.applications || [];
      console.log(`📊 Current applications (${currentApps.length}):`, currentApps.map((a: any) => ({ id: a.id, type: typeof a.id })));

      const filteredApps = currentApps.filter((app: any) => {
        const appId = String(app.id || app._id || '');
        const targetId = String(applicationId);
        const shouldKeep = appId !== targetId;
        console.log(`  Checking app: ${appId} vs ${targetId} -> ${shouldKeep ? 'KEEP' : 'DELETE'}`);
        return shouldKeep;
      });

      if (currentApps.length === filteredApps.length) {
        console.log('❌ Application not found in array');
        res.status(404).json({ success: false, error: { code: 'APPLICATION_NOT_FOUND', message: 'Application not found or already deleted' } });
        return;
      }

      const updatedVisaHistoryData = {
        ...visaHistoryData,
        applications: {
          ...visaHistoryData.applications,
          [country]: {
            count: filteredApps.length,
            applications: filteredApps
          }
        }
      };

      console.log(`💾 Saving updated data:`, { country, newCount: filteredApps.length, deletedCount: currentApps.length - filteredApps.length });

      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { $set: { 'profile.visaHistoryData': updatedVisaHistoryData, updatedAt: new Date() } },
        { new: true }
      );

      if (!result) {
        console.log('❌ Update failed');
        res.status(500).json({ success: false, error: { code: 'UPDATE_FAILED', message: 'Failed to update database' } });
        return;
      }

      console.log(`✅ Successfully deleted application ${applicationId}`);
      console.log(`   Remaining applications: ${filteredApps.length}`);

      logger.info('Visa history application deleted successfully', { userId, tenantId, country, applicationId, remainingCount: filteredApps.length });

      res.status(200).json({ success: true, message: 'Application deleted successfully', data: { remainingCount: filteredApps.length } });

    } catch (error) {
      console.error('❌ Delete error:', error);
      logger.error('Delete visa history application failed', { tenantId: req.tenantId, userId: req.user?.userId, country: req.params.country, applicationId: req.params.applicationId, error: error instanceof Error ? error.message : 'Unknown error', stack: error instanceof Error ? error.stack : undefined });
      res.status(500).json({ success: false, error: { code: 'DELETE_FAILED', message: 'Failed to delete application', details: error instanceof Error ? error.message : 'Unknown error' } });
    }
  }

  /**
   * Delete education application
   * DELETE /api/v1/client/education-data/application/:applicationId
   */
  static async deleteEducationApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const applicationId = req.params.applicationId;

      console.log('🗑️ DELETE EDUCATION APPLICATION REQUEST:', { userId, tenantId, applicationId });

      if (!userId || !tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_USER_INFO',
            message: 'User ID or Tenant ID is missing'
          }
        });
        return;
      }

      const user = await User.findOne(
        { _id: userId, tenantId: tenantId },
        { 'profile.educationData': 1 }
      );

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      const educationData = (user as any).profile?.educationData || { hasPostSecondaryEducation: false, applications: [] };
      const currentApps = Array.isArray(educationData.applications) ? educationData.applications : [];

      console.log('📊 Current education applications:', currentApps.map((app: any) => ({ id: app?.id, type: typeof app?.id })));

      const filteredApps = currentApps.filter((app: any) => {
        const appId = String(app?.id || app?._id || '');
        const targetId = String(applicationId);
        const shouldKeep = appId !== targetId;
        console.log(`  Comparing ${appId} vs ${targetId} -> ${shouldKeep ? 'KEEP' : 'DELETE'}`);
        return shouldKeep;
      });

      if (currentApps.length === filteredApps.length) {
        res.status(404).json({
          success: false,
          error: {
            code: 'APPLICATION_NOT_FOUND',
            message: 'Application not found or already deleted'
          }
        });
        return;
      }

      const flattenedRecords = filteredApps.flatMap((app: any) => app.records || []);

      const updatedEducationData = {
        ...educationData,
        applications: filteredApps,
        educationRecords: flattenedRecords,
        hasPostSecondaryEducation: filteredApps.length > 0
      };

      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        {
          $set: {
            'profile.educationData': updatedEducationData,
            updatedAt: new Date()
          }
        },
        { new: true }
      );

      if (!result) {
        res.status(500).json({
          success: false,
          error: {
            code: 'UPDATE_FAILED',
            message: 'Failed to update database'
          }
        });
        return;
      }

      console.log(`✅ Successfully deleted education application ${applicationId}`);

      logger.info('Education application deleted successfully', {
        userId,
        tenantId,
        applicationId,
        remainingCount: filteredApps.length
      });

      res.status(200).json({
        success: true,
        message: 'Application deleted successfully',
        data: { remainingCount: filteredApps.length }
      });
    } catch (error) {
      console.error('❌ Delete education application error:', error);
      logger.error('Delete education application failed', {
        tenantId: req.tenantId,
        userId: req.user?.userId,
        applicationId: req.params.applicationId,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'EDUCATION_APPLICATION_DELETE_FAILED',
          message: 'Failed to delete education application'
        }
      });
    }
  }
}

// ========================================
// Visa New (Independent from Visa History)
// ========================================
class VisaNewController {
  /** GET /api/v1/client/visa-new */
  static async getVisaNew(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaNewData': 1 });
      if (!user) {
        res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
        return;
      }
      const visaNewData = (user as any).profile?.visaNewData || { hasVisaHistory: false, countries: [], applications: {} };
      res.status(200).json({ success: true, data: visaNewData });
    } catch (error) {
      logger.error('Get visa new failed', { tenantId: req.tenantId, userId: req.user?.userId, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_RETRIEVAL_FAILED', message: 'Failed to retrieve visa new' } });
    }
  }

  /** PUT /api/v1/client/visa-new */
  static async updateVisaNew(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const update: any = {};
      update['profile.visaNewData'] = req.body;
      await User.updateOne({ _id: userId, tenantId: tenantId }, { $set: update });
      res.status(200).json({ success: true, message: 'Visa new updated successfully' });
    } catch (error) {
      logger.error('Update visa new failed', { tenantId: req.tenantId, userId: req.user?.userId, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_UPDATE_FAILED', message: 'Failed to update visa new' } });
    }
  }

  /** POST /api/v1/client/visa-new/draft */
  static async saveVisaNewDraft(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const update: any = {};
      update['profile.visaNewData'] = req.body; // treat draft the same structurally
      await User.updateOne({ _id: userId, tenantId: tenantId }, { $set: update });
      res.status(200).json({ success: true, message: 'Visa new draft saved successfully' });
    } catch (error) {
      logger.error('Save visa new draft failed', { tenantId: req.tenantId, userId: req.user?.userId, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_DRAFT_FAILED', message: 'Failed to save visa new draft' } });
    }
  }

  /** GET /api/v1/client/visa-new/country/:country */
  static async getCountryApplications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaNewData': 1 });
      if (!user) {
        res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
        return;
      }
      const data = (user as any).profile?.visaNewData || { applications: {} };
      const list = (data.applications && data.applications[country]) ? data.applications[country].applications || [] : [];
      res.status(200).json({ success: true, data: list });
    } catch (error) {
      logger.error('Get visa new country applications failed', { tenantId: req.tenantId, userId: req.user?.userId, country: req.params.country, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_COUNTRY_RETRIEVE_FAILED', message: 'Failed to retrieve country applications' } });
    }
  }

  /** POST /api/v1/client/visa-new/country/:country/application */
  static async saveCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationData = req.body;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaNewData': 1 });
      const data = ((user as any)?.profile?.visaNewData) || { hasVisaHistory: false, countries: [], applications: {} };
      const current = data.applications?.[country]?.applications || [];
      // Ensure application gets a server-issued stable id
      const newApp = { ...applicationData } as any;
      if (!newApp.id || String(newApp.id).startsWith('temp_')) {
        newApp.id = String((require('crypto').randomUUID?.() || new Date().getTime()));
      }
      const updated = {
        ...data,
        applications: {
          ...(data.applications || {}),
          [country]: {
            count: (current.length + 1),
            applications: [...current, newApp]
          }
        }
      };
      await User.updateOne({ _id: userId, tenantId: tenantId }, { $set: { 'profile.visaNewData': updated } });
      res.status(200).json({ success: true, data: newApp });
    } catch (error) {
      logger.error('Save visa new country application failed', { tenantId: req.tenantId, userId: req.user?.userId, country: req.params.country, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_COUNTRY_SAVE_FAILED', message: 'Failed to save country application' } });
    }
  }

  /** PUT /api/v1/client/visa-new/country/:country/application/:applicationId */
  static async updateCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationId = req.params.applicationId;
      const applicationData = req.body;
      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }
      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaNewData': 1 });
      const data = ((user as any)?.profile?.visaNewData) || { hasVisaHistory: false, countries: [], applications: {} };
      const current = data.applications?.[country]?.applications || [];
      const updatedList = current.map((app: any) => (String(app.id ?? app._id) === String(applicationId) ? { ...app, ...applicationData, id: String(applicationId) } : app));
      const updated = {
        ...data,
        applications: {
          ...(data.applications || {}),
          [country]: {
            count: updatedList.length,
            applications: updatedList
          }
        }
      };
      await User.updateOne({ _id: userId, tenantId: tenantId }, { $set: { 'profile.visaNewData': updated } });
      const saved = updatedList.find((a: any) => String(a.id ?? a._id) === String(applicationId));
      res.status(200).json({ success: true, data: saved });
    } catch (error) {
      logger.error('Update visa new country application failed', { tenantId: req.tenantId, userId: req.user?.userId, country: req.params.country, applicationId: req.params.applicationId, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_COUNTRY_UPDATE_FAILED', message: 'Failed to update country application' } });
    }
  }

  /** DELETE /api/v1/client/visa-new/country/:country/application/:applicationId */
  static async deleteCountryApplication(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const tenantId = req.tenantId;
      const country = req.params.country;
      const applicationId = req.params.applicationId;

      console.log('🗑️ DELETE REQUEST:', { userId, tenantId, country, applicationId });

      if (!userId || !tenantId) {
        res.status(400).json({ success: false, error: { code: 'MISSING_USER_INFO', message: 'User ID or Tenant ID is missing' } });
        return;
      }

      // 1) Fetch current structure
      const user = await User.findOne({ _id: userId, tenantId: tenantId }, { 'profile.visaNewData': 1 });
      if (!user) {
        res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
        return;
      }

      const visaNewData = (user as any).profile?.visaNewData || { hasVisaHistory: false, countries: [], applications: {} };
      const currentApps: any[] = visaNewData.applications?.[country]?.applications || [];
      console.log(`📊 Current applications for ${country} (${currentApps.length}):`, currentApps.map(a => ({ id: a?.id })));

      // 2) Filter by string-compare id/_id
      const filtered = currentApps.filter((app: any) => String(app?.id || app?._id || '') !== String(applicationId));
      if (filtered.length === currentApps.length) {
        console.log('❌ Application not found in array');
        res.status(404).json({ success: false, error: { code: 'APPLICATION_NOT_FOUND', message: 'Application not found or already deleted' } });
        return;
      }

      // 3) Rebuild object
      const updatedVisaNewData = {
        ...visaNewData,
        applications: {
          ...visaNewData.applications,
          [country]: {
            count: filtered.length,
            applications: filtered
          }
        }
      };

      // 4) Persist
      const result = await User.findOneAndUpdate(
        { _id: userId, tenantId: tenantId },
        { $set: { 'profile.visaNewData': updatedVisaNewData, updatedAt: new Date() } },
        { new: true }
      );

      if (!result) {
        res.status(500).json({ success: false, error: { code: 'UPDATE_FAILED', message: 'Failed to update database' } });
        return;
      }

      console.log(`✅ Successfully deleted application ${applicationId}. Remaining: ${filtered.length}`);
      res.status(200).json({ success: true, data: { remainingCount: filtered.length } });
    } catch (error) {
      logger.error('Delete visa new country application failed', { tenantId: req.tenantId, userId: req.user?.userId, country: req.params.country, applicationId: req.params.applicationId, error: error instanceof Error ? error.message : 'Unknown error' });
      res.status(500).json({ success: false, error: { code: 'VISA_NEW_COUNTRY_DELETE_FAILED', message: 'Failed to delete country application' } });
    }
  }
}

/**
 * Validation Schemas
 */
const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  profile: z.object({
    phone: z.string().optional(),
    dateOfBirth: z.string().optional(),
    nationality: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z.object({
      name: z.string(),
      phone: z.string(),
      relationship: z.string()
    }).optional()
  }).optional(),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    notifications: z.object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      sms: z.boolean().optional()
    }).optional()
  }).optional()
});

const createApplicationSchema = z.object({
  body: z.object({
    type: z.enum(['visitor_visa', 'study_visa', 'work_permit', 'permanent_residence', 'family_sponsorship', 'business_immigration']),
    status: z.enum(['draft', 'submitted', 'in_review', 'approved', 'rejected', 'in_progress']).default('draft'),
    notes: z.string().optional(),
    documents: z.array(z.string()).default([])
  })
});

const updateApplicationSchema = z.object({
  body: z.object({
    status: z.enum(['draft', 'submitted', 'in_review', 'approved', 'rejected', 'in_progress']).optional(),
    notes: z.string().optional(),
    documents: z.array(z.string()).optional()
  })
});

const applicationIdSchema = z.object({
  params: z.object({
    id: schemas.objectId
  })
});

const uploadDocumentSchema = z.object({
  body: z.object({
    applicationId: schemas.objectId.optional(),
    documentType: z.string().min(1, 'Document type is required'),
    fileName: z.string().min(1, 'File name is required'),
    fileSize: z.number().min(1, 'File size must be greater than 0'),
    mimeType: z.string().min(1, 'MIME type is required')
  })
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: schemas.strongPassword,
    confirmPassword: z.string()
  }).refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords don't match",
      path: ['confirmPassword']
    }
  ).refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: 'New password must be different from current password',
      path: ['newPassword']
    }
  )
});

/**
 * Client Routes
 * All routes require client authentication and are tenant-isolated
 */

/**
 * @route   GET /api/v1/client/my-profile
 * @desc    Get my profile
 * @access  Client Only
 */
router.get('/my-profile',
  cacheConfigs.userSpecific, // Cache user-specific profile for 5 minutes
  authenticateToken,
  requireClient,
  auditLog('profile.view_own', 'User'),
  ClientController.getMyProfile
);

/**
 * @route   PUT /api/v1/client/my-profile
 * @desc    Update my profile
 * @access  Client Only
 */
router.put('/my-profile',
  authenticateToken,
  requireClient,
  requirePermission('edit_own_profile'),
  validateBody(updateProfileSchema),
  auditLog('profile.update_own', 'User'),
  ClientController.updateMyProfile
);

/**
 * @route   GET /api/v1/client/my-applications
 * @desc    Get my applications
 * @access  Client Only
 */
router.get('/my-applications',
  cacheConfigs.userSpecific, // Cache user-specific applications for 5 minutes
  authenticateToken,
  viewAsMiddleware, // Allow Super Admin to view as client
  requireClient,
  auditLog('applications.view_own', 'Application'),
  ClientController.getMyApplications
);

/**
 * @route   POST /api/v1/client/applications
 * @desc    Create application
 * @access  Client Only
 */
router.post('/applications',
  authenticateToken,
  requireClient,
  validateBody(createApplicationSchema),
  auditLog('applications.create', 'Application'),
  ClientController.createApplication
);

/**
 * @route   PUT /api/v1/client/applications/:id
 * @desc    Update application
 * @access  Client Only
 */
router.put('/applications/:id',
  authenticateToken,
  requireClient,
  validateParams(applicationIdSchema),
  validateBody(updateApplicationSchema),
  auditLog('applications.update_own', 'Application'),
  ClientController.updateApplication
);

/**
 * @route   GET /api/v1/client/applications/:id/status
 * @desc    Get application status
 * @access  Client Only
 */
router.get('/applications/:id/status',
  authenticateToken,
  requireClient,
  validateParams(applicationIdSchema),
  auditLog('applications.view_status', 'Application'),
  ClientController.getApplicationStatus
);

/**
 * @route   POST /api/v1/client/documents
 * @desc    Upload document
 * @access  Client Only
 */
router.post('/documents',
  authenticateToken,
  requireClient,
  requirePermission('upload_documents'),
  validateBody(uploadDocumentSchema),
  auditLog('documents.upload_own', 'Document'),
  ClientController.uploadDocument
);

/**
 * @route   PUT /api/v1/client/change-password
 * @desc    Change password
 * @access  Client Only
 */
router.put('/change-password',
  authenticateToken,
  requireClient,
  validateBody(changePasswordSchema),
  auditLog('password.change', 'User'),
  ClientController.changePassword
);

/**
 * @route   GET /api/v1/client/education-data
 * @desc    Get education data
 * @access  Client Only
 */
router.get('/education-data',
  // Removed caching to ensure fresh data is always returned
  authenticateToken,
  requireClient,
  auditLog('education.view_own', 'Education'),
  ClientController.getEducationData
);

/**
 * @route   PUT /api/v1/client/education-data
 * @desc    Update education data
 * @access  Client Only
 */
router.put('/education-data',
  authenticateToken,
  requireClient,
  auditLog('education.update_own', 'Education'),
  ClientController.updateEducationData
);

/**
 * @route   DELETE /api/v1/client/education-data/application/:applicationId
 * @desc    Delete education application
 * @access  Client Only
 */
router.delete('/education-data/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('education.delete_application', 'Education'),
  ClientController.deleteEducationApplication
);

/**
 * @route   GET /api/v1/client/work-data
 * @desc    Get work data
 * @access  Client Only
 */
router.get('/work-data',
  // Removed caching to ensure fresh data is always returned
  authenticateToken,
  requireClient,
  auditLog('work.view_own', 'Work'),
  ClientController.getWorkData
);

/**
 * @route   PUT /api/v1/client/work-data
 * @desc    Update work data
 * @access  Client Only
 */
router.put('/work-data',
  authenticateToken,
  requireClient,
  auditLog('work.update_own', 'Work'),
  ClientController.updateWorkData
);

/**
 * @route   DELETE /api/v1/client/work-data/application/:applicationId
 * @desc    Delete work experience application
 * @access  Client Only
 */
router.delete('/work-data/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('work.delete_application', 'Work'),
  ClientController.deleteWorkApplication
);

/**
 * @route   GET /api/v1/client/travel-data
 * @desc    Get travel data
 * @access  Client Only
 */
router.get('/travel-data',
  // Removed caching to ensure fresh data is always returned
  authenticateToken,
  requireClient,
  auditLog('travel.view_own', 'Travel'),
  ClientController.getTravelData
);

/**
 * @route   PUT /api/v1/client/travel-data
 * @desc    Update travel data
 * @access  Client Only
 */
router.put('/travel-data',
  authenticateToken,
  requireClient,
  auditLog('travel.update_own', 'Travel'),
  ClientController.updateTravelData
);

/**
 * @route   DELETE /api/v1/client/travel-data/application/:applicationId
 * @desc    Delete a travel history application
 * @access  Client Only
 */
router.delete('/travel-data/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('travel.delete_application', 'Travel'),
  ClientController.deleteTravelApplication
);

/**
 * @route   GET /api/v1/client/visa-history
 * @desc    Get visa history data
 * @access  Client Only
 */
router.get('/visa-history',
  cacheConfigs.userSpecific, // Cache user-specific visa history for 5 minutes
  authenticateToken,
  requireClient,
  auditLog('visa_history.view_own', 'VisaHistory'),
  ClientController.getVisaHistory
);

/**
 * @route   PUT /api/v1/client/visa-history
 * @desc    Update visa history data
 * @access  Client Only
 */
router.put('/visa-history',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      // Use draft validation for more lenient validation
      validateVisaHistoryDraft(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid visa history data'
        }
      });
    }
  },
  auditLog('visa_history.update_own', 'VisaHistory'),
  ClientController.updateVisaHistory
);

/**
 * @route   POST /api/v1/client/visa-history/draft
 * @desc    Save visa history as draft
 * @access  Client Only
 */
router.post('/visa-history/draft',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      // UPDATED: Use draft validation (all fields optional)
      validateVisaHistoryDraft(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid visa history data'
        }
      });
    }
  },
  auditLog('visa_history.save_draft', 'VisaHistory'),
  ClientController.saveVisaHistoryDraft
);

/**
 * @route   GET /api/v1/client/visa-history/country/:country
 * @desc    Get applications for a specific country
 * @access  Client Only
 */
router.get('/visa-history/country/:country',
  cacheConfigs.userSpecific,
  authenticateToken,
  requireClient,
  auditLog('visa_history.view_country', 'VisaHistory'),
  ClientController.getCountryApplications
);

/**
 * @route   POST /api/v1/client/visa-history/country/:country/application
 * @desc    Save a new application for a specific country
 * @access  Client Only
 */
router.post('/visa-history/country/:country/application',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      // Validate the application data
      const { VisaApplicationSchema } = require('../schemas/visa-history.schemas');
      VisaApplicationSchema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid application data'
        }
      });
    }
  },
  auditLog('visa_history.save_application', 'VisaHistory'),
  ClientController.saveCountryApplication
);

/**
 * @route   PUT /api/v1/client/visa-history/country/:country/application/:applicationId
 * @desc    Update an existing application for a specific country
 * @access  Client Only
 */
router.put('/visa-history/country/:country/application/:applicationId',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      // Validate the application data
      const { VisaApplicationSchema } = require('../schemas/visa-history.schemas');
      VisaApplicationSchema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid application data'
        }
      });
    }
  },
  auditLog('visa_history.update_application', 'VisaHistory'),
  ClientController.updateCountryApplication
);

/**
 * @route   DELETE /api/v1/client/visa-history/country/:country/application/:applicationId
 * @desc    Delete an application for a specific country
 * @access  Client Only
 */
router.delete('/visa-history/country/:country/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('visa_history.delete_application', 'VisaHistory'),
  ClientController.deleteCountryApplication
);

// ========================================
// Visa New Routes (Independent)
// ========================================

router.get('/visa-new',
  // Removed caching to ensure fresh data is always returned after mutations
  authenticateToken,
  requireClient,
  auditLog('visa_new.view_own', 'VisaNew'),
  VisaNewController.getVisaNew
);

router.put('/visa-new',
  authenticateToken,
  requireClient,
  auditLog('visa_new.update_own', 'VisaNew'),
  VisaNewController.updateVisaNew
);

router.post('/visa-new/draft',
  authenticateToken,
  requireClient,
  auditLog('visa_new.save_draft', 'VisaNew'),
  VisaNewController.saveVisaNewDraft
);

router.get('/visa-new/country/:country',
  // Removed caching to ensure fresh data is always returned after mutations
  authenticateToken,
  requireClient,
  auditLog('visa_new.view_country', 'VisaNew'),
  VisaNewController.getCountryApplications
);

router.post('/visa-new/country/:country/application',
  authenticateToken,
  requireClient,
  auditLog('visa_new.save_application', 'VisaNew'),
  VisaNewController.saveCountryApplication
);

router.put('/visa-new/country/:country/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('visa_new.update_application', 'VisaNew'),
  VisaNewController.updateCountryApplication
);

router.delete('/visa-new/country/:country/application/:applicationId',
  authenticateToken,
  requireClient,
  auditLog('visa_new.delete_application', 'VisaNew'),
  VisaNewController.deleteCountryApplication
);

/**
 * @route   GET /api/v1/client/visa-info
 * @desc    Get visa info data
 * @access  Client Only
 */
router.get('/visa-info',
  cacheConfigs.userSpecific, // Cache user-specific visa info for 5 minutes
  authenticateToken,
  requireClient,
  auditLog('visa_info.view_own', 'VisaInfo'),
  ClientController.getVisaInfo
);

/**
 * @route   PUT /api/v1/client/visa-info
 * @desc    Update visa info data
 * @access  Client Only
 */
router.put('/visa-info',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      validateVisaHistoryData(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid visa info data'
        }
      });
    }
  },
  auditLog('visa_info.update_own', 'VisaInfo'),
  ClientController.updateVisaInfo
);

/**
 * @route   POST /api/v1/client/visa-info/draft
 * @desc    Save visa info as draft
 * @access  Client Only
 */
router.post('/visa-info/draft',
  authenticateToken,
  requireClient,
  (req, res, next) => {
    try {
      // Use draft validation (all fields optional)
      validateVisaHistoryDraft(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Invalid visa info data'
        }
      });
    }
  },
  auditLog('visa_info.save_draft', 'VisaInfo'),
  ClientController.saveVisaInfoDraft
);

export default router;
