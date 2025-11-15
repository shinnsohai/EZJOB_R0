
import React from 'react';

const AboutUsPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">About EZJOB</h1>
                <div className="prose max-w-none text-gray-600">
                    <p>
                        EZJOB was founded with a simple yet powerful mission: to bridge the gap between skilled tradespeople and the employers who need their expertise. We saw a world where talented workers struggled to find consistent, fair-paying jobs, and employers spent countless hours sifting through unqualified applicants on generic job boards.
                    </p>
                    <p>
                        We knew there had to be a smarter way.
                    </p>
                    <p>
                        By leveraging the power of artificial intelligence, we've built a platform that understands the nuances of skilled trades. Our "Skill Passport" allows workers to showcase their verified qualifications and experience in a clear, digital format. Our AI-powered matching algorithm ensures that employers see the most qualified candidates first, ranked and ready for review.
                    </p>
                    <p>
                        We are more than just a job board; we are a community dedicated to empowering skilled workers and helping businesses build the future. Whether you're a pipefitter from Malaysia looking for your next big project or a construction firm in Singapore seeking top talent, EZJOB is your trusted partner for success.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AboutUsPage;
