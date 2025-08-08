import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Building, 
  MapPin, 
  DollarSign, 
  Calendar,
  Plus,
  X,
  Save
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PostJob = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [requirements, setRequirements] = useState(['']);
  const [responsibilities, setResponsibilities] = useState(['']);
  const [benefits, setBenefits] = useState(['']);
  const [skills, setSkills] = useState(['']);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const jobType = watch('type');

  const postJobMutation = useMutation(
    async (data) => {
      const response = await api.post('/api/jobs', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Job posted successfully!');
        queryClient.invalidateQueries(['jobs']);
        navigate(`/jobs/${data.job._id}`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to post job');
      },
    }
  );

  const addField = (fieldType) => {
    switch (fieldType) {
      case 'requirements':
        setRequirements([...requirements, '']);
        break;
      case 'responsibilities':
        setResponsibilities([...responsibilities, '']);
        break;
      case 'benefits':
        setBenefits([...benefits, '']);
        break;
      case 'skills':
        setSkills([...skills, '']);
        break;
      default:
        break;
    }
  };

  const removeField = (fieldType, index) => {
    switch (fieldType) {
      case 'requirements':
        setRequirements(requirements.filter((_, i) => i !== index));
        break;
      case 'responsibilities':
        setResponsibilities(responsibilities.filter((_, i) => i !== index));
        break;
      case 'benefits':
        setBenefits(benefits.filter((_, i) => i !== index));
        break;
      case 'skills':
        setSkills(skills.filter((_, i) => i !== index));
        break;
      default:
        break;
    }
  };

  const updateField = (fieldType, index, value) => {
    switch (fieldType) {
      case 'requirements':
        const newRequirements = [...requirements];
        newRequirements[index] = value;
        setRequirements(newRequirements);
        break;
      case 'responsibilities':
        const newResponsibilities = [...responsibilities];
        newResponsibilities[index] = value;
        setResponsibilities(newResponsibilities);
        break;
      case 'benefits':
        const newBenefits = [...benefits];
        newBenefits[index] = value;
        setBenefits(newBenefits);
        break;
      case 'skills':
        const newSkills = [...skills];
        newSkills[index] = value;
        setSkills(newSkills);
        break;
      default:
        break;
    }
  };

  const onSubmit = (data) => {
    const jobData = {
      ...data,
      requirements: requirements.filter(req => req.trim() !== ''),
      responsibilities: responsibilities.filter(resp => resp.trim() !== ''),
      benefits: benefits.filter(benefit => benefit.trim() !== ''),
      skills: skills.filter(skill => skill.trim() !== ''),
      salary: {
        min: parseInt(data.salaryMin),
        max: parseInt(data.salaryMax),
        currency: data.currency || 'USD',
        period: data.period || 'yearly',
      },
      location: {
        city: data.city,
        state: data.state,
        country: data.country,
        remote: data.remote || false,
      },
    };

    postJobMutation.mutate(jobData);
  };

  const jobTypes = [
    { value: 'full-time', label: 'Full Time' },
    { value: 'part-time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'freelance', label: 'Freelance' },
  ];

  const experienceLevels = [
    { value: 'entry', label: 'Entry Level' },
    { value: 'junior', label: 'Junior' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior' },
    { value: 'executive', label: 'Executive' },
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Marketing',
    'Sales', 'Engineering', 'Design', 'Customer Service', 'Operations',
    'Human Resources', 'Legal', 'Real Estate', 'Manufacturing', 'Retail',
    'Transportation', 'Media', 'Non-profit', 'Government', 'Other'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Post a New Job</h1>
          <p className="text-gray-600">Create a compelling job posting to attract the best candidates</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-8">
            {/* Basic Information */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    {...register('title', { required: 'Job title is required' })}
                    placeholder="e.g., Senior Software Engineer"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Type *
                  </label>
                  <select
                    {...register('type', { required: 'Job type is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select job type</option>
                    {jobTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  {errors.type && (
                    <p className="text-red-500 text-sm mt-1">{errors.type.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience Level *
                  </label>
                  <select
                    {...register('experience', { required: 'Experience level is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select experience level</option>
                    {experienceLevels.map(level => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                  {errors.experience && (
                    <p className="text-red-500 text-sm mt-1">{errors.experience.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry *
                  </label>
                  <select
                    {...register('industry', { required: 'Industry is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select industry</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                  {errors.industry && (
                    <p className="text-red-500 text-sm mt-1">{errors.industry.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    {...register('department')}
                    placeholder="e.g., Engineering, Marketing"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Location</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    {...register('city', { required: 'City is required' })}
                    placeholder="e.g., San Francisco"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State/Province
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    placeholder="e.g., California"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country *
                  </label>
                  <input
                    type="text"
                    {...register('country', { required: 'Country is required' })}
                    placeholder="e.g., United States"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {errors.country && (
                    <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('remote')}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Remote work available</span>
                </label>
              </div>
            </div>

            {/* Salary */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Salary & Benefits</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Salary *
                  </label>
                  <input
                    type="number"
                    {...register('salaryMin', { 
                      required: 'Minimum salary is required',
                      min: { value: 0, message: 'Salary must be positive' }
                    })}
                    placeholder="50000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {errors.salaryMin && (
                    <p className="text-red-500 text-sm mt-1">{errors.salaryMin.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Salary *
                  </label>
                  <input
                    type="number"
                    {...register('salaryMax', { 
                      required: 'Maximum salary is required',
                      min: { value: 0, message: 'Salary must be positive' }
                    })}
                    placeholder="80000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {errors.salaryMax && (
                    <p className="text-red-500 text-sm mt-1">{errors.salaryMax.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency
                  </label>
                  <select
                    {...register('currency')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Period
                  </label>
                  <select
                    {...register('period')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="yearly">Yearly</option>
                    <option value="monthly">Monthly</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </div>
              </div>

              {/* Benefits */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Benefits
                </label>
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={benefit}
                      onChange={(e) => updateField('benefits', index, e.target.value)}
                      placeholder="e.g., Health insurance, 401k matching"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    {benefits.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeField('benefits', index)}
                        className="px-3 py-2 text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addField('benefits')}
                  className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Benefit
                </button>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  {...register('description', { required: 'Job description is required' })}
                  rows={6}
                  placeholder="Provide a detailed description of the role, responsibilities, and what makes this position exciting..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
                )}
              </div>
            </div>

            {/* Requirements */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Requirements</h2>
              {requirements.map((requirement, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={requirement}
                    onChange={(e) => updateField('requirements', index, e.target.value)}
                    placeholder="e.g., 3+ years of experience with React"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {requirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeField('requirements', index)}
                      className="px-3 py-2 text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addField('requirements')}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add Requirement
              </button>
            </div>

            {/* Responsibilities */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Responsibilities</h2>
              {responsibilities.map((responsibility, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={responsibility}
                    onChange={(e) => updateField('responsibilities', index, e.target.value)}
                    placeholder="e.g., Lead development of new features"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {responsibilities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeField('responsibilities', index)}
                      className="px-3 py-2 text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addField('responsibilities')}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add Responsibility
              </button>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Required Skills</h2>
              {skills.map((skill, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => updateField('skills', index, e.target.value)}
                    placeholder="e.g., JavaScript, React, Node.js"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  {skills.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeField('skills', index)}
                      className="px-3 py-2 text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addField('skills')}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </div>

            {/* Application Deadline */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Application Details</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Deadline
                </label>
                <input
                  type="date"
                  {...register('applicationDeadline')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={postJobMutation.isLoading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {postJobMutation.isLoading ? 'Posting...' : 'Post Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
