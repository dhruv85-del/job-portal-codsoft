import React from 'react';
import { useQuery } from 'react-query';
import { 
  Briefcase, 
  FileText, 
  Users, 
  TrendingUp, 
  Calendar,
  MapPin,
  DollarSign,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();

  const { data: dashboardData, isLoading } = useQuery(
    ['dashboard', user?.userType],
    async () => {
      const response = await api.get('/api/users/dashboard');
      return response.data;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const stats = [
    {
      title: user?.userType === 'employer' ? 'Active Jobs' : 'Applications',
      value: user?.userType === 'employer' 
        ? dashboardData?.activeJobs || 0 
        : dashboardData?.applications || 0,
      icon: user?.userType === 'employer' ? Briefcase : FileText,
      color: 'bg-blue-500',
    },
    {
      title: user?.userType === 'employer' ? 'Total Views' : 'Interviews',
      value: user?.userType === 'employer' 
        ? dashboardData?.totalViews || 0 
        : dashboardData?.interviews || 0,
      icon: user?.userType === 'employer' ? Eye : Users,
      color: 'bg-green-500',
    },
    {
      title: user?.userType === 'employer' ? 'Applications' : 'Saved Jobs',
      value: user?.userType === 'employer' 
        ? dashboardData?.totalApplications || 0 
        : dashboardData?.savedJobs || 0,
      icon: user?.userType === 'employer' ? Users : Briefcase,
      color: 'bg-purple-500',
    },
    {
      title: user?.userType === 'employer' ? 'This Month' : 'This Month',
      value: user?.userType === 'employer' 
        ? dashboardData?.jobsThisMonth || 0 
        : dashboardData?.applicationsThisMonth || 0,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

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
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600">
            {user?.userType === 'employer' 
              ? 'Manage your job postings and review applications'
              : 'Track your applications and find new opportunities'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-4">
            {user?.userType === 'employer' ? (
              <>
                <Link
                  to="/post-job"
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Post New Job
                </Link>
                <Link
                  to="/applications"
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  View Applications
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/jobs"
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Briefcase className="h-4 w-4" />
                  Browse Jobs
                </Link>
                <Link
                  to="/applications"
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  My Applications
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
            {user?.userType === 'employer' ? (
              <div className="space-y-4">
                {dashboardData?.recentApplications?.map((application) => (
                  <div key={application._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{application.applicant.firstName} {application.applicant.lastName}</p>
                      <p className="text-sm text-gray-600">{application.job.title}</p>
                      <p className="text-xs text-gray-500">{new Date(application.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                ))}
                {(!dashboardData?.recentApplications || dashboardData.recentApplications.length === 0) && (
                  <p className="text-gray-500 text-center py-4">No recent applications</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {dashboardData?.recentApplications?.map((application) => (
                  <div key={application._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{application.job.title}</p>
                      <p className="text-sm text-gray-600">{application.job.company.name}</p>
                      <p className="text-xs text-gray-500">{new Date(application.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                ))}
                {(!dashboardData?.recentApplications || dashboardData.recentApplications.length === 0) && (
                  <p className="text-gray-500 text-center py-4">No recent applications</p>
                )}
              </div>
            )}
          </div>

          {/* Recent Jobs (for job seekers) or Job Performance (for employers) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {user?.userType === 'employer' ? 'Job Performance' : 'Recommended Jobs'}
            </h2>
            {user?.userType === 'employer' ? (
              <div className="space-y-4">
                {dashboardData?.jobPerformance?.map((job) => (
                  <div key={job._id} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-gray-900">{job.title}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        job.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {job.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Views</p>
                        <p className="font-medium">{job.views || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Applications</p>
                        <p className="font-medium">{job.applications || 0}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {(!dashboardData?.jobPerformance || dashboardData.jobPerformance.length === 0) && (
                  <p className="text-gray-500 text-center py-4">No jobs posted yet</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {dashboardData?.recommendedJobs?.map((job) => (
                  <div key={job._id} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{job.title}</p>
                        <p className="text-sm text-gray-600">{job.company.name}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        job.type === 'full-time' ? 'bg-primary-100 text-primary-800' :
                        job.type === 'part-time' ? 'bg-green-100 text-green-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {job.type.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {job.location.city}, {job.location.state}
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-3 w-3 mr-1" />
                        ${(job.salary.min / 1000).toFixed(0)}k - ${(job.salary.max / 1000).toFixed(0)}k
                      </div>
                    </div>
                  </div>
                ))}
                {(!dashboardData?.recommendedJobs || dashboardData.recommendedJobs.length === 0) && (
                  <p className="text-gray-500 text-center py-4">No recommended jobs</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
