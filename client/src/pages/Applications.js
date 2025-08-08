import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Users,
  Eye,
  Calendar,
  MapPin,
  Building,
  DollarSign,
  Filter,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Applications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: applications, isLoading } = useQuery(
    ['applications', user?.userType, statusFilter, searchTerm],
    async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);
      
      const endpoint = user?.userType === 'employer' 
        ? '/api/applications/employer' 
        : '/api/applications/user';
      
      const response = await api.get(`${endpoint}?${params.toString()}`);
      return response.data.applications;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const updateStatusMutation = useMutation(
    async ({ applicationId, status }) => {
      const response = await api.put(`/api/applications/${applicationId}/status`, { status });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Application status updated successfully!');
        queryClient.invalidateQueries(['applications']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update status');
      },
    }
  );

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      reviewing: 'bg-blue-100 text-blue-800',
      shortlisted: 'bg-purple-100 text-purple-800',
      interviewed: 'bg-indigo-100 text-indigo-800',
      offered: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      reviewing: Eye,
      shortlisted: CheckCircle,
      interviewed: Users,
      offered: CheckCircle,
      rejected: AlertCircle,
      withdrawn: AlertCircle,
    };
    return icons[status] || Clock;
  };

  const formatSalary = (min, max, currency = 'USD', period = 'yearly') => {
    const formatAmount = (amount) => {
      if (period === 'yearly') {
        return `$${(amount / 1000).toFixed(0)}k`;
      } else if (period === 'monthly') {
        return `$${amount.toLocaleString()}`;
      } else {
        return `$${amount}/hr`;
      }
    };
    
    return `${formatAmount(min)} - ${formatAmount(max)}`;
  };

  const handleStatusUpdate = (applicationId, newStatus) => {
    updateStatusMutation.mutate({ applicationId, status: newStatus });
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'reviewing', label: 'Reviewing' },
    { value: 'shortlisted', label: 'Shortlisted' },
    { value: 'interviewed', label: 'Interviewed' },
    { value: 'offered', label: 'Offered' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'withdrawn', label: 'Withdrawn' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {user?.userType === 'employer' ? 'Job Applications' : 'My Applications'}
          </h1>
          <p className="text-gray-600">
            {user?.userType === 'employer' 
              ? 'Review and manage applications for your job postings'
              : 'Track the status of your job applications'
            }
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder={user?.userType === 'employer' 
                    ? 'Search by applicant name or job title...' 
                    : 'Search by job title or company...'
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="space-y-6">
          {applications?.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-500">
                {user?.userType === 'employer' 
                  ? 'No applications match your current filters.'
                  : 'You haven\'t applied to any jobs yet.'
                }
              </p>
              {user?.userType === 'jobseeker' && (
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  Browse Jobs
                </Link>
              )}
            </div>
          ) : (
            applications?.map((application) => (
              <div key={application._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {user?.userType === 'employer' 
                            ? `${application.applicant.firstName} ${application.applicant.lastName}`
                            : application.job.title
                          }
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Building className="h-4 w-4 mr-2" />
                          <span>
                            {user?.userType === 'employer' 
                              ? application.job.title
                              : application.job.company.name
                            }
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>
                            {application.job.location.city}, {application.job.location.state}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <DollarSign className="h-4 w-4 mr-2" />
                          <span>
                            {formatSalary(
                              application.job.salary.min, 
                              application.job.salary.max, 
                              application.job.salary.currency, 
                              application.job.salary.period
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm text-gray-500 mb-4">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>Applied on {new Date(application.createdAt).toLocaleDateString()}</span>
                      </div>

                      {application.coverLetter && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Cover Letter</h4>
                          <p className="text-sm text-gray-600 line-clamp-3">
                            {application.coverLetter}
                          </p>
                        </div>
                      )}

                      {/* Applicant Info for Employers */}
                      {user?.userType === 'employer' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Contact Information</h4>
                            <p className="text-sm text-gray-600">{application.applicant.email}</p>
                            {application.applicant.phone && (
                              <p className="text-sm text-gray-600">{application.applicant.phone}</p>
                            )}
                          </div>
                          {application.applicant.skills && application.applicant.skills.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-1">Skills</h4>
                              <div className="flex flex-wrap gap-1">
                                {application.applicant.skills.slice(0, 3).map((skill, index) => (
                                  <span
                                    key={index}
                                    className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {application.applicant.skills.length > 3 && (
                                  <span className="text-xs text-gray-500">
                                    +{application.applicant.skills.length - 3} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Link
                        to={`/applications/${application._id}`}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-md transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Link>

                      {/* Status Update for Employers */}
                      {user?.userType === 'employer' && (
                        <div className="relative">
                          <select
                            value={application.status}
                            onChange={(e) => handleStatusUpdate(application._id, e.target.value)}
                            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          >
                            {statusOptions.slice(1).map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Applications;
