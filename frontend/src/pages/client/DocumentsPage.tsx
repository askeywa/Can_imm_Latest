import React, { useState, useEffect } from 'react';
import { ClipboardDocumentListIcon, EyeIcon, ArrowLeftIcon, DocumentIcon } from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';
import { visaHistoryService } from '../../services/visa-history.service';
import { fileUploadService } from '../../services/file-upload.service';
import { VisaHistoryFormData, Country } from '../../types/visa-history.types';

const DocumentsPage: React.FC = () => {
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();
  const [visaHistoryData, setVisaHistoryData] = useState<VisaHistoryFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load visa history data
  useEffect(() => {
    const loadVisaHistory = async () => {
      try {
        const data = await visaHistoryService.getVisaHistory();
        setVisaHistoryData(data);
      } catch (error) {
        console.error('Failed to load visa history:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadVisaHistory();
  }, []);

  // Get all documents from visa history
  const getAllDocuments = () => {
    if (!visaHistoryData?.applications) return [];
    
    const documents: Array<{
      country: Country;
      applicationId: string;
      documentUrl: string;
      documentIndex: number;
    }> = [];

    Object.entries(visaHistoryData.applications).forEach(([country, countryData]) => {
      countryData.applications.forEach((application) => {
        if (application.documents && application.documents.length > 0) {
          application.documents.forEach((doc, index) => {
            documents.push({
              country: country as Country,
              applicationId: application.id,
              documentUrl: doc,
              documentIndex: index
            });
          });
        }
      });
    });

    return documents;
  };

  return (
    <DashboardLayout
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className={`${isViewAsMode ? 'px-6 py-4' : 'max-w-7xl mx-auto px-4 lg:px-6 py-6'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Documents</h1>
            <p className="text-sm text-gray-600 mt-2">
              View and upload your immigration documents
            </p>
          </div>
          {isViewAsMode && (
            <button
              onClick={exitViewAsMode}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Tenants
            </button>
          )}
        </div>

        {/* ViewAs Mode Banner */}
        {isViewAsMode && (
          <div className="mt-6 mb-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
            <div className="flex items-center">
              <EyeIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Super Admin View Mode
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  You are viewing {viewingUserName}'s documents. Data is read-only in this view.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Visa History Documents */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Visa History Documents</h2>
              <p className="text-sm text-gray-600 mt-1">
                Documents uploaded with your visa applications
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Loading documents...</p>
            </div>
          ) : (() => {
            const documents = getAllDocuments();
            return documents.length > 0 ? (
              <div className="space-y-4">
                {documents.map((doc) => (
                  <div key={`${doc.country}-${doc.applicationId}-${doc.documentIndex}`} 
                       className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center space-x-4">
                      <DocumentIcon className="h-8 w-8 text-blue-600" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          {doc.country} Visa Application Document
                        </h3>
                        <p className="text-xs text-gray-500">
                          Document {doc.documentIndex + 1}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={fileUploadService.getFileUrl(doc.documentUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-md transition-colors"
                      >
                        <EyeIcon className="h-4 w-4 mr-1" />
                        View
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-base font-semibold text-gray-900 mb-2">No Documents Found</h3>
                <p className="text-sm text-gray-600">
                  Upload documents in your visa history applications to see them here.
                </p>
              </div>
            );
          })()}
        </div>

        {/* Other Documents Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Other Documents</h2>
              <p className="text-sm text-gray-600 mt-1">
                General immigration documents and forms
              </p>
            </div>
          </div>
          
          <div className="text-center py-12">
            <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-base font-semibold text-gray-900 mb-2">Coming Soon</h3>
            <p className="text-sm text-gray-600">
              Additional document management features will be available here.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DocumentsPage;