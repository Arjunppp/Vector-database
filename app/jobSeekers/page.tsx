'use client';

import { useState, useEffect } from 'react';

interface Jobseeker {
  id: number;
  jobseeker_name: string;
  mobile_number: string;
  created_at: string;
}

interface JobMatch {
  id: number;
  job_name: string;
  company_name: string;
  job_details: any;
  similarity: number;
}

export default function JobseekersPage() {
  const [jobseekers, setJobseekers] = useState<Jobseeker[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showMatchesModal, setShowMatchesModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [jobMatches, setJobMatches] = useState<JobMatch[]>([]);
  const [selectedJobseeker, setSelectedJobseeker] = useState<{ name: string; mobile: string } | null>(null);
  const [formData, setFormData] = useState({
    jobseeker_name: '',
    mobile_number: '',
    email: '',
    jobseeker_data: ''
  });

  useEffect(() => {
    fetchJobseekers();
  }, []);

  const fetchJobseekers = async () => {
    try {
      const response = await fetch('/api/jobSeekers/list');
      const data = await response.json();
      if (data.jobseekers) {
        setJobseekers(data.jobseekers);
      }
    } catch (error) {
      console.error('Error fetching jobseekers:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/jobSeekers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        alert('Jobseeker added successfully!');
        setShowModal(false);
        setFormData({
          jobseeker_name: '',
          mobile_number: '',
          email: '',
          jobseeker_data: ''
        });
        fetchJobseekers();
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to add jobseeker');
    } finally {
      setLoading(false);
    }
  };

  const handleFindJobs = async (jobseekerId: number) => {
    setMatchesLoading(true);
    try {
      const response = await fetch(`/api/jobSeekers/${jobseekerId}/matches`);
      const data = await response.json();

      if (data.matches) {
        setJobMatches(data.matches);
        setSelectedJobseeker(data.jobseeker);
        setShowMatchesModal(true);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Error finding job matches:', error);
      alert('Failed to find job matches');
    } finally {
      setMatchesLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Job Seekers</h1>
            <p className="text-slate-600">Manage and match candidates with opportunities</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
          >
            + Add Job Seeker
          </button>
        </div>

        {/* Jobseekers Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-slate-900 to-slate-800">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                    Mobile Number
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                    Date Added
                  </th>
                  <th className="px-8 py-4 text-center text-xs font-semibold text-white uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {jobseekers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        </div>
                        <p className="text-slate-500 font-medium">No job seekers found</p>
                        <p className="text-slate-400 text-sm">Add your first job seeker to get started</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  jobseekers.map((jobseeker) => (
                    <tr key={jobseeker.id} className="hover:bg-slate-50 transition-colors duration-150">
                      <td className="px-8 py-5 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{jobseeker.jobseeker_name}</p>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                          {jobseeker.mobile_number}
                        </span>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <p className="text-slate-600 text-sm">{new Date(jobseeker.created_at).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}</p>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleFindJobs(jobseeker.id)}
                          disabled={matchesLoading}
                          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold px-4 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 disabled:cursor-not-allowed"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          {matchesLoading ? 'Searching...' : 'Find Jobs'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Jobseeker Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Add Job Seeker</h2>
                <p className="text-slate-600 text-sm mt-1">Create a new job seeker profile</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="jobseeker_name"
                  value={formData.jobseeker_name}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="mobile_number"
                  value={formData.mobile_number}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Job Seeker Profile
                </label>
                <textarea
                  name="jobseeker_data"
                  value={formData.jobseeker_data}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Skills: Java, React, Node.js&#10;Experience: 5 years&#10;Education: B.Tech Computer Science"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 transition-all duration-200 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:cursor-not-allowed"
                >
                  {loading ? 'Adding...' : 'Add Job Seeker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Job Matches Modal */}
      {showMatchesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 w-full max-w-5xl max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">Perfect Job Matches</h2>
                {selectedJobseeker && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {selectedJobseeker.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{selectedJobseeker.name}</p>
                      <p className="text-sm text-slate-600">{selectedJobseeker.mobile}</p>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={() => setShowMatchesModal(false)}
                className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            {jobMatches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-slate-600 font-medium text-lg">No matches found</p>
                <p className="text-slate-400 text-sm">There are currently no suitable job opportunities</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {jobMatches.map((match, index) => (
                  <div key={match.id} className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-6 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                          #{index + 1}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{match.job_name}</h3>
                          <p className="text-slate-600 font-medium">{match.company_name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                          {(match.similarity * 100).toFixed(1)}%
                        </p>
                        <p className="text-xs text-slate-600 mt-1">Match Score</p>
                      </div>
                    </div>
                    
                    <div className="w-full bg-slate-300 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${match.similarity * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setShowMatchesModal(false)}
                className="px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              >
                Close Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
