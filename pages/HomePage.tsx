
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSiteContent } from '../contexts/SiteContentContext';

// Fix: Added style prop to allow passing inline styles to the section element.
const Section: React.FC<{ children: React.ReactNode; className?: string; id: string; style?: React.CSSProperties }> = ({ children, className = '', id, style }) => (
    <section id={id} className={`py-12 md:py-20 ${className}`} style={style}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {children}
        </div>
    </section>
);

const HeroSection = () => {
    const navigate = useNavigate();
    const { homepageContent, siteAssets } = useSiteContent();
    const heroStyle = siteAssets.heroBackgroundUrl 
        ? { backgroundImage: `url(${siteAssets.heroBackgroundUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } 
        : {};

    return (
        <Section id="hero" className="bg-white text-center" style={heroStyle}>
            <div className={siteAssets.heroBackgroundUrl ? 'bg-black bg-opacity-50 py-10 rounded-lg' : ''}>
                <h1 className={`text-4xl md:text-6xl font-extrabold leading-tight mb-4 ${siteAssets.heroBackgroundUrl ? 'text-white' : 'text-slate-900'}`}>
                   {homepageContent.hero.headline.split('.').map((part, index, arr) => (
                       <React.Fragment key={index}>
                           {part.trim()}
                           {index < arr.length - 2 ? '.' : ''}
                           {index === 0 && <span className="block text-emerald-400">{arr[1].trim()}.</span>}
                       </React.Fragment>
                   )).filter((_, index) => index !== 1)}
                </h1>
                <p className={`max-w-2xl mx-auto text-lg mb-8 ${siteAssets.heroBackgroundUrl ? 'text-slate-200' : 'text-slate-600'}`}>
                    {homepageContent.hero.subheadline}
                </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8">
                <button
                    onClick={() => navigate('/register', { state: { role: 'WORKER' } })}
                    className="w-full sm:w-auto bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-emerald-700 transform hover:-translate-y-1 transition-all duration-300 ease-in-out"
                >
                    I’m a Worker – Find Jobs
                </button>
                <button
                    onClick={() => navigate('/register', { state: { role: 'EMPLOYER' } })}
                    className="w-full sm:w-auto bg-slate-800 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-slate-900 transform hover:-translate-y-1 transition-all duration-300 ease-in-out"
                >
                    I’m an Employer – Post a Job
                </button>
            </div>
        </Section>
    );
};

const HowItWorksSection = () => (
    <Section id="how-it-works" className="bg-slate-50">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Why It's Simpler Than Traditional Job Portals</h2>
        <div className="grid md:grid-cols-2 gap-16">
            <div className="text-center">
                <h3 className="text-2xl font-semibold text-slate-700 mb-6">🧰 For Workers</h3>
                <div className="space-y-4">
                    <p><span className="font-bold text-emerald-600">1. Create your Skill Passport:</span> Showcase your verified skills and experience.</p>
                    <p><span className="font-bold text-emerald-600">2. Get matched instantly:</span> Our AI connects you with the right jobs.</p>
                    <p><span className="font-bold text-emerald-600">3. Apply in one click:</span> No more lengthy application forms.</p>
                </div>
            </div>
            <div className="text-center">
                <h3 className="text-2xl font-semibold text-slate-700 mb-6">🏢 For Employers</h3>
                <div className="space-y-4">
                     <p><span className="font-bold text-slate-800">1. Post a job in seconds:</span> Just enter a title and location.</p>
                     <p><span className="font-bold text-slate-800">2. AI writes your job description:</span> Get a professional, optimized post automatically.</p>
                     <p><span className="font-bold text-slate-800">3. See ranked candidates instantly:</span> Hire the best fit, faster.</p>
                </div>
            </div>
        </div>
    </Section>
);

const FeaturesSection = () => {
    const features = [
        { icon: '🤖', name: 'AI Job Writer' },
        { icon: '🎯', name: 'Smart Matching' },
        { icon: '🧾', name: 'Digital Skill Passport' },
        { icon: '🔐', name: 'Verified Users' },
        { icon: '🌏', name: 'Global Talent Pool' },
        { icon: '📱', name: 'Mobile-Friendly' },
    ];
    return (
        <Section id="features" className="bg-white">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">A Next-Gen Digital Platform</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 text-center">
                {features.map(feature => (
                    <div key={feature.name} className="p-4 bg-slate-100 rounded-lg">
                        <div className="text-4xl mb-2">{feature.icon}</div>
                        <p className="font-semibold">{feature.name}</p>
                    </div>
                ))}
            </div>
        </Section>
    );
};

const TestimonialsSection = () => {
    const { homepageContent } = useSiteContent();
    return (
        <Section id="testimonials" className="bg-slate-50">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Trusted by the Industry</h2>
            <div className="grid md:grid-cols-3 gap-8">
                {homepageContent.testimonials.map((t) => (
                    <div key={t.id} className="bg-white p-6 rounded-lg shadow-md">
                        <p className="text-slate-600 italic">"{t.quote}"</p>
                        <p className="text-right font-semibold text-emerald-600 mt-4">{t.author}</p>
                    </div>
                ))}
            </div>
        </Section>
    );
};

const AiInActionSection = () => {
    const [jobTitle, setJobTitle] = useState('');
    const [generatedJD, setGeneratedJD] = useState('');

    const handleGenerate = () => {
        if (!jobTitle) {
            setGeneratedJD("Please enter a job title to see the AI in action.");
            return;
        }
        setGeneratedJD(`**Job Title: Senior ${jobTitle}**\n\n**Job Description:**\nWe are seeking a highly skilled and experienced Senior ${jobTitle} to join our dynamic team. The ideal candidate will have a proven track record of success in commercial and industrial projects, demonstrating expertise in [core skill 1], [core skill 2], and [core skill 3]. You will be responsible for leading projects, mentoring junior staff, and ensuring all work meets the highest standards of safety and quality.\n\n**Required Skills:**\n- Advanced proficiency in ${jobTitle} techniques\n- Project management and team leadership\n- Strong understanding of safety regulations\n- Excellent problem-solving abilities\n- 5+ years of certified experience`);
    };

    return (
        <Section id="ai-in-action" className="bg-white">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-4">See Our AI Work Its Magic</h2>
             <p className="text-center text-slate-600 mb-8">Enter a job title and see how our AI instantly generates a professional job post.</p>
            <div className="max-w-2xl mx-auto">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={jobTitle}
                        onChange={e => setJobTitle(e.target.value)}
                        placeholder="e.g., Electrician"
                        className="flex-grow px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button onClick={handleGenerate} className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md shadow-sm hover:bg-emerald-700 transition-colors">
                        Generate
                    </button>
                </div>
                {generatedJD && (
                    <div className="mt-6 p-4 border border-gray-200 rounded-md bg-slate-50">
                        <h4 className="font-semibold text-slate-700">AI-Generated Sample:</h4>
                        <pre className="mt-2 text-sm text-slate-600 whitespace-pre-wrap font-sans">{generatedJD}</pre>
                    </div>
                )}
            </div>
        </Section>
    );
};

const MetricsSection = () => (
     <Section id="metrics" className="bg-emerald-600 text-white">
        <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
                <p className="text-4xl font-bold">1,000+</p>
                <p>Jobs Posted in 6 Months</p>
            </div>
            <div>
                <p className="text-4xl font-bold">3 Countries</p>
                <p>Active in SG, MY, and ID</p>
            </div>
            <div>
                <p className="text-4xl font-bold">Powered By</p>
                <p>Google Firebase + Gemini AI</p>
            </div>
        </div>
    </Section>
);

const ComparisonSection = () => (
    <Section id="comparison" className="bg-white">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Why EZJOB is Different</h2>
        <div className="max-w-3xl mx-auto overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr>
                        <th className="py-2 px-4 border-b-2 border-slate-200 font-semibold">Feature</th>
                        <th className="py-2 px-4 border-b-2 border-slate-200 font-semibold text-center text-emerald-600">EZJOB</th>
                        <th className="py-2 px-4 border-b-2 border-slate-200 font-semibold text-center">Generic Job Boards</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="bg-slate-50">
                        <td className="py-2 px-4 border-b border-slate-200">AI-generated job ads</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">✅</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">❌</td>
                    </tr>
                    <tr>
                        <td className="py-2 px-4 border-b border-slate-200">Skill-based matching</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">✅</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">❌</td>
                    </tr>
                    <tr className="bg-slate-50">
                        <td className="py-2 px-4 border-b border-slate-200">Worker verification</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">✅</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">⚠️</td>
                    </tr>
                    <tr>
                        <td className="py-2 px-4 border-b border-slate-200">Free to start</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">✅</td>
                        <td className="py-2 px-4 border-b border-slate-200 text-center text-2xl">❌</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </Section>
);

const MidPageCtaSection = () => {
     const navigate = useNavigate();
    return (
        <Section id="mid-cta" className="bg-slate-800 text-white text-center">
            <h2 className="text-3xl font-bold mb-4">Start hiring or get hired today.</h2>
            <p className="mb-8">No middleman, no delay.</p>
             <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                 <button onClick={() => navigate('/register', { state: { role: 'WORKER' } })} className="w-full sm:w-auto bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-emerald-700">Create Worker Account</button>
                 <button onClick={() => navigate('/register', { state: { role: 'EMPLOYER' } })} className="w-full sm:w-auto bg-white text-slate-800 font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-slate-200">Post a Job</button>
            </div>
        </Section>
    )
};

const FaqSection = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const { homepageContent } = useSiteContent();
    const { faqs } = homepageContent;

    return (
        <Section id="faq" className="bg-white">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Frequently Asked Questions</h2>
            <div className="max-w-3xl mx-auto space-y-4">
                {faqs.map((faq, index) => (
                    <div key={faq.id} className="border border-slate-200 rounded-lg">
                        <button
                            onClick={() => setOpenIndex(openIndex === index ? null : index)}
                            className="w-full flex justify-between items-center text-left p-4 font-semibold text-slate-700"
                        >
                            <span>{faq.q}</span>
                            <span>{openIndex === index ? '−' : '+'}</span>
                        </button>
                        {openIndex === index && (
                            <div className="p-4 pt-0 text-slate-600">
                                <p>{faq.a}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </Section>
    );
};

const BlogSection = () => {
    const { blogPosts } = useSiteContent();
    const navigate = useNavigate();
    // Get the 3 most recent posts
    const recentPosts = blogPosts.slice(0, 3);

    return (
        <Section id="blog" className="bg-slate-50">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Insights & News</h2>
            <div className="grid md:grid-cols-3 gap-8">
                {recentPosts.map(post => (
                    <div key={post.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                        <img className="h-40 w-full object-cover" src={post.imageUrl || 'https://via.placeholder.com/400x200'} alt={post.title} />
                        <div className="p-4 flex flex-col flex-grow">
                            <h3 className="font-bold text-lg">{post.title}</h3>
                            <p className="text-sm text-gray-500 mt-2 flex-grow">{post.content.substring(0, 100)}...</p>
                            <button onClick={() => navigate('/blog')} className="text-emerald-600 hover:underline mt-4 inline-block self-start font-semibold">
                                Read More &rarr;
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
};

const FinalCtaSection = () => {
    const navigate = useNavigate();
    return (
         <Section id="final-cta" className="bg-emerald-50 text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
                Ready to find your next opportunity?
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-slate-600 mb-8">
                Join thousands of skilled workers and top employers on the smartest job platform.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                    onClick={() => navigate('/register', { state: { role: 'WORKER' } })}
                    className="w-full sm:w-auto bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-emerald-700 transform hover:-translate-y-1 transition-all duration-300 ease-in-out"
                >
                    Join as a Worker
                </button>
                <button
                    onClick={() => navigate('/register', { state: { role: 'EMPLOYER' } })}
                    className="w-full sm:w-auto bg-slate-800 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-slate-900 transform hover:-translate-y-1 transition-all duration-300 ease-in-out"
                >
                    Hire with EZJOB
                </button>
            </div>
        </Section>
    );
}

const HomePage: React.FC = () => {
    return (
        <div>
            <HeroSection />
            <HowItWorksSection />
            <FeaturesSection />
            <TestimonialsSection />
            <AiInActionSection />
            <MetricsSection />
            <ComparisonSection />
            <MidPageCtaSection />
            {/* Trust Seals/Awards section can be added here when available */}
            <FaqSection />
            <BlogSection />
            <FinalCtaSection />
        </div>
    );
};

export default HomePage;
