import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../contexts/SiteContentContext';

const Footer: React.FC = () => {
    const { quickLinks, siteAssets } = useSiteContent();

    return (
        <footer className="bg-slate-800 text-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Column 1: Logo and About */}
                    <div className="md:col-span-1">
                        <div className="flex items-center space-x-2 mb-4">
                           {siteAssets.logoUrl ? (
                                <img src={siteAssets.logoUrl} alt="EZJOB Logo" className="h-8 w-auto" />
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            )}
                            <span className="text-2xl font-bold">EZJOB</span>
                        </div>
                        <p className="text-sm text-slate-400">The smartest way to connect skilled workers with employers.</p>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2 text-sm text-slate-300">
                             {quickLinks.map(link => (
                                <li key={link.id}>
                                    <Link to={link.url} className="hover:text-emerald-400">{link.text}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 3: Legal */}
                    <div>
                        <h3 className="font-semibold mb-4">Legal</h3>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li><Link to="/privacy" className="hover:text-emerald-400">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="hover:text-emerald-400">Terms of Service</Link></li>
                        </ul>
                    </div>

                    {/* Column 4: Newsletter & Social */}
                    <div>
                        <h3 className="font-semibold mb-4">Stay Updated</h3>
                        <form className="flex">
                            <input type="email" placeholder="Your email" className="w-full px-3 py-2 text-sm text-slate-900 rounded-l-md focus:outline-none" />
                            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-r-md font-semibold">
                                &rarr;
                            </button>
                        </form>
                        <div className="flex space-x-4 mt-4">
                           {/* Add social icons here */}
                        </div>
                    </div>
                </div>

                <div className="mt-8 border-t border-slate-700 pt-6 text-center text-sm text-slate-400">
                    &copy; {new Date().getFullYear()} EZJOB. All rights reserved.
                    <Link to="/admin/login" className="ml-4 hover:text-emerald-400 transition-colors">Admin Login</Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;