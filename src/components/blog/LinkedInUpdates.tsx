import React from 'react';
import { Linkedin, ExternalLink } from 'lucide-react';
import { SocialPostCard } from './SocialPostCard';

export const LinkedInUpdates: React.FC = () => {
  const linkedinShowcases = [
    {
      id: 'li-1',
      accountName: 'Balki Technologies Private Limited',
      accountHandle: 'Official LinkedIn Company Page',
      postImage: '/products/lab_rental_fleet_3d_dso.png',
      channelType: 'Channel Preview',
      caption:
        'Follow official announcements on ATL lab installations, institutional STEM hardware rollouts, engineering internships, and school partnerships on LinkedIn.',
      postUrl: 'https://www.linkedin.com/company/balki-technologies-private-limited/'
    },
    {
      id: 'li-2',
      accountName: 'Balki Technologies Private Limited',
      accountHandle: 'Official LinkedIn Company Page',
      postImage: '/hackathon/brochure_page_1.jpg',
      channelType: 'Channel Preview',
      caption:
        'Updates on Balki RoboCup Hackathon milestones, educator workshops, and industrial & academic prototyping collaborations.',
      postUrl: 'https://www.linkedin.com/company/balki-technologies-private-limited/'
    }
  ];

  return (
    <div className="space-y-6 balki-blog-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E2E52] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-[#0A66C2] text-white shadow-lg shrink-0">
            <Linkedin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#F8FAFC]">LinkedIn Company Channel</h3>
            <p className="text-xs sm:text-sm text-[#A8B6CC]">
              Connect with Balki Technologies Private Limited for official announcements & OEM collaborations
            </p>
          </div>
        </div>
        <a
          href="https://www.linkedin.com/company/balki-technologies-private-limited/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#397BFF]/15 border border-[#397BFF]/40 text-[#60A5FA] font-bold text-xs hover:bg-[#397BFF]/25 transition whitespace-nowrap shrink-0"
        >
          <span>Follow on LinkedIn</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {linkedinShowcases.map((post) => (
          <SocialPostCard key={post.id} platform="linkedin" {...post} />
        ))}
      </div>
    </div>
  );
};
