import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Search, 
  Briefcase, 
  Building, 
  Users, 
  TrendingUp, 
  Shield,
  ArrowRight,
  MapPin,
  Clock,
  DollarSign
} from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/JobCard';

const Home = () => {
  const { data: featuredJobs, isLoading } = useQuery(
    'featuredJobs',
    async () => {
      const response = await api.get('/api/jobs/featured');
      return response.data.jobs;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const stats = [
    { icon: Briefcase, label: 'Active Jobs', value: '1,234+' },
    { icon: Building, label: 'Companies', value: '500+' },
    { icon: Users, label: 'Job Seekers', value: '10,000+' },
    { icon: TrendingUp, label: 'Success Rate', value: '95%' },
  ];

  const features = [
    {
      icon: Search,
      title: 'Advanced Search',
      description: 'Find jobs that match your skills and preferences with our powerful search filters.'
    },
    {
      icon: Shield,
      title: 'Secure Applications',
      description: 'Your personal information is protected with industry-standard security measures.'
    },
    {
      icon: Clock,
      title: 'Real-time Updates',
      description: 'Get instant notifications about application status and new opportunities.'
    },
    {
      icon: Users,
      title: 'Direct Communication',
      description: 'Connect directly with employers and streamline the hiring process.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Your Dream Job
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Connect with top companies and opportunities. Whether you're looking for your next career move or hiring talent, we've got you covered.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                to="/jobs"
                className="btn-lg bg-white text-primary-600 hover:bg-gray-100 font-semibold"
              >
                <Search className="w-5 h-5 mr-2" />
                Browse Jobs
              </Link>
              <Link
                to="/register"
                className="btn-lg bg-primary-700 text-white hover:bg-primary-800 font-semibold"
              >
                <Users className="w-5 h-5 mr-2" />
                Join Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Jobs
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover exciting opportunities from top companies. These featured positions are handpicked for their quality and potential.
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {featuredJobs?.slice(0, 6).map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          <div className="text-center">
            <Link
              to="/jobs"
              className="btn-primary btn-lg inline-flex items-center"
            >
              View All Jobs
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Job Board?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide the tools and platform you need to succeed in your career or hiring journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                      <Icon className="w-8 h-8 text-primary-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            Join thousands of professionals and companies who trust Job Board for their career and hiring needs.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="btn-lg bg-white text-primary-600 hover:bg-gray-100 font-semibold"
            >
              Create Account
            </Link>
            <Link
              to="/jobs"
              className="btn-lg bg-primary-700 text-white hover:bg-primary-800 font-semibold"
            >
              Explore Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
