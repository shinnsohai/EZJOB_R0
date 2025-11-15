
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { WorkerProfile, EmployerProfile, BlogPost } from '../types';
import { useSiteContent } from '../contexts/SiteContentContext';
import type { HomepageContent, SiteAssets, Testimonial, FAQ, AboutPageContent, ContactPageContent, CareersPageContent } from '../contexts/SiteContentContext';


type AdminView = 'DASHBOARD' | 'FRONTPAGE_CONTENT' | 'QUICK_LINKS' | 'LEGAL_PAGES' | 'SITE_ASSETS' | 'WORKER_MANAGEMENT' | 'EMPLOYER_MANAGEMENT' | 'BLOG_MANAGEMENT';
type ModalMode = 'CREATE' | 'EDIT' | 'VIEW';

// Mock initial data for the CMS
const initialWorkers: WorkerProfile[] = [
    { id: 'w1', user_id: 'u1', full_name: 'John Doe', trade_or_skill: 'Electrician', experience_years: 10, country_of_origin: 'Philippines', experience_in_country: 5, status: 'Active', summary: 'Licensed Master Electrician with 10 years of experience in commercial and residential projects.', photo_url: '', cv_url: '' },
    { id: 'w2', user_id: 'u2', full_name: 'Raj Patel', trade_or_skill: 'Plumber', experience_years: 8, country_of_origin: 'India', experience_in_country: 3, status: 'Active', summary: 'Certified plumber specializing in industrial piping and water treatment systems.', photo_url: '', cv_url: '' },
    { id: 'w3', user_id: 'u3', full_name: 'Boon Siong', trade_or_skill: 'Welder', experience_years: 15, country_of_origin: 'Malaysia', experience_in_country: 10, status: 'Suspended', summary: 'Expert TIG and MIG welder with certifications for high-pressure vessel fabrication.', photo_url: '', cv_url: '' },
];

const initialEmployers: EmployerProfile[] = [
    { id: 'e1', user_id: 'u4', company_name: 'BuildFast Construction', industry: 'Construction', status: 'Active', phone: '+65 6234 5678', website_url: 'https://buildfast.com', company_size: '51-200 employees', year_founded: 2005, description: 'Leading construction firm in the region.' },
    { id: 'e2', user_id: 'u5', company_name: 'SG Pipes & Co.', industry: 'Plumbing', status: 'Active', phone: '+65 6876 5432', website_url: 'https://sgpipes.com', company_size: '11-50 employees', year_founded: 2012, description: 'Your trusted partner for all plumbing solutions.'},
    { id: 'e3', user_id: 'u6', company_name: 'Lion City Electricians', industry: 'Electrical Services', status: 'Suspended', phone: '+65 6111 2222', website_url: 'https://lioncityelectric.com', company_size: '11-50 employees', year_founded: 2018, description: 'Powering Singapore with reliable electrical services.' },
];

const SiteAssetsManager: React.FC = () => {
    const { siteAssets, updateSiteAssets } = useSiteContent();
    const [tempAssets, setTempAssets] = useState<SiteAssets>(siteAssets);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, files } = e.target;
        if (files && files[0]) {
            const fileUrl = URL.createObjectURL(files[0]);
            setTempAssets(prev => ({ ...prev, [name]: fileUrl }));
        }
    };
    
    const handleSave = () => {
        updateSiteAssets(tempAssets);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6">Manage Site Assets</h2>
            <div className="space-y-6">
                <div>
                    <label className="block text-lg font-medium text-gray-700">Company Logo</label>
                    <div className="mt-2 flex items-center gap-4">
                        {tempAssets.logoUrl && <img src={tempAssets.logoUrl} alt="Logo Preview" className="h-12 w-auto border p-1 rounded-md" />}
                        <input type="file" name="logoUrl" onChange={handleFileChange} accept="image/*" className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"/>
                    </div>
                </div>
                 <div>
                    <label className="block text-lg font-medium text-gray-700">Homepage Hero Background</label>
                    <div className="mt-2 flex items-center gap-4">
                        {tempAssets.heroBackgroundUrl && <img src={tempAssets.heroBackgroundUrl} alt="Background Preview" className="h-20 w-auto object-cover border p-1 rounded-md" />}
                        <input type="file" name="heroBackgroundUrl" onChange={handleFileChange} accept="image/*" className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"/>
                    </div>
                </div>
            </div>
             <div className="mt-6 flex justify-end items-center gap-4">
                {showSuccess && <span className="text-green-600 text-sm">Assets saved successfully!</span>}
                <button onClick={handleSave} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700">
                    Save Assets
                </button>
            </div>
        </div>
    );
};

const FrontpageContentManager: React.FC = () => {
    const { homepageContent, updateHomepageContent } = useSiteContent();
    const [tempContent, setTempContent] = useState<HomepageContent>(homepageContent);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleHeroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTempContent(prev => ({ ...prev, hero: { ...prev.hero, [e.target.name]: e.target.value } }));
    };

    const handleListChange = (list: 'testimonials' | 'faqs', index: number, field: string, value: string) => {
        const newList = [...tempContent[list]];
        newList[index] = { ...newList[index], [field]: value };
        setTempContent(prev => ({ ...prev, [list]: newList }));
    };

    const addListItem = (list: 'testimonials' | 'faqs') => {
        const newItem = list === 'testimonials'
            ? { id: crypto.randomUUID(), quote: '', author: '' }
            : { id: crypto.randomUUID(), q: '', a: '' };
        setTempContent(prev => ({ ...prev, [list]: [...prev[list], newItem] }));
    };

    const removeListItem = (list: 'testimonials' | 'faqs', id: string) => {
        setTempContent(prev => ({ ...prev, [list]: prev[list].filter(item => item.id !== id) }));
    };
    
    const handleSave = () => {
        updateHomepageContent(tempContent);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6">Manage Frontpage Content</h2>
            
            {/* Hero Section */}
            <div className="p-4 border rounded-lg mb-6">
                <h3 className="text-xl font-semibold mb-4">Hero Section</h3>
                <div className="space-y-4">
                    <input type="text" name="headline" value={tempContent.hero.headline} onChange={handleHeroChange} className="w-full p-2 border rounded" placeholder="Headline" />
                    <input type="text" name="subheadline" value={tempContent.hero.subheadline} onChange={handleHeroChange} className="w-full p-2 border rounded" placeholder="Subheadline" />
                </div>
            </div>
            
            {/* Testimonials Section */}
            <div className="p-4 border rounded-lg mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">Testimonials</h3>
                    <button onClick={() => addListItem('testimonials')} className="bg-blue-500 text-white font-bold py-1 px-3 rounded-md text-sm">+ Add</button>
                </div>
                <div className="space-y-4">
                    {tempContent.testimonials.map((item, index) => (
                        <div key={item.id} className="flex items-start gap-2 p-2 border rounded bg-slate-50">
                            <div className="flex-grow space-y-2">
                                <textarea value={item.quote} onChange={e => handleListChange('testimonials', index, 'quote', e.target.value)} className="w-full p-2 border rounded" rows={2} placeholder="Quote"></textarea>
                                <input type="text" value={item.author} onChange={e => handleListChange('testimonials', index, 'author', e.target.value)} className="w-full p-2 border rounded" placeholder="Author" />
                            </div>
                            <button onClick={() => removeListItem('testimonials', item.id)} className="text-red-500 font-bold p-2">&times;</button>
                        </div>
                    ))}
                </div>
            </div>
            
            {/* FAQs Section */}
             <div className="p-4 border rounded-lg mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">FAQs</h3>
                    <button onClick={() => addListItem('faqs')} className="bg-blue-500 text-white font-bold py-1 px-3 rounded-md text-sm">+ Add</button>
                </div>
                <div className="space-y-4">
                    {tempContent.faqs.map((item, index) => (
                        <div key={item.id} className="flex items-start gap-2 p-2 border rounded bg-slate-50">
                            <div className="flex-grow space-y-2">
                                <input type="text" value={item.q} onChange={e => handleListChange('faqs', index, 'q', e.target.value)} className="w-full p-2 border rounded" placeholder="Question" />
                                <textarea value={item.a} onChange={e => handleListChange('faqs', index, 'a', e.target.value)} className="w-full p-2 border rounded" rows={2} placeholder="Answer"></textarea>
                            </div>
                            <button onClick={() => removeListItem('faqs', item.id)} className="text-red-500 font-bold p-2">&times;</button>
                        </div>
                    ))}
                </div>
            </div>

             <div className="mt-6 flex justify-end items-center gap-4">
                {showSuccess && <span className="text-green-600 text-sm">Content saved successfully!</span>}
                <button onClick={handleSave} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700">
                    Save All Content
                </button>
            </div>
        </div>
    );
};

// Fix: Extracted stateful logic into its own component to prevent conditional hook calls.
const LegalPagesManager: React.FC<{
    initialContent: { privacyPolicy: string; termsOfService: string; };
    onSave: (newContent: { privacyPolicy: string; termsOfService: string; }) => void;
}> = ({ initialContent, onSave }) => {
    const [tempContent, setTempContent] = useState(initialContent);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSave = () => {
        onSave(tempContent);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6">Edit Legal Pages</h2>
            <div className="space-y-6">
                <div>
                    <label htmlFor="privacyPolicy" className="block text-lg font-medium text-gray-700">Privacy Policy</label>
                    <textarea
                        id="privacyPolicy"
                        rows={10}
                        value={tempContent.privacyPolicy}
                        onChange={(e) => setTempContent({ ...tempContent, privacyPolicy: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                </div>
                <div>
                    <label htmlFor="termsOfService" className="block text-lg font-medium text-gray-700">Terms of Service</label>
                    <textarea
                        id="termsOfService"
                        rows={10}
                        value={tempContent.termsOfService}
                        onChange={(e) => setTempContent({ ...tempContent, termsOfService: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                </div>
            </div>
            <div className="mt-6 flex justify-end items-center gap-4">
                {showSuccess && <span className="text-green-600 text-sm">Changes saved successfully!</span>}
                <button onClick={handleSave} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700">
                    Save Changes
                </button>
            </div>
        </div>
    );
};

const QuickLinksAndPagesManager: React.FC = () => {
    const { 
        quickLinks, 
        updateQuickLinks,
        aboutPageContent,
        contactPageContent,
        careersPageContent,
        updateAboutPageContent,
        updateContactPageContent,
        updateCareersPageContent,
    } = useSiteContent();
    const [activeTab, setActiveTab] = useState<'links' | 'content'>('links');
    
    // State for Link Manager
    const [tempLinks, setTempLinks] = useState(quickLinks);
    
    // State for Content Manager
    const [selectedPage, setSelectedPage] = useState<'about' | 'contact' | 'careers'>('about');
    const [tempAbout, setTempAbout] = useState(aboutPageContent);
    const [tempContact, setTempContact] = useState(contactPageContent);
    const [tempCareers, setTempCareers] = useState(careersPageContent);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSaveLinks = () => {
        const validLinks = tempLinks.filter(link => link.text && link.url);
        updateQuickLinks(validLinks);
        setTempLinks(validLinks);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };
    
    const handleSaveContent = () => {
        switch (selectedPage) {
            case 'about':
                updateAboutPageContent(tempAbout);
                break;
            case 'contact':
                updateContactPageContent(tempContact);
                break;
            case 'careers':
                updateCareersPageContent(tempCareers);
                break;
        }
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const renderContentEditor = () => {
        switch (selectedPage) {
            case 'about':
                return (
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold mb-4">Editing: About Us Page</h3>
                        <input type="text" value={tempAbout.title} onChange={e => setTempAbout({...tempAbout, title: e.target.value})} className="w-full p-2 border rounded" placeholder="Page Title" />
                        <textarea value={tempAbout.paragraph1} onChange={e => setTempAbout({...tempAbout, paragraph1: e.target.value})} className="w-full p-2 border rounded" rows={4} placeholder="Paragraph 1"></textarea>
                        <textarea value={tempAbout.paragraph2} onChange={e => setTempAbout({...tempAbout, paragraph2: e.target.value})} className="w-full p-2 border rounded" rows={2} placeholder="Paragraph 2"></textarea>
                        <textarea value={tempAbout.paragraph3} onChange={e => setTempAbout({...tempAbout, paragraph3: e.target.value})} className="w-full p-2 border rounded" rows={4} placeholder="Paragraph 3"></textarea>
                        <textarea value={tempAbout.paragraph4} onChange={e => setTempAbout({...tempAbout, paragraph4: e.target.value})} className="w-full p-2 border rounded" rows={4} placeholder="Paragraph 4"></textarea>
                    </div>
                );
            case 'contact':
                return (
                     <div className="space-y-4">
                        <h3 className="text-xl font-semibold mb-4">Editing: Contact Page</h3>
                        <input type="text" value={tempContact.title} onChange={e => setTempContact({...tempContact, title: e.target.value})} className="w-full p-2 border rounded" placeholder="Page Title" />
                        <textarea value={tempContact.intro} onChange={e => setTempContact({...tempContact, intro: e.target.value})} className="w-full p-2 border rounded" rows={3} placeholder="Intro Paragraph"></textarea>
                        <input type="email" value={tempContact.email} onChange={e => setTempContact({...tempContact, email: e.target.value})} className="w-full p-2 border rounded" placeholder="Contact Email" />
                        <input type="text" value={tempContact.phone} onChange={e => setTempContact({...tempContact, phone: e.target.value})} className="w-full p-2 border rounded" placeholder="Contact Phone" />
                        <input type="text" value={tempContact.addressLine1} onChange={e => setTempContact({...tempContact, addressLine1: e.target.value})} className="w-full p-2 border rounded" placeholder="Address Line 1" />
                        <input type="text" value={tempContact.addressLine2} onChange={e => setTempContact({...tempContact, addressLine2: e.target.value})} className="w-full p-2 border rounded" placeholder="Address Line 2" />
                    </div>
                );
            case 'careers':
                 return (
                     <div className="space-y-4">
                        <h3 className="text-xl font-semibold mb-4">Editing: Careers Page</h3>
                        <input type="text" value={tempCareers.title} onChange={e => setTempCareers({...tempCareers, title: e.target.value})} className="w-full p-2 border rounded" placeholder="Page Title" />
                        <textarea value={tempCareers.intro} onChange={e => setTempCareers({...tempCareers, intro: e.target.value})} className="w-full p-2 border rounded" rows={3} placeholder="Intro Paragraph"></textarea>
                        <input type="text" value={tempCareers.openRolesTitle} onChange={e => setTempCareers({...tempCareers, openRolesTitle: e.target.value})} className="w-full p-2 border rounded" placeholder="Open Roles Title" />
                        <textarea value={tempCareers.openRolesText} onChange={e => setTempCareers({...tempCareers, openRolesText: e.target.value})} className="w-full p-2 border rounded" rows={2} placeholder="Open Roles Text"></textarea>
                        <input type="email" value={tempCareers.resumeEmail} onChange={e => setTempCareers({...tempCareers, resumeEmail: e.target.value})} className="w-full p-2 border rounded" placeholder="Resume Submission Email" />
                    </div>
                );
            default:
                return null;
        }
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Quick Links & Pages Manager</h2>
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('links')} className={`${activeTab === 'links' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Manage Links
                    </button>
                    <button onClick={() => setActiveTab('content')} className={`${activeTab === 'content' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Manage Page Content
                    </button>
                </nav>
            </div>

            <div className="pt-6">
                {activeTab === 'links' && (
                    <div>
                         <div className="space-y-4">
                            {tempLinks.map(link => (
                                <div key={link.id} className="flex items-center gap-4 p-2 border rounded-md">
                                    <input type="text" placeholder="Link Text" value={link.text} onChange={e => setTempLinks(tempLinks.map(l => l.id === link.id ? { ...l, text: e.target.value } : l))} className="flex-1 px-3 py-2 border border-gray-300 rounded-md"/>
                                    <input type="text" placeholder="URL (e.g., /about)" value={link.url} onChange={e => setTempLinks(tempLinks.map(l => l.id === link.id ? { ...l, url: e.target.value } : l))} className="flex-1 px-3 py-2 border border-gray-300 rounded-md"/>
                                    <button onClick={() => setTempLinks(tempLinks.filter(l => l.id !== link.id))} className="text-red-500 hover:text-red-700 font-bold p-2">&times;</button>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 flex justify-between items-center">
                            <button onClick={() => setTempLinks([...tempLinks, { id: crypto.randomUUID(), text: '', url: '' }])} className="bg-blue-500 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600">+ Add New Link</button>
                             <div className="flex items-center gap-4">
                                {showSuccess && activeTab === 'links' && <span className="text-green-600 text-sm">Links saved successfully!</span>}
                                <button onClick={handleSaveLinks} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700">Save Links</button>
                            </div>
                        </div>
                    </div>
                )}
                {activeTab === 'content' && (
                    <div>
                        <div className="mb-4">
                            <label htmlFor="page-select" className="block text-sm font-medium text-gray-700">Select a page to edit:</label>
                            <select id="page-select" value={selectedPage} onChange={e => setSelectedPage(e.target.value as any)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-md">
                                <option value="about">About Us</option>
                                <option value="contact">Contact</option>
                                <option value="careers">Careers</option>
                            </select>
                        </div>
                        <div className="p-4 border rounded-md bg-slate-50">
                            {renderContentEditor()}
                        </div>
                         <div className="mt-6 flex justify-end items-center gap-4">
                                {showSuccess && activeTab === 'content' && <span className="text-green-600 text-sm">Page content saved!</span>}
                                <button onClick={handleSaveContent} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700">Save Page Content</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [view, setView] = useState<AdminView>('DASHBOARD');
    const [workers, setWorkers] = useState<WorkerProfile[]>(initialWorkers);
    const [employers, setEmployers] = useState<EmployerProfile[]>(initialEmployers);
    
    // Use global state for quick links, legal pages and blog posts
    const { 
        legalPagesContent, 
        blogPosts,
        updateLegalPagesContent,
        updateBlogPosts
    } = useSiteContent();
    
    // User management state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<ModalMode>('VIEW');
    const [currentUser, setCurrentUser] = useState<WorkerProfile | EmployerProfile | BlogPost | null>(null);
    const [userType, setUserType] = useState<'worker' | 'employer' | 'blog' | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleLogout = () => {
        sessionStorage.removeItem('isAdmin');
        navigate('/admin/login');
    };
    
    const openModal = (mode: ModalMode, user: WorkerProfile | EmployerProfile | BlogPost | null, type: 'worker' | 'employer' | 'blog') => {
        setModalMode(mode);
        setCurrentUser(user);
        setUserType(type);
        setIsModalOpen(true);
    };

    const handleUserSearch = (e: React.ChangeEvent<HTMLInputElement>, type: 'worker' | 'employer' | 'blog') => {
        const term = e.target.value.toLowerCase();
        setSearchTerm(term);
        if (type === 'worker') {
            setWorkers(initialWorkers.filter(w => w.full_name.toLowerCase().includes(term) || w.trade_or_skill.toLowerCase().includes(term)));
        } else if (type === 'employer') {
            setEmployers(initialEmployers.filter(e => e.company_name.toLowerCase().includes(term) || (e.industry && e.industry.toLowerCase().includes(term))));
        } else {
            // Blog search logic can be added here
        }
    };
    
    // Fix: Replaced the handleSave implementation with a more type-safe version.
    // This ensures that new and updated objects correctly conform to their respective types,
    // resolving the type conflict with the 'status' property.
    const handleSave = (data: Partial<WorkerProfile & EmployerProfile & BlogPost>) => {
        if (userType === 'worker') {
            const user = data as Partial<WorkerProfile>;
            if (modalMode === 'CREATE') {
                const newWorker: WorkerProfile = {
                    id: crypto.randomUUID(),
                    user_id: crypto.randomUUID(),
                    full_name: user.full_name || '',
                    trade_or_skill: user.trade_or_skill || '',
                    experience_years: Number(user.experience_years) || 0,
                    summary: user.summary,
                    country_of_origin: user.country_of_origin || '',
                    experience_in_country: Number(user.experience_in_country) || 0,
                    photo_url: user.photo_url,
                    cv_url: user.cv_url,
                    status: 'Active',
                };
                setWorkers(prev => [...prev, newWorker]);
            } else {
                setWorkers(prev => prev.map((w) => {
                    if (w.id === user.id) {
                        const updatedWorker: WorkerProfile = {
                            ...w,
                            ...user,
                            status: user.status as 'Active' | 'Suspended' | undefined,
                        };
                        return updatedWorker;
                    }
                    return w;
                }));
            }
        } else if (userType === 'employer') {
            const user = data as Partial<EmployerProfile>;
            if (modalMode === 'CREATE') {
                const newEmployer: EmployerProfile = {
                    id: crypto.randomUUID(),
                    user_id: crypto.randomUUID(),
                    company_name: user.company_name || '',
                    description: user.description,
                    website_url: user.website_url,
                    phone: user.phone,
                    industry: user.industry,
                    company_size: user.company_size,
                    year_founded: user.year_founded ? Number(user.year_founded) : undefined,
                    company_logo_url: user.company_logo_url,
                    status: 'Active',
                };
                setEmployers(prev => [...prev, newEmployer]);
            } else {
                setEmployers(prev => prev.map((e) => {
                    if (e.id === user.id) {
                        const updatedEmployer: EmployerProfile = {
                            ...e,
                            ...user,
                            status: user.status as 'Active' | 'Suspended' | undefined,
                        };
                        return updatedEmployer;
                    }
                    return e;
                }));
            }
        } else if (userType === 'blog') {
            const post = data as Partial<BlogPost>;
            const newPosts =
                modalMode === 'CREATE'
                    ? [...blogPosts, { ...post, id: crypto.randomUUID(), publishDate: new Date().toISOString() } as BlogPost]
                    : blogPosts.map((p) => (p.id === post.id ? ({ ...p, ...post } as BlogPost) : p));
            updateBlogPosts(newPosts);
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id: string, type: 'worker' | 'employer' | 'blog') => {
        if(window.confirm(`Are you sure you want to delete this ${type}? This cannot be undone.`)) {
            if (type === 'worker') {
                setWorkers(prev => prev.filter(w => w.id !== id));
            } else if (type === 'employer') {
                setEmployers(prev => prev.filter(e => e.id !== id));
            } else if (type === 'blog') {
                updateBlogPosts(blogPosts.filter(p => p.id !== id));
            }
        }
    };
    
    const handleUserSuspend = (id: string, type: 'worker' | 'employer') => {
        const action = (user: WorkerProfile | EmployerProfile) => user.status === 'Active' ? 'suspend' : 'reactivate';
        if (type === 'worker') {
             const worker = workers.find(w => w.id === id);
             if (worker && window.confirm(`Are you sure you want to ${action(worker)} ${worker.full_name}?`)) {
                 setWorkers(prev => prev.map(w => w.id === id ? { ...w, status: w.status === 'Active' ? 'Suspended' : 'Active' } : w));
             }
        } else {
            const employer = employers.find(e => e.id === id);
            if (employer && window.confirm(`Are you sure you want to ${action(employer)} ${employer.company_name}?`)) {
                setEmployers(prev => prev.map(e => e.id === id ? { ...e, status: e.status === 'Active' ? 'Suspended' : 'Active' } : e));
            }
        }
    };


    const renderDashboard = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard title="Frontpage Content" description="Manage Hero, Features, Testimonials, etc." icon="🏠" onClick={() => setView('FRONTPAGE_CONTENT')} />
            <DashboardCard title="Site Assets" description="Change background photos and company logos." icon="🖼️" onClick={() => setView('SITE_ASSETS')} />
            <DashboardCard title="Blog Management" description="Create, edit, and manage all blog posts." icon="✍️" onClick={() => setView('BLOG_MANAGEMENT')} />
            <DashboardCard title="Worker Management" description="View and manage all worker profiles." icon="👷" onClick={() => setView('WORKER_MANAGEMENT')} />
            <DashboardCard title="Employer Management" description="View and manage all employer profiles." icon="🏢" onClick={() => setView('EMPLOYER_MANAGEMENT')} />
            <DashboardCard title="Quick Links" description="Edit footer and header navigation links." icon="🔗" onClick={() => setView('QUICK_LINKS')} />
            <DashboardCard title="Legal Pages" description="Update Privacy Policy and Terms of Service." icon="⚖️" onClick={() => setView('LEGAL_PAGES')} />
        </div>
    );
    
    const renderUserManager = (type: 'worker' | 'employer') => {
        const data = type === 'worker' ? workers : employers;
        const title = type === 'worker' ? "Worker Management" : "Employer Management";
        const placeholder = type === 'worker' ? 'Search by name or skill...' : 'Search by company or industry...';

        return (
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{title}</h2>
                    <button onClick={() => openModal('CREATE', null, type)} className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-700">+ Create New</button>
                </div>
                <input
                    type="text"
                    placeholder={placeholder}
                    value={searchTerm}
                    onChange={(e) => handleUserSearch(e, type)}
                    className="w-full mb-4 px-3 py-2 border border-gray-300 rounded-md"
                />
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {type === 'worker' ? 
                                    (<>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skill</th>
                                    </>) : 
                                    (<>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Industry</th>
                                    </>)
                                }
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.map(user => {
                                const isSuspended = user.status === 'Suspended';
                                return (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{'full_name' in user ? user.full_name : user.company_name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{'trade_or_skill' in user ? user.trade_or_skill : user.industry}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isSuspended ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button onClick={() => openModal('VIEW', user, type)} className="text-gray-600 hover:text-gray-900">View</button>
                                        <button onClick={() => openModal('EDIT', user, type)} className="text-emerald-600 hover:text-emerald-900">Edit</button>
                                        <button onClick={() => handleUserSuspend(user.id, type)} className={`${isSuspended ? 'text-green-600 hover:text-green-900' : 'text-yellow-600 hover:text-yellow-900'}`}>{isSuspended ? 'Reactivate' : 'Suspend'}</button>
                                        <button onClick={() => handleDelete(user.id, type)} className="text-red-600 hover:text-red-900">Delete</button>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };
    
    const renderBlogManager = () => {
         return (
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Blog Management</h2>
                    <button onClick={() => openModal('CREATE', null, 'blog')} className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-700">+ Create New Post</button>
                </div>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {blogPosts.map(post => (
                                <tr key={post.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{post.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{post.author}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(post.publishDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button onClick={() => openModal('EDIT', post, 'blog')} className="text-emerald-600 hover:text-emerald-900">Edit</button>
                                        <button onClick={() => handleDelete(post.id, 'blog')} className="text-red-600 hover:text-red-900">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };
    
    const Modal = () => {
        const [formData, setFormData] = useState<Partial<WorkerProfile & EmployerProfile & BlogPost>>(
            currentUser || {}
        );

        if (!isModalOpen) return null;

        const titleText = `${modalMode === 'CREATE' ? 'Create' : modalMode === 'EDIT' ? 'Edit' : 'View'} ${userType === 'worker' ? 'Worker' : userType === 'employer' ? 'Employer' : 'Blog Post'}`;
        const isViewMode = modalMode === 'VIEW';
        
        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
            if (e.target.type === 'file') {
                const files = (e.target as HTMLInputElement).files;
                if (files && files[0]) {
                    const file = files[0];
                    const fileUrl = URL.createObjectURL(file);
                    const name = userType === 'blog' ? 'imageUrl' : e.target.name;
                    setFormData({ ...formData, [name]: fileUrl });
                }
            } else {
                setFormData({ ...formData, [e.target.name]: e.target.value });
            }
        };
        
        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            handleSave(formData);
        }
        
        const FormInput: React.FC<{label: string, name: string, value: string | number | undefined, type?: string, readOnly?: boolean}> = ({ label, name, value, type = "text", readOnly = false }) => (
            <div>
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                {readOnly ? <p className="mt-1 text-gray-800 break-words">{value || '-'}</p> : 
                <input 
                    type={type} 
                    name={name} 
                    defaultValue={value || ''}
                    onChange={handleChange} 
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />}
            </div>
        );

        const FormTextarea: React.FC<{label: string, name: string, value: string | undefined, readOnly?: boolean, rows?: number}> = ({ label, name, value, readOnly = false, rows = 4 }) => (
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                 {readOnly ? <p className="mt-1 text-gray-800 whitespace-pre-wrap">{value || '-'}</p> : 
                <textarea 
                    name={name} 
                    defaultValue={value || ''}
                    onChange={handleChange} 
                    rows={rows}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />}
            </div>
        );

        const FormSelect: React.FC<{label: string, name: string, value: string | undefined, options: string[], readOnly?: boolean}> = ({ label, name, value, options, readOnly = false }) => (
            <div>
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                {readOnly ? <p className="mt-1 text-gray-800">{value || '-'}</p> :
                <select name={name} defaultValue={value || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm">
                    <option value="" disabled>Select...</option>
                    {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>}
            </div>
        );
        
        const FormFileInput: React.FC<{label: string, name: string, value: string | undefined, readOnly?: boolean, accept?: string}> = ({ label, name, value, readOnly, accept }) => {
            const isImage = name.includes('photo') || name.includes('logo') || name.includes('image');
            
            if (readOnly) {
                 return (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{label}</label>
                        <div className="mt-1">
                            {value ? (
                                isImage ? (
                                    <img src={value} alt={label} className="h-20 w-auto object-cover rounded-md border" />
                                ) : (
                                    <a href={value} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">View File</a>
                                )
                            ) : <p className="text-gray-800">-</p>}
                        </div>
                    </div>
                );
            }

            return (
                 <div>
                    <label className="block text-sm font-medium text-gray-700">{label}</label>
                    <div className="mt-1 flex items-center gap-4">
                        {value && isImage && (
                             <img src={value} alt="Preview" className="h-16 w-16 object-cover rounded-md border" />
                        )}
                        <div className="flex-grow">
                             <input type="file" name={name} id={name} onChange={handleChange} accept={accept} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"/>
                             {value && !isImage && <p className="text-xs text-gray-500 mt-1">Current file available</p>}
                        </div>
                    </div>
                </div>
            );
        };

        const renderWorkerFields = () => {
            const data = formData as Partial<WorkerProfile>;
            return (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput label="Full Name" name="full_name" value={data.full_name} readOnly={isViewMode} />
                    <FormInput label="Primary Trade or Skill" name="trade_or_skill" value={data.trade_or_skill} readOnly={isViewMode} />
                    <FormInput label="Total Years of Experience" name="experience_years" value={data.experience_years} type="number" readOnly={isViewMode} />
                    <FormInput label="Country of Origin" name="country_of_origin" value={data.country_of_origin} readOnly={isViewMode} />
                    <FormInput label="Years of Experience in Country" name="experience_in_country" value={data.experience_in_country} type="number" readOnly={isViewMode} />
                    <FormSelect label="Status" name="status" value={data.status} options={['Active', 'Suspended']} readOnly={isViewMode} />
                    <FormFileInput label="Profile Photo" name="photo_url" value={data.photo_url} readOnly={isViewMode} accept="image/*" />
                    <FormFileInput label="CV" name="cv_url" value={data.cv_url} readOnly={isViewMode} accept=".pdf,.doc,.docx" />
                    <FormTextarea label="Summary" name="summary" value={data.summary} readOnly={isViewMode} />
                </div>
            );
        };

        const renderEmployerFields = () => {
             const data = formData as Partial<EmployerProfile>;
             return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormInput label="Company Name" name="company_name" value={data.company_name} readOnly={isViewMode} />
                     <FormInput label="Industry" name="industry" value={data.industry} readOnly={isViewMode} />
                     <FormInput label="Phone" name="phone" value={data.phone} readOnly={isViewMode} />
                     <FormInput label="Website URL" name="website_url" value={data.website_url} readOnly={isViewMode} />
                     <FormSelect label="Company Size" name="company_size" value={data.company_size} options={['1-10 employees', '11-50 employees', '51-200 employees', '201-500 employees', '501+ employees']} readOnly={isViewMode} />
                     <FormInput label="Year Founded" name="year_founded" value={data.year_founded} type="number" readOnly={isViewMode} />
                     <FormSelect label="Status" name="status" value={data.status} options={['Active', 'Suspended']} readOnly={isViewMode} />
                     <FormFileInput label="Company Logo" name="company_logo_url" value={data.company_logo_url} readOnly={isViewMode} accept="image/*" />
                     <FormTextarea label="Company Description" name="description" value={data.description} readOnly={isViewMode} />
                 </div>
             );
        };
        
        const renderBlogFields = () => {
             const data = formData as Partial<BlogPost>;
             return (
                  <div className="grid grid-cols-1 gap-6">
                     <FormInput label="Post Title" name="title" value={data.title} readOnly={isViewMode} />
                     <FormInput label="Author" name="author" value={data.author} readOnly={isViewMode} />
                     <FormFileInput label="Illustration Photo" name="imageUrl" value={data.imageUrl} readOnly={isViewMode} accept="image/*" />
                     <FormTextarea label="Content" name="content" value={data.content} readOnly={isViewMode} rows={12} />
                 </div>
             );
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl max-h-full overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">{titleText}</h2>
                        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-6">
                            {userType === 'worker' && renderWorkerFields()}
                            {userType === 'employer' && renderEmployerFields()}
                            {userType === 'blog' && renderBlogFields()}
                        </div>
                        <div className="mt-8 flex justify-end space-x-4">
                            <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-md hover:bg-gray-300">Close</button>
                            {!isViewMode && <button type="submit" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-700">Save</button>}
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    const renderContent = () => {
        switch(view) {
            case 'FRONTPAGE_CONTENT': return <FrontpageContentManager />;
            case 'SITE_ASSETS': return <SiteAssetsManager />;
            case 'WORKER_MANAGEMENT': return renderUserManager('worker');
            case 'EMPLOYER_MANAGEMENT': return renderUserManager('employer');
            case 'BLOG_MANAGEMENT': return renderBlogManager();
            case 'LEGAL_PAGES': return <LegalPagesManager initialContent={legalPagesContent} onSave={updateLegalPagesContent} />;
            case 'QUICK_LINKS': return <QuickLinksAndPagesManager />;
            case 'DASHBOARD':
            default:
                return renderDashboard();
        }
    }

    return (
        <div className="bg-slate-50 min-h-full">
            <header className="bg-white shadow-sm">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
                    <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="bg-slate-200 text-slate-800 hover:bg-slate-300 px-4 py-2 rounded-md text-sm font-medium"
                    >
                        Logout
                    </button>
                </div>
            </header>
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                 {view !== 'DASHBOARD' && (
                    <button onClick={() => { setView('DASHBOARD'); setSearchTerm(''); }} className="mb-6 text-sm font-medium text-emerald-600 hover:text-emerald-500">
                        &larr; Back to Dashboard
                    </button>
                )}
                {renderContent()}
                <Modal />
            </main>
        </div>
    );
};

const DashboardCard: React.FC<{ title: string; description: string; icon: string; onClick: () => void; }> = ({ title, description, icon, onClick }) => (
    <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col">
        <div className="text-4xl mb-3">{icon}</div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-600 mt-1 flex-grow">{description}</p>
        <button onClick={onClick} className="mt-4 text-sm font-medium text-emerald-600 hover:text-emerald-500 text-left self-start">
            Manage &rarr;
        </button>
    </div>
);


export default AdminDashboard;
