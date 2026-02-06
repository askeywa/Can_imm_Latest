/**
 * Finance/Revenue Page for Tenant Admin
 * Displays financial data, revenue, client fees, and billing information
 * Only accessible by actual tenant admin (not admin team members)
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 * - Rule 12: Validate ALL external data
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  CurrencyDollarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  CreditCardIcon,
  BanknotesIcon,
  ArrowTrendingUpIcon,
  CalendarIcon,
  UserGroupIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useToast } from '../../contexts/ToastContext';
import { usePermissions } from '../../hooks/usePermissions';

interface RevenueData {
  totalRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  clientFees: number;
  subscriptionFees: number;
  otherFees: number;
}

interface ClientFee {
  id: string;
  clientName: string;
  applicationType: string;
  feeAmount: number;
  status: 'paid' | 'pending' | 'overdue';
  dueDate: string;
  paidDate?: string;
}

interface BillingInfo {
  currentPlan: string;
  planPrice: number;
  nextBillingDate: string;
  usage: {
    teamMembers: number;
    clients: number;
    applications: number;
  };
  limits: {
    maxTeamMembers: number;
    maxClients: number;
    maxApplications: number;
  };
}

const FinancePage: React.FC = () => {
  const { user } = useAuthStore();
  const { showError } = useToast();
  const { canAccessFinance } = usePermissions();
  
  // State
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [clientFees, setClientFees] = useState<ClientFee[]>([]);
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'quarter' | 'year'>('month');

  // Mock data for demonstration
  const loadFinanceData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock revenue data
      setRevenueData({
        totalRevenue: 125000,
        monthlyRevenue: 15000,
        yearlyRevenue: 180000,
        clientFees: 85000,
        subscriptionFees: 35000,
        otherFees: 5000
      });
      
      // Mock client fees data
      setClientFees([
        {
          id: '1',
          clientName: 'John Smith',
          applicationType: 'Permanent Residence',
          feeAmount: 2500,
          status: 'paid',
          dueDate: '2024-01-15',
          paidDate: '2024-01-10'
        },
        {
          id: '2',
          clientName: 'Maria Garcia',
          applicationType: 'Work Permit',
          feeAmount: 1800,
          status: 'pending',
          dueDate: '2024-01-20'
        },
        {
          id: '3',
          clientName: 'Ahmed Hassan',
          applicationType: 'Study Visa',
          feeAmount: 1200,
          status: 'overdue',
          dueDate: '2024-01-05'
        },
        {
          id: '4',
          clientName: 'Sarah Johnson',
          applicationType: 'Family Sponsorship',
          feeAmount: 3200,
          status: 'paid',
          dueDate: '2024-01-18',
          paidDate: '2024-01-15'
        },
        {
          id: '5',
          clientName: 'David Chen',
          applicationType: 'Business Immigration',
          feeAmount: 4500,
          status: 'pending',
          dueDate: '2024-01-25'
        }
      ]);
      
      // Mock billing info
      setBillingInfo({
        currentPlan: 'Professional',
        planPrice: 299,
        nextBillingDate: '2024-02-01',
        usage: {
          teamMembers: 8,
          clients: 45,
          applications: 67
        },
        limits: {
          maxTeamMembers: 10,
          maxClients: 100,
          maxApplications: 200
        }
      });
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load finance data';
      setError(errorMessage);
      showError('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadFinanceData();
  }, [loadFinanceData]);

  // Access control - only users with finance permissions can access
  if (!user || !canAccessFinance) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600">You do not have permission to access financial data.</p>
          <p className="text-sm text-gray-500 mt-2">
            Only tenant administrators can view financial information.
          </p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout
        userType="tenant_admin"
        userName={user?.firstName || 'Tenant Admin'}
        tenantName={user?.tenantName}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout
        userType="tenant_admin"
        userName={user?.firstName || 'Tenant Admin'}
        tenantName={user?.tenantName}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-800">
              <h3 className="text-lg font-medium">Error Loading Finance Data</h3>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      userType="tenant_admin"
      userName={user?.firstName || 'Tenant Admin'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finance & Revenue</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Financial overview, client fees, and billing information
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Period Selector */}
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as 'month' | 'quarter' | 'year')}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
              
              {/* Export Button */}
              <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
                <DocumentArrowDownIcon className="h-4 w-4" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Revenue Overview Cards */}
        {revenueData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Revenue */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(revenueData.totalRevenue)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <CurrencyDollarIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">+12.5% from last month</span>
              </div>
            </div>

            {/* Monthly Revenue */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Monthly Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(revenueData.monthlyRevenue)}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <ChartBarIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">+8.2% from last month</span>
              </div>
            </div>

            {/* Client Fees */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Client Fees</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(revenueData.clientFees)}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <BanknotesIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">+15.3% from last month</span>
              </div>
            </div>

            {/* Subscription Fees */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Subscription Fees</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(revenueData.subscriptionFees)}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                  <CreditCardIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">+5.1% from last month</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Client Fees Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Client Fees</h3>
                <button className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                  View All
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Application
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {clientFees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {fee.clientName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {fee.applicationType}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatCurrency(fee.feeAmount)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(fee.status)}`}>
                          {fee.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300">
                            <PencilIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Billing Information */}
          {billingInfo && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Billing Information</h3>
              </div>
              <div className="p-6 space-y-6">
                {/* Current Plan */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Plan</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{billingInfo.currentPlan}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Monthly Cost</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(billingInfo.planPrice)}
                    </p>
                  </div>
                </div>

                {/* Next Billing Date */}
                <div className="flex items-center gap-3">
                  <CalendarIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Next Billing Date</p>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {new Date(billingInfo.nextBillingDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Usage Statistics */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Current Usage</h4>
                  
                  {/* Team Members */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserGroupIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Team Members</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {billingInfo.usage.teamMembers} / {billingInfo.limits.maxTeamMembers}
                    </span>
                  </div>
                  
                  {/* Clients */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserGroupIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Clients</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {billingInfo.usage.clients} / {billingInfo.limits.maxClients}
                    </span>
                  </div>
                  
                  {/* Applications */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DocumentTextIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Applications</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {billingInfo.usage.applications} / {billingInfo.limits.maxApplications}
                    </span>
                  </div>
                </div>

                {/* Upgrade Button */}
                <button className="w-full mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
                  Upgrade Plan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FinancePage;
