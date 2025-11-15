import React, { useState, createContext, useContext, useMemo, useCallback } from 'react';
import type { BlogPost } from '../types';

// Types
export interface QuickLink {
    id: string;
    text: string;
    url: string;
}

export interface LegalPagesContent {
    privacyPolicy: string;
    termsOfService: string;
}

export interface AboutPageContent {
    title: string;
    paragraph1: string;
    paragraph2: string;
    paragraph3: string;
    paragraph4: string;
}

export interface ContactPageContent {
    title: string;
    intro: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
}

export interface CareersPageContent {
    title: string;
    intro: string;
    openRolesTitle: string;
    openRolesText: string;
    resumeEmail: string;
}

export interface Testimonial {
    id: string;
    quote: string;
    author: string;
}

export interface FAQ {
    id: string;
    q: string;
    a: string;
}

export interface HomepageContent {
    hero: {
        headline: string;
        subheadline: string;
    };
    testimonials: Testimonial[];
    faqs: FAQ[];
}

export interface SiteAssets {
    logoUrl: string;
    heroBackgroundUrl: string;
}

interface SiteContentContextType {
    quickLinks: QuickLink[];
    legalPagesContent: LegalPagesContent;
    blogPosts: BlogPost[];
    aboutPageContent: AboutPageContent;
    contactPageContent: ContactPageContent;
    careersPageContent: CareersPageContent;
    homepageContent: HomepageContent;
    siteAssets: SiteAssets;
    updateQuickLinks: (newLinks: QuickLink[]) => void;
    updateLegalPagesContent: (newContent: LegalPagesContent) => void;
    updateBlogPosts: (newPosts: BlogPost[]) => void;
    updateAboutPageContent: (newContent: AboutPageContent) => void;
    updateContactPageContent: (newContent: ContactPageContent) => void;
    updateCareersPageContent: (newContent: CareersPageContent) => void;
    updateHomepageContent: (newContent: HomepageContent) => void;
    updateSiteAssets: (newAssets: SiteAssets) => void;
}

// Initial Data
const initialQuickLinks: QuickLink[] = [
    { id: 'ql1', text: 'About Us', url: '/about' },
    { id: 'ql2', text: 'Contact', url: '/contact' },
    { id: 'ql3', text: 'Careers', url: '/careers' },
    { id: 'ql4', text: 'Blog', url: '/blog' },
];

const initialLegalPages: LegalPagesContent = {
    privacyPolicy: `Your privacy is important to us. It is EZJOB's policy to respect your privacy regarding any information we may collect from you across our website, and other sites we own and operate. We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. We also let you know why we’re collecting it and how it will be used.`,
    termsOfService: `By accessing the website at EZJOB, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site. The materials contained in this website are protected by applicable copyright and trademark law.`
};

const initialBlogPosts: BlogPost[] = [
    {
        id: 'bp1',
        title: 'Top 10 Construction Jobs in Singapore 2025',
        content: 'An in-depth look at the most in-demand roles in the construction sector, from project managers to specialized technicians. We explore salary expectations and required certifications.',
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070&auto=format&fit=crop',
        author: 'Jane Doe',
        publishDate: '2024-07-15T10:00:00Z',
    },
    {
        id: 'bp2',
        title: 'How AI Is Changing Skilled Trades Hiring',
        content: 'Discover how technology is making it easier to find the right talent. AI-powered platforms like EZJOB are streamlining the recruitment process, saving time and money for employers.',
        imageUrl: 'https://images.unsplash.com/photo-1678453140515-aa21c81c2dfd?q=80&w=2070&auto=format&fit=crop',
        author: 'John Smith',
        publishDate: '2024-07-10T14:30:00Z',
    },
    {
        id: 'bp3',
        title: 'Visa Options for Foreign Workers in Malaysia',
        content: 'A comprehensive guide to navigating the legal requirements for working in Malaysia. We cover the different types of work permits and the application process for each.',
        imageUrl: 'https://images.unsplash.com/photo-1560942485-b2a1a20628fd?q=80&w=1935&auto=format&fit=crop',
        author: 'Admin',
        publishDate: '2024-07-05T09:00:00Z',
    },
];

const initialAboutPageContent: AboutPageContent = {
    title: 'About EZJOB',
    paragraph1: 'EZJOB was founded with a simple yet powerful mission: to bridge the gap between skilled tradespeople and the employers who need their expertise. We saw a world where talented workers struggled to find consistent, fair-paying jobs, and employers spent countless hours sifting through unqualified applicants on generic job boards.',
    paragraph2: 'We knew there had to be a smarter way.',
    paragraph3: "By leveraging the power of artificial intelligence, we've built a platform that understands the nuances of skilled trades. Our \"Skill Passport\" allows workers to showcase their verified qualifications and experience in a clear, digital format. Our AI-powered matching algorithm ensures that employers see the most qualified candidates first, ranked and ready for review.",
    paragraph4: "We are more than just a job board; we are a community dedicated to empowering skilled workers and helping businesses build the future. Whether you're a pipefitter from Malaysia looking for your next big project or a construction firm in Singapore seeking top talent, EZJOB is your trusted partner for success."
};

const initialContactPageContent: ContactPageContent = {
    title: 'Contact Us',
    intro: "We'd love to hear from you! Whether you have a question about our features, a partnership proposal, or anything else, our team is ready to answer all your questions.",
    email: 'contact@ezjob.com',
    phone: '+65 1234 5678',
    addressLine1: '123 Tech Avenue',
    addressLine2: 'Singapore 123456'
};

const initialCareersPageContent: CareersPageContent = {
    title: 'Careers at EZJOB',
    intro: "Join our mission to revolutionize the skilled trades industry. We're a passionate team of innovators, thinkers, and builders dedicated to creating a platform that empowers workers and businesses alike.",
    openRolesTitle: 'No Open Positions Currently',
    openRolesText: "We're always on the lookout for great talent. Please check back later or send your resume to",
    resumeEmail: 'careers@ezjob.com'
};

const initialHomepageContent: HomepageContent = {
    hero: {
        headline: 'Find Skilled Workers. Faster. Smarter.',
        subheadline: 'Our AI-powered job board connects top-tier tradespeople and employers instantly.',
    },
    testimonials: [
        { id: 't1', quote: "Hired 3 welders in 24 hours. The AI matching is a game-changer.", author: "— Employer, Singapore" },
        { id: 't2', quote: "Found an overseas contract through EZJOB. My Skill Passport made it easy.", author: "— Pipefitter, Malaysia" },
        { id: 't3', quote: "The quality of candidates is much higher than on generic job boards.", author: "— HR Manager, Construction Firm" },
    ],
    faqs: [
        { id: 'f1', q: "Is EZJOB free to join?", a: "Yes! Creating an account is free for both workers and employers. Employers only pay for premium features like promoting jobs or accessing advanced search." },
        { id: 'f2', q: "How do I verify my skills?", a: "Workers can upload certificates and licenses to their Skill Passport. Our team (in a future version) will verify these documents to add a 'Verified' badge to your profile." },
        { id: 'f3', q: "Can I post multiple jobs?", a: "Absolutely. Employers can post and manage multiple job listings simultaneously from their dashboard." },
        { id: 'f4', q: "Is my data safe?", a: "Yes, we take data security very seriously. Our platform is built on secure infrastructure like Google Firebase, and we adhere to strict privacy policies." }
    ]
};

const initialSiteAssets: SiteAssets = {
    logoUrl: '', // Start with no logo, let it be uploaded
    heroBackgroundUrl: '', // Start with no background, use CSS instead
};


// Context
const SiteContentContext = createContext<SiteContentContextType | null>(null);

// Hook
export const useSiteContent = () => {
    const context = useContext(SiteContentContext);
    if (!context) {
        throw new Error('useSiteContent must be used within a SiteContentProvider');
    }
    return context;
};

// Provider
export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [quickLinks, setQuickLinks] = useState<QuickLink[]>(initialQuickLinks);
    const [legalPagesContent, setLegalPagesContent] = useState<LegalPagesContent>(initialLegalPages);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>(initialBlogPosts);
    const [aboutPageContent, setAboutPageContent] = useState<AboutPageContent>(initialAboutPageContent);
    const [contactPageContent, setContactPageContent] = useState<ContactPageContent>(initialContactPageContent);
    const [careersPageContent, setCareersPageContent] = useState<CareersPageContent>(initialCareersPageContent);
    const [homepageContent, setHomepageContent] = useState<HomepageContent>(initialHomepageContent);
    const [siteAssets, setSiteAssets] = useState<SiteAssets>(initialSiteAssets);


    const updateQuickLinks = useCallback((newLinks: QuickLink[]) => {
        setQuickLinks(newLinks);
    }, []);

    const updateLegalPagesContent = useCallback((newContent: LegalPagesContent) => {
        setLegalPagesContent(newContent);
    }, []);

    const updateBlogPosts = useCallback((newPosts: BlogPost[]) => {
        setBlogPosts(newPosts);
    }, []);

    const updateAboutPageContent = useCallback((newContent: AboutPageContent) => {
        setAboutPageContent(newContent);
    }, []);

    const updateContactPageContent = useCallback((newContent: ContactPageContent) => {
        setContactPageContent(newContent);
    }, []);
    
    const updateCareersPageContent = useCallback((newContent: CareersPageContent) => {
        setCareersPageContent(newContent);
    }, []);

    const updateHomepageContent = useCallback((newContent: HomepageContent) => {
        setHomepageContent(newContent);
    }, []);

    const updateSiteAssets = useCallback((newAssets: SiteAssets) => {
        setSiteAssets(newAssets);
    }, []);

    const value = useMemo(() => ({
        quickLinks,
        legalPagesContent,
        blogPosts,
        aboutPageContent,
        contactPageContent,
        careersPageContent,
        homepageContent,
        siteAssets,
        updateQuickLinks,
        updateLegalPagesContent,
        updateBlogPosts,
        updateAboutPageContent,
        updateContactPageContent,
        updateCareersPageContent,
        updateHomepageContent,
        updateSiteAssets,
    }), [quickLinks, legalPagesContent, blogPosts, aboutPageContent, contactPageContent, careersPageContent, homepageContent, siteAssets, updateQuickLinks, updateLegalPagesContent, updateBlogPosts, updateAboutPageContent, updateContactPageContent, updateCareersPageContent, updateHomepageContent, updateSiteAssets]);

    return (
        <SiteContentContext.Provider value={value}>
            {children}
        </SiteContentContext.Provider>
    );
};