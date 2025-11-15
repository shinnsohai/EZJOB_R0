
import React, { useState } from 'react';
import type { WorkerProfile } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { countries } from '../data/countries';

const WorkerDashboard: React.FC = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState<WorkerProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [cvFileName, setCvFileName] = useState<string>('');


    const handleStartEditing = () => {
        setPhotoPreview(profile?.photo_url || null);
        setCvFileName(profile?.cv_url ? 'Current CV Uploaded' : '');
        setIsEditing(true);
    };
    
    const handleCancelEditing = () => {
        setPhotoPreview(null);
        setCvFile(null);
        setCvFileName('');
        setIsEditing(false);
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setCvFile(file);
            setCvFileName(file.name);
        }
    };

    const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        
        const newProfile: WorkerProfile = {
            id: profile?.id || crypto.randomUUID(),
            user_id: user!.id,
            full_name: formData.get('full_name') as string,
            trade_or_skill: formData.get('trade_or_skill') as string,
            experience_years: parseInt(formData.get('experience_years') as string, 10),
            summary: "Experienced professional with a proven track record.", // Placeholder
            country_of_origin: formData.get('country_of_origin') as string,
            experience_in_country: parseInt(formData.get('experience_in_country') as string, 10),
            photo_url: photoPreview ?? undefined,
            cv_url: cvFile ? URL.createObjectURL(cvFile) : profile?.cv_url,
        };
        setProfile(newProfile);
        setIsEditing(false);
        setCvFile(null);
        setCvFileName('');
    };

    if (!profile && !isEditing) {
        return (
            <div className="text-center bg-white p-10 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-800">Welcome to Your Dashboard!</h2>
                <p className="mt-2 text-gray-600">Create your "Skill Passport" to start applying for jobs.</p>
                <button onClick={handleStartEditing} className="mt-6 bg-emerald-600 text-white font-bold py-2 px-6 rounded-lg shadow-md hover:bg-emerald-700 transition-colors">
                    Create Your Profile
                </button>
            </div>
        );
    }

    if (isEditing) {
        return (
            <div className="bg-white p-8 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{profile ? 'Edit' : 'Create'} Your Profile</h2>
                <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Profile Photo</label>
                        <div className="mt-1 flex items-center space-x-4">
                            <span className="inline-block h-16 w-16 rounded-full overflow-hidden bg-gray-100">
                                {photoPreview ? (
                                    <img className="h-full w-full object-cover" src={photoPreview} alt="Profile preview" />
                                ) : (
                                    <svg className="h-full w-full text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M24 20.993V24H0v-2.993A1 1 0 001 19.542V19.542h22v1.451zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" />
                                    </svg>
                                )}
                            </span>
                            <label htmlFor="photo_upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                                <span>Change</span>
                                <input id="photo_upload" name="photo_upload" type="file" className="sr-only" accept="image/*" onChange={handlePhotoChange} />
                            </label>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" name="full_name" id="full_name" defaultValue={profile?.full_name} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"/>
                    </div>
                    <div>
                        <label htmlFor="trade_or_skill" className="block text-sm font-medium text-gray-700">Primary Trade or Skill</label>
                        <input type="text" name="trade_or_skill" id="trade_or_skill" defaultValue={profile?.trade_or_skill} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"/>
                    </div>
                     <div>
                        <label htmlFor="experience_years" className="block text-sm font-medium text-gray-700">Total Years of Experience</label>
                        <input type="number" name="experience_years" id="experience_years" defaultValue={profile?.experience_years} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"/>
                    </div>
                    <div>
                        <label htmlFor="country_of_origin" className="block text-sm font-medium text-gray-700">Country of Origin</label>
                        <select name="country_of_origin" id="country_of_origin" defaultValue={profile?.country_of_origin || ''} required className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm">
                            <option value="" disabled>Select a country</option>
                            {countries.map(country => (
                                <option key={country.code} value={country.name}>{country.name}</option>
                            ))}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="experience_in_country" className="block text-sm font-medium text-gray-700">Years of Experience in Current Country</label>
                        <input type="number" name="experience_in_country" id="experience_in_country" defaultValue={profile?.experience_in_country} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"/>
                    </div>
                     <div>
                        <label htmlFor="cv_upload" className="block text-sm font-medium text-gray-700">Upload CV (Optional)</label>
                        <input type="file" name="cv_upload" id="cv_upload" onChange={handleCvChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"/>
                         {cvFileName && <p className="text-xs text-gray-500 mt-1">Selected: {cvFileName}</p>}
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={handleCancelEditing} className="bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-emerald-700">Save Profile</button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center space-x-4">
                    <span className="inline-block h-20 w-20 rounded-full overflow-hidden bg-gray-100">
                        {profile?.photo_url ? (
                            <img className="h-full w-full object-cover" src={profile.photo_url} alt="Profile" />
                        ) : (
                            <svg className="h-full w-full text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 20.993V24H0v-2.993A1 1 0 001 19.542V19.542h22v1.451zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" />
                            </svg>
                        )}
                    </span>
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">{profile?.full_name}</h2>
                        <p className="text-lg text-gray-600">My Skill Passport</p>
                    </div>
                </div>
                 <button onClick={handleStartEditing} className="text-sm font-medium text-emerald-600 hover:text-emerald-500 self-start mt-2">Edit Profile</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm text-gray-500">Trade/Skill</p>
                    <p className="font-semibold text-lg">{profile?.trade_or_skill}</p>
                </div>
                 <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm text-gray-500">Total Experience</p>
                    <p className="font-semibold text-lg">{profile?.experience_years} years</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm text-gray-500">Country of Origin</p>
                    <p className="font-semibold text-lg">{profile?.country_of_origin}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm text-gray-500">Experience in Current Country</p>
                    <p className="font-semibold text-lg">{profile?.experience_in_country} years</p>
                </div>
                 {profile?.cv_url && (
                    <div className="md:col-span-2 bg-gray-50 p-4 rounded-md flex justify-between items-center">
                        <p className="font-semibold">My Curriculum Vitae (CV)</p>
                        <a href={profile.cv_url} target="_blank" rel="noopener noreferrer" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:bg-emerald-700 transition-colors">
                            Download CV
                        </a>
                    </div>
                )}
            </div>
             <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">My Applications</h3>
                <div className="text-center py-10 border-2 border-dashed border-gray-300 rounded-lg">
                    <p className="text-gray-500">You haven't applied to any jobs yet.</p>
                </div>
            </div>
        </div>
    );
};

export default WorkerDashboard;
