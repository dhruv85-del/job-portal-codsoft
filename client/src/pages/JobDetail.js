import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  DollarSign, 
  Building, 
  Calendar,
  Users,
  Globe,
  Mail,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [isApplying, setIsApplying] = useState(false);

  const { data: job, isLoading, error } = useQuery(
    ['job', id],
    async () => {
      const response = await api.get(`/api/jobs/${id}`);
      return response.data.job;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const applyMutation = useMutation(
    async (applicationData) => {
      const response = await api.post('/api/applications', applicationData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Application submitted successfully!');
        queryClient.invalidateQueries(['job', id]);
        setIsApplying(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit application');
        setIsApplying(false);
      },
    }
  );

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }

    if (user.userType === 'employer') {
      toast.error('Employers cannot apply to jobs');
      return;
    }

    setIsApplying(true);
    applyMutation.mutate({
      jobId: id,
      coverLetter: 'I am interested in this position and would like to apply.',
    });
  };

  const getExperienceColor = (experience) => {
    const colors = {
      entry: 'bg-green-100 text-green-800',
      junior: 'bg-blue-100 text-blue-800',
      mid: 'bg-yellow-100 text-yellow-800',
      senior: 'bg-orange-100 text-orange-800',
      executive: 'bg-purple-100 text-purple-800',
    };
    return colors[experience] || 'bg-gray-100 text-gray-800';
  };

  const getJobTypeColor = (type) => {
    const colors = {
      'full-time': 'bg-primary-100 text-primary-800',
      'part-time': 'bg-green-100 text-green-800',
      'contract': 'bg-yellow-100 text-yellow-800',
      'internship': 'bg-blue-100 text-blue-800',
      'freelance': 'bg-purple-100 text-purple-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error loading job</h2>
          <p className="text-gray-600 mb-4">The job you're looking for could not be found.</p>
          <Link to="/jobs" className="btn-primary">
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Job not found</h2>
          <p className="text-gray-600 mb-4">This job may have been removed or is no longer available.</p>
          <Link to="/jobs" className="btn-primary">
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const hasApplied = job.applications?.some(app => app.applicant === user?._id);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/jobs"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
                <div className="flex items-center text-gray-600 mb-4">
                  <Building className="h-5 w-5 mr-2" />
                  <span className="font-medium">{job.company.name}</span>
                  {job.company.website && (
                    <>
                      <span className="mx-2">•</span>
                      <a
                        href={job.company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 flex items-center"
                      >
                        <Globe className="h-4 w-4 mr-1" />
                        Website
                      </a>
                    </>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {job.location.city}, {job.location.state} {job.location.country}
                    {job.location.remote && <span className="ml-1">(Remote)</span>}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(job.type)}`}>
                      {job.type.charAt(0).toUpperCase() + job.type.slice(1).replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getExperienceColor(job.experience)}`}>
                      {job.experience.charAt(0).toUpperCase() + job.experience.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-1" />
                    {formatSalary(job.salary.min, job.salary.max, job.salary.currency, job.salary.period)}
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <div className="ml-6">
                {hasApplied ? (
                  <div className="flex items-center text-green-600 bg-green-50 px-4 py-2 rounded-lg">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Applied
                  </div>
                ) : (
                  <button
                    onClick={handleApply}
                    disabled={isApplying || user?.userType === 'employer'}
                    className="btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isApplying ? 'Applying...' : 'Apply Now'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Description */}
                <section className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
                  </div>
                </section>

                {/* Requirements */}
                {job.requirements && job.requirements.length > 0 && (
                  <section className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Requirements</h2>
                    <ul className="space-y-2">
                      {job.requirements.map((req, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-primary-500 mr-2 mt-1">•</span>
                          <span className="text-gray-700">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Responsibilities */}
                {job.responsibilities && job.responsibilities.length > 0 && (
                  <section className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Responsibilities</h2>
                    <ul className="space-y-2">
                      {job.responsibilities.map((resp, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-primary-500 mr-2 mt-1">•</span>
                          <span className="text-gray-700">{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Benefits */}
                {job.benefits && job.benefits.length > 0 && (
                  <section className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Benefits</h2>
                    <ul className="space-y-2">
                      {job.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-2 mt-1">✓</span>
                          <span className="text-gray-700">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Overview</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Industry</label>
                      <p className="text-gray-900">{job.industry}</p>
                    </div>
                    
                    {job.department && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Department</label>
                        <p className="text-gray-900">{job.department}</p>
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-gray-600">Experience Level</label>
                      <p className="text-gray-900 capitalize">{job.experience}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Job Type</label>
                      <p className="text-gray-900 capitalize">{job.type.replace('-', ' ')}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Salary Range</label>
                      <p className="text-gray-900">{formatSalary(job.salary.min, job.salary.max, job.salary.currency, job.salary.period)}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Location</label>
                      <p className="text-gray-900">
                        {job.location.city}, {job.location.state} {job.location.country}
                        {job.location.remote && <span className="block text-sm text-gray-600">Remote work available</span>}
                      </p>
                    </div>

                    {job.applicationDeadline && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Application Deadline</label>
                        <p className="text-gray-900">{new Date(job.applicationDeadline).toLocaleDateString()}</p>
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-gray-600">Posted</label>
                      <p className="text-gray-900">{new Date(job.createdAt).toLocaleDateString()}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Views</label>
                      <p className="text-gray-900">{job.views || 0}</p>
                    </div>
                  </div>

                  {/* Skills */}
                  {job.skills && job.skills.length > 0 && (
                    <div className="mt-6">
                      <label className="text-sm font-medium text-gray-600 mb-2 block">Required Skills</label>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
