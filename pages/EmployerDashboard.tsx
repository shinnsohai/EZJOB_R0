import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Job, WorkerProfile, EmployerProfile } from '../types';
import { generateJobWithAI, generateApplicants, generateRankedWorkersForJob, searchWorkers } from '../services/geminiService';
import Spinner from '../components/Spinner';
import { countries, Country } from '../data/countries';

type View = 'DASHBOARD' | 'NEW_JOB' | 'EDIT_JOB' | 'APPLICANTS' | 'SEARCH_WORKERS_FOR_JOB';
type JobStatus = 'Active' | 'On Hold' | 'Closed';

const SearchWorkersPanel: React.FC = () => {
    const [filters, setFilters] = useState({ skill: '', experience: '', country: '' });
    const [results, setResults] = useState<WorkerProfile[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [invitedWorkers, setInvitedWorkers] = useState<Set<string>>(new Set());

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSearching(true);
        setResults([]);
        const searchResults = await searchWorkers({
            skill: filters.skill,
            experience: parseInt(filters.experience, 10) || 0,
            country: filters.country
        });
        setResults(searchResults);
        setIsSearching(false);
    };
    
    const handleInvite = (workerId: string) => {
        setInvitedWorkers(prev => new Set(prev).add(workerId));
        // In a real app, this would trigger an API call
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Enhanced Worker Search</h2>
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-6">
                <div className="md:col-span-1">
                    <label htmlFor="skill" className="block text-sm font-medium text-gray-700">Trade / Skill</label>
                    <input type="text" name="skill" id="skill" value={filters.skill} onChange={handleFilterChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500" placeholder="e.g., Welder" />
                </div>
                <div className="md:col-span-1">
                    <label htmlFor="experience" className="block text-sm font-medium text-gray-700">Min. Experience (Years)</label>
                    <input type="number" name="experience" id="experience" value={filters.experience} onChange={handleFilterChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500" placeholder="e.g., 5" />
                </div>
                 <div className="md:col-span-1">
                    <label htmlFor="country" className="block text-sm font-medium text-gray-700">Country of Origin</label>
                    <select name="country" id="country" value={filters.country} onChange={handleFilterChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500">
                        <option value="">Any</option>
                        {countries.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                <button type="submit" disabled={isSearching} className="w-full bg-emerald-600 text-white font-bold py-2 px-4 rounded-md shadow-sm hover:bg-emerald-700 disabled:bg-emerald-300">
                    {isSearching ? <Spinner size="sm" /> : 'Search'}
                </button>
            </form>
             {isSearching ? (
                 <div className="text-center py-10"><Spinner size="lg" /><p className="mt-2 text-gray-500">Our AI is finding talent for you...</p></div>
             ) : (
                <div className="space-y-4">
                    {results.length > 0 ? (
                        results.map(worker => (
                             <div key={worker.id} className="bg-gray-50 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900">{worker.full_name}</h3>
                                    <p className="text-sm text-emerald-600 font-semibold">{worker.trade_or_skill} - {worker.experience_years} years</p>
                                    <p className="text-xs text-gray-500 mt-1">From: {worker.country_of_origin}</p>
                                    <p className="text-sm text-gray-600 mt-2">{worker.summary}</p>
                                </div>
                                <button
                                    onClick={() => handleInvite(worker.id)}
                                    disabled={invitedWorkers.has(worker.id)}
                                    className="mt-4 sm:mt-0 sm:ml-4 bg-emerald-100 text-emerald-800 text-sm font-bold py-2 px-4 rounded-md hover:bg-emerald-200 transition-colors disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed flex-shrink-0"
                                >
                                    {invitedWorkers.has(worker.id) ? 'Invited' : 'Invite'}
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-6">No workers found matching your criteria. Try broadening your search.</p>
                    )}
                </div>
            )}
        </div>
    );
};

const EmployerDashboard: React.FC = () => {
    const [view, setView] = useState<View>('DASHBOARD');
    const [jobs, setJobs] = useState<Job[]>([]);
    const [workers, setWorkers] = useState<WorkerProfile[]>([]);
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // New state for tabs and profile
    const [activeTab, setActiveTab] = useState<'jobs' | 'profile' | 'search'>('jobs');
    const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    
    // Country Dropdown State
    const [country, setCountry] = useState('United States');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleCreateJob = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new FormData(e.currentTarget);
        const title = formData.get('title') as string;
        const company = employerProfile?.company_name || 'My Company';
        const location = formData.get('location') as string;
        const salary_min = parseInt(formData.get('salary_min') as string, 10);
        const salary_max = parseInt(formData.get('salary_max') as string, 10);

        const aiDetails = await generateJobWithAI(title, company);

        const newJob: Job = {
            id: crypto.randomUUID(),
            employer_id: 'mock-employer-id',
            employer_name: company,
            title,
            description: aiDetails.description || 'AI generation failed.',
            required_skills: aiDetails.required_skills || [],
            status: 'Active',
            location,
            country,
            salary_min,
            salary_max
        };
        setJobs(prev => [...prev, newJob]);
        setIsLoading(false);
        setView('DASHBOARD');
    };

    const handleUpdateJob = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedJob) return;

        const formData = new FormData(e.currentTarget);
        const updatedJob: Job = {
            ...selectedJob,
            title: formData.get('title') as string,
            location: formData.get('location') as string,
            country: country, // Assumes country state is updated for the form
            salary_min: parseInt(formData.get('salary_min') as string, 10),
            salary_max: parseInt(formData.get('salary_max') as string, 10),
            description: formData.get('description') as string,
            required_skills: (formData.get('required_skills') as string).split(',').map(s => s.trim()).filter(Boolean),
        };

        setJobs(prevJobs => prevJobs.map(job => (job.id === selectedJob.id ? updatedJob : job)));
        setView('DASHBOARD');
        setSelectedJob(null);
    };

    const handleStartEdit = (job: Job) => {
        setSelectedJob(job);
        setCountry(job.country); // Set country for the dropdown in edit form
        setView('EDIT_JOB');
    };

    const fetchAndShowApplicants = useCallback(async (job: Job) => {
        setIsLoading(true);
        setView('APPLICANTS');
        setSelectedJob(job);
        const fetchedApplicants = await generateApplicants(job.title, job.country);
        setWorkers(fetchedApplicants);
        setIsLoading(false);
    }, []);

    const searchAndRankWorkersForJob = useCallback(async (job: Job) => {
        setIsLoading(true);
        setView('SEARCH_WORKERS_FOR_JOB');
        setSelectedJob(job);
        const rankedWorkers = await generateRankedWorkersForJob(job.title, job.country);
        setWorkers(rankedWorkers);
        setIsLoading(false);
    }, []);

    const handleStatusChange = (jobId: string, newStatus: JobStatus) => {
        setJobs(prevJobs =>
            prevJobs.map(job =>
                job.id === jobId ? { ...job, status: newStatus } : job
            )
        );
    };

    const handleDeleteJob = (jobId: string) => {
        if (window.confirm('Are you sure you want to permanently delete this job posting? This action cannot be undone.')) {
            setJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
        }
    };
    
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const yearFoundedValue = formData.get('year_founded') as string;

        const newProfile: EmployerProfile = {
            id: employerProfile?.id || crypto.randomUUID(),
            user_id: 'mock-employer-id',
            company_name: formData.get('company_name') as string,
            description: formData.get('description') as string,
            website_url: formData.get('website_url') as string,
            phone: formData.get('phone') as string,
            industry: formData.get('industry') as string,
            company_size: formData.get('company_size') as string,
            year_founded: yearFoundedValue ? parseInt(yearFoundedValue, 10) : undefined,
            company_logo_url: logoPreview ?? undefined,
        };
        setEmployerProfile(newProfile);
        setIsEditingProfile(false);
    };
    
    const CountryDropdown = () => {
        const filteredCountries = countries.filter(
            c =>
                c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.dial_code.includes(searchTerm)
        );

        const handleCountrySelect = (c: Country) => {
            setCountry(c.name);
            setIsDropdownOpen(false);
            setSearchTerm('');
        };

        return (
             <div className="relative" ref={dropdownRef}>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700">Country</label>
                <button 
                    type="button" 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 bg-white text-left"
                >
                   <span className="flex justify-between items-center">
                        <span>{country}</span>
                        <span>&#9662;</span>
                   </span>
                </button>
                {isDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg max-h-60 overflow-y-auto">
                        <div className="p-2">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                        <ul>
                            {filteredCountries.map(c => (
                                <li key={c.code}>
                                    <button 
                                        type="button"
                                        onClick={() => handleCountrySelect(c)}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    >
                                        {c.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        )
    }

    const JobStatusBadge: React.FC<{ status: JobStatus }> = ({ status }) => {
        const baseClasses = "px-2 inline-flex text-xs leading-5 font-semibold rounded-full";
        const statusClasses = {
            Active: "bg-green-100 text-green-800",
            'On Hold': "bg-yellow-100 text-yellow-800",
            Closed: "bg-gray-100 text-gray-800",
        };
        return <span className={`${baseClasses} ${statusClasses[status]}`}>{status}</span>;
    };
    
    const JobStatusControl: React.FC<{ job: Job }> = ({ job }) => {
        const buttonClasses = "text-xs font-medium py-1 px-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
        const activeClasses = "bg-green-200 text-green-900 hover:bg-green-300";
        const onHoldClasses = "bg-yellow-200 text-yellow-900 hover:bg-yellow-300";
        const closedClasses = "bg-gray-200 text-gray-900 hover:bg-gray-300";

        return (
            <div className="flex items-center gap-2">
                <button onClick={() => handleStatusChange(job.id, 'Active')} disabled={job.status === 'Active'} className={`${buttonClasses} ${activeClasses}`}>Active</button>
                <button onClick={() => handleStatusChange(job.id, 'On Hold')} disabled={job.status === 'On Hold'} className={`${buttonClasses} ${onHoldClasses}`}>On Hold</button>
                <button onClick={() => handleStatusChange(job.id, 'Closed')} disabled={job.status === 'Closed'} className={`${buttonClasses} ${closedClasses}`}>Close</button>
            </div>
        )
    };

    const renderJobsList = () => (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">My Job Postings</h2>
            {jobs.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-lg">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No jobs posted</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by posting a new job.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {jobs.map(job => (
                        <div key={job.id} className="bg-gray-50 p-4 rounded-lg ">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                <div className="mb-4 sm:mb-0">
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
                                        <JobStatusBadge status={job.status} />
                                    </div>
                                    <p className="text-sm text-gray-500">{job.employer_name} &middot; {job.location}, {job.country}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <button onClick={() => fetchAndShowApplicants(job)} className="bg-emerald-100 text-emerald-800 text-sm font-bold py-2 px-3 rounded-md hover:bg-emerald-200 transition-colors">View Applicants</button>
                                    <button onClick={() => searchAndRankWorkersForJob(job)} className="bg-gray-100 text-gray-800 text-sm font-bold py-2 px-3 rounded-md hover:bg-gray-200 transition-colors">Search Workers</button>
                                </div>
                            </div>
                             <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                 <JobStatusControl job={job} />
                                 <div className="flex items-center gap-2">
                                     <button onClick={() => handleStartEdit(job)} className="text-sm font-medium text-emerald-600 hover:text-emerald-500">Edit</button>
                                     <button onClick={() => handleDeleteJob(job.id)} className="text-sm font-medium text-red-600 hover:text-red-500">Delete</button>
                                 </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
    
    const renderProfileContent = () => {
        if (isEditingProfile) {
            return (
                <div className="bg-white p-8 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{employerProfile ? 'Edit' : 'Create'} Company Profile</h2>
                    <form onSubmit={handleSaveProfile} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Company Logo</label>
                                <div className="mt-1 flex items-center space-x-4">
                                    <span className="inline-block h-16 w-16 rounded-md overflow-hidden bg-gray-100">
                                        {logoPreview ? (
                                            <img className="h-full w-full object-contain" src={logoPreview} alt="Logo preview" />
                                        ) : (
                                            <svg className="h-full w-full text-gray-300 p-1" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"></path><path d="M14.14 11.86l-3 3.87-2.14-2.58-3 3.87H18z"></path>
                                            </svg>
                                        )}
                                    </span>
                                    <label htmlFor="logo_upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                                        <span>Change</span>
                                        <input id="logo_upload" name="logo_upload" type="file" className="sr-only" accept="image/*" onChange={handleLogoChange} />
                                    </label>
                                </div>
                            </div>
                            <div className="md:col-span-1"></div> {/* Spacer */}
                            <div>
                                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">Company Name</label>
                                <input type="text" name="company_name" id="company_name" defaultValue={employerProfile?.company_name} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"/>
                            </div>
                             <div>
                                <label htmlFor="website_url" className="block text-sm font-medium text-gray-700">Website URL</label>
                                <input type="url" name="website_url" id="website_url" defaultValue={employerProfile?.website_url} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm" placeholder="https://example.com"/>
                            </div>
                             <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone</label>
                                <input type="tel" name="phone" id="phone" defaultValue={employerProfile?.phone} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm" placeholder="+1 (555) 123-4567"/>
                            </div>
                             <div>
                                <label htmlFor="industry" className="block text-sm font-medium text-gray-700">Industry</label>
                                <input type="text" name="industry" id="industry" defaultValue={employerProfile?.industry} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm" placeholder="e.g., Construction"/>
                            </div>
                             <div>
                                <label htmlFor="company_size" className="block text-sm font-medium text-gray-700">Company Size</label>
                                <select name="company_size" id="company_size" defaultValue={employerProfile?.company_size || ''} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm">
                                    <option value="">Select a size</option>
                                    <option value="1-10 employees">1-10 employees</option>
                                    <option value="11-50 employees">11-50 employees</option>
                                    <option value="51-200 employees">51-200 employees</option>
                                    <option value="201-500 employees">201-500 employees</option>
                                    <option value="501+ employees">501+ employees</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="year_founded" className="block text-sm font-medium text-gray-700">Year Founded</label>
                                <input type="number" name="year_founded" id="year_founded" defaultValue={employerProfile?.year_founded} min="1800" max={new Date().getFullYear()} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm" placeholder="e.g., 2010"/>
                            </div>
                        </div>
                         <div className="col-span-1 md:col-span-2">
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Company Description</label>
                            <textarea name="description" id="description" rows={4} defaultValue={employerProfile?.description} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm" placeholder="Tell us about your company..."></textarea>
                        </div>
                        <div className="flex justify-end gap-4">
                            <button type="button" onClick={() => setIsEditingProfile(false)} className="bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300">Cancel</button>
                            <button type="submit" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-emerald-700">Save Profile</button>
                        </div>
                    </form>
                </div>
            );
        }

        if (employerProfile) {
            return (
                <div className="bg-white p-8 rounded-lg shadow-lg">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center space-x-4">
                             <span className="inline-block h-20 w-20 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                                {employerProfile.company_logo_url ? (
                                    <img className="h-full w-full object-contain" src={employerProfile.company_logo_url} alt="Company Logo" />
                                ) : (
                                    <svg className="h-full w-full text-gray-300 p-2" fill="currentColor" viewBox="0 0 24 24">
                                       <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"></path><path d="M14.14 11.86l-3 3.87-2.14-2.58-3 3.87H18z"></path>
                                    </svg>
                                )}
                            </span>
                             <div>
                                <h2 className="text-3xl font-bold text-gray-900">{employerProfile.company_name}</h2>
                             </div>
                        </div>
                        <button onClick={() => {
                            setLogoPreview(employerProfile.company_logo_url || null);
                            setIsEditingProfile(true);
                        }} className="text-sm font-medium text-emerald-600 hover:text-emerald-500 self-start mt-2">Edit Profile</button>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">About Us</h3>
                        <p className="mt-2 text-gray-600 whitespace-pre-wrap">{employerProfile.description || 'No description provided.'}</p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
                         {employerProfile.website_url && (
                            <div className="bg-gray-50 p-4 rounded-md">
                                <p className="text-sm text-gray-500">Website</p>
                                <a href={employerProfile.website_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-lg text-emerald-600 hover:underline break-words">{employerProfile.website_url}</a>
                            </div>
                        )}
                        {employerProfile.phone && (
                            <div className="bg-gray-50 p-4 rounded-md">
                                <p className="text-sm text-gray-500">Phone</p>
                                <p className="font-semibold text-lg">{employerProfile.phone}</p>
                            </div>
                        )}
                        {employerProfile.industry && (
                            <div className="bg-gray-50 p-4 rounded-md">
                                <p className="text-sm text-gray-500">Industry</p>
                                <p className="font-semibold text-lg">{employerProfile.industry}</p>
                            </div>
                        )}
                        {employerProfile.company_size && (
                            <div className="bg-gray-50 p-4 rounded-md">
                                <p className="text-sm text-gray-500">Company Size</p>
                                <p className="font-semibold text-lg">{employerProfile.company_size}</p>
                            </div>
                        )}
                        {employerProfile.year_founded && (
                            <div className="bg-gray-50 p-4 rounded-md">
                                <p className="text-sm text-gray-500">Year Founded</p>
                                <p className="font-semibold text-lg">{employerProfile.year_founded}</p>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return (
             <div className="text-center bg-white p-10 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-800">Set Up Your Company Profile</h2>
                <p className="mt-2 text-gray-600">Add your company details to attract the best talent.</p>
                <button onClick={() => {
                    setLogoPreview(null);
                    setIsEditingProfile(true);
                }} className="mt-6 bg-emerald-600 text-white font-bold py-2 px-6 rounded-lg shadow-md hover:bg-emerald-700 transition-colors">
                    Create Profile
                </button>
            </div>
        );
    };

    const renderContent = () => {
        switch (view) {
            case 'NEW_JOB':
            case 'EDIT_JOB':
                const isEditing = view === 'EDIT_JOB';
                if (isEditing && !selectedJob) {
                    // Should not happen, but as a safeguard
                    setView('DASHBOARD');
                    return null;
                }
                return (
                    <div>
                        <button onClick={() => setView('DASHBOARD')} className="mb-6 text-sm font-medium text-emerald-600 hover:text-emerald-500">&larr; Back to Dashboard</button>
                        <div className="bg-white p-8 rounded-lg shadow-lg">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">{isEditing ? 'Edit Job Posting' : 'Create a New Job Posting'}</h2>
                            <form onSubmit={isEditing ? handleUpdateJob : handleCreateJob} className="space-y-6">
                                <div>
                                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Job Title</label>
                                    <input type="text" name="title" id="title" required defaultValue={isEditing ? selectedJob?.title : ''} placeholder="e.g., Senior Plumber" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"/>
                                </div>
                                <div>
                                    <label htmlFor="location" className="block text-sm font-medium text-gray-700">Work Location</label>
                                    <input type="text" name="location" id="location" required defaultValue={isEditing ? selectedJob?.location : ''} placeholder="e.g., San Francisco, CA" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"/>
                                </div>
                                <CountryDropdown />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="salary_min" className="block text-sm font-medium text-gray-700">Minimum Salary (Annual)</label>
                                        <input type="number" name="salary_min" id="salary_min" required defaultValue={isEditing ? selectedJob?.salary_min : ''} placeholder="e.g., 50000" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"/>
                                    </div>
                                    <div>
                                        <label htmlFor="salary_max" className="block text-sm font-medium text-gray-700">Maximum Salary (Annual)</label>
                                        <input type="number" name="salary_max" id="salary_max" required defaultValue={isEditing ? selectedJob?.salary_max : ''} placeholder="e.g., 70000" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"/>
                                    </div>
                                </div>
                                {isEditing ? (
                                    <>
                                        <div>
                                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Job Description</label>
                                            <textarea name="description" id="description" rows={5} defaultValue={selectedJob?.description} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"></textarea>
                                        </div>
                                        <div>
                                            <label htmlFor="required_skills" className="block text-sm font-medium text-gray-700">Required Skills (comma-separated)</label>
                                            <input type="text" name="required_skills" id="required_skills" defaultValue={selectedJob?.required_skills.join(', ')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"/>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-sm text-gray-500">Our AI will generate a detailed description and required skills based on your job title.</p>
                                )}
                                <div className="flex justify-end">
                                    <button type="submit" disabled={isLoading} className="w-full sm:w-auto bg-emerald-600 text-white font-bold py-2 px-6 rounded-lg shadow-md hover:bg-emerald-700 transition-colors disabled:bg-emerald-300">
                                        {isLoading ? <Spinner size="sm" /> : (isEditing ? 'Save Changes' : 'Create Job with AI')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                );
            case 'APPLICANTS':
                 return (
                    <div>
                        <button onClick={() => { setView('DASHBOARD'); setWorkers([]); }} className="mb-6 text-sm font-medium text-emerald-600 hover:text-emerald-500">&larr; Back to Dashboard</button>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Applicants for {selectedJob?.title}</h2>
                        {isLoading ? (
                            <div className="text-center py-10"><Spinner size="lg" /><p className="mt-2 text-gray-500">Finding applicants...</p></div>
                        ) : workers.length === 0 ? (<p className="text-gray-500">No applicants found for this job.</p>) : (
                            <div>
                                <div className="space-y-4">
                                    {workers.map(app => (
                                        <div key={app.id} className="bg-white p-4 rounded-lg shadow-md">
                                            <div className="flex items-start">
                                                <div className="ml-4 flex-grow">
                                                     <h3 className="font-bold text-lg">{app.full_name}</h3>
                                                     <p className="text-sm text-emerald-600 font-semibold">{app.trade_or_skill} - {app.experience_years} years total</p>
                                                     <p className="text-xs text-gray-500 mt-1">{app.summary}</p>
                                                     <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                                        <div className="flex items-center">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 9a9 9 0 019-9" /></svg>
                                                            <span className="ml-1.5">From: <span className="font-semibold text-gray-800">{app.country_of_origin}</span></span>
                                                        </div>
                                                        <div className="flex items-center">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                                            <span className="ml-1.5"><span className="font-semibold text-gray-800">{app.experience_in_country} years</span> exp. in {selectedJob?.country}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex justify-end gap-2 mt-3">
                                                 <button onClick={() => alert(`Shortlisted ${app.full_name}`)} className="bg-emerald-100 text-emerald-800 text-xs font-bold py-1 px-3 rounded-md hover:bg-emerald-200">Shortlist</button>
                                                 <button onClick={() => alert(`Rejected ${app.full_name}`)} className="bg-red-100 text-red-800 text-xs font-bold py-1 px-3 rounded-md hover:bg-red-200">Reject</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 'SEARCH_WORKERS_FOR_JOB':
                 return (
                    <div>
                        <button onClick={() => { setView('DASHBOARD'); setWorkers([]); }} className="mb-6 text-sm font-medium text-emerald-600 hover:text-emerald-500">&larr; Back to Dashboard</button>
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">Search for Workers</h2>
                        <p className="text-gray-600 mb-4">AI-powered search for: <span className="font-semibold">{selectedJob?.title}</span></p>

                         {isLoading ? (
                            <div className="text-center py-10"><Spinner size="lg" /><p className="mt-2 text-gray-500">Our AI is searching and ranking candidates...</p></div>
                        ) : workers.length === 0 ? (<p className="text-gray-500">Our AI couldn't find any matching workers at this time.</p>) : (
                            <div>
                                <div className="space-y-4">
                                    {workers.map(worker => (
                                        <div key={worker.id} className="bg-white p-4 rounded-lg shadow-md flex items-start">
                                            <div className="flex-grow">
                                                <h3 className="font-bold text-lg">{worker.full_name}</h3>
                                                <p className="text-sm text-emerald-600 font-semibold">{worker.trade_or_skill} - {worker.experience_years} years total</p>
                                                <p className="text-xs text-gray-500 mt-1">{worker.summary}</p>
                                                <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                                    <div className="flex items-center">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 9a9 9 0 019-9" /></svg>
                                                        <span className="ml-1.5">From: <span className="font-semibold text-gray-800">{worker.country_of_origin}</span></span>
                                                    </div>
                                                    <div className="flex items-center">
                                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                                        <span className="ml-1.5"><span className="font-semibold text-gray-800">{worker.experience_in_country} years</span> exp. in {selectedJob?.country}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-center justify-center ml-4 px-4">
                                                <span className="text-xs text-gray-500">Match Score</span>
                                                <span className="text-2xl font-bold text-emerald-600">{worker.composite_score}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                         )}
                    </div>
                );
            case 'DASHBOARD':
            default:
                return (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
                            <button onClick={() => setView('NEW_JOB')} className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:bg-emerald-700 transition-colors">
                                + Post New Job
                            </button>
                        </div>
                        
                        <div className="mb-6 border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                                <button
                                    onClick={() => setActiveTab('jobs')}
                                    className={`${activeTab === 'jobs' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    My Job Postings
                                </button>
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`${activeTab === 'profile' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    Company Profile
                                </button>
                                <button
                                    onClick={() => setActiveTab('search')}
                                    className={`${activeTab === 'search' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    Search Workers
                                </button>
                            </nav>
                        </div>

                        {activeTab === 'jobs' && renderJobsList()}
                        {activeTab === 'profile' && renderProfileContent()}
                        {activeTab === 'search' && <SearchWorkersPanel />}
                    </div>
                );
        }
    };

    return <>{renderContent()}</>;
};

export default EmployerDashboard;