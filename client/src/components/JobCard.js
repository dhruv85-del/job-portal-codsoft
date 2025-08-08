import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Building, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const JobCard = ({ job }) => {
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

  return (
    <div className="card-hover p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {job.employer?.company?.logo ? (
            <img
              src={job.employer.company.logo}
              alt={job.employer.company.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-primary-600" />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900 line-clamp-2">
              {job.title}
            </h3>
            <p className="text-sm text-gray-600">
              {job.employer?.company?.name || job.company?.name}
            </p>
          </div>
        </div>
        
        {job.isFeatured && (
          <span className="badge-warning">
            Featured
          </span>
        )}
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="truncate">
            {job.locationDisplay || `${job.location.city}, ${job.location.country}`}
          </span>
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <DollarSign className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>
            {formatSalary(job.salary.min, job.salary.max, job.salary.currency, job.salary.period)}
          </span>
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="capitalize">{job.type.replace('-', ' ')}</span>
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>
            Posted {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`badge ${getJobTypeColor(job.type)}`}>
          {job.type.replace('-', ' ')}
        </span>
        <span className={`badge ${getExperienceColor(job.experience)}`}>
          {job.experience} level
        </span>
        {job.location.remote && (
          <span className="badge-success">
            Remote
          </span>
        )}
      </div>

      {job.skills && job.skills.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {job.skills.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="text-xs text-gray-500 px-2 py-1">
                +{job.skills.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="text-sm text-gray-500">
          {job.applications || 0} applications
        </div>
        <Link
          to={`/jobs/${job._id}`}
          className="btn-primary btn-sm"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
