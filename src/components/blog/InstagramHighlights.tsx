import React from 'react';
import { Instagram, ExternalLink } from 'lucide-react';
import { SocialPostCard } from './SocialPostCard';

export const InstagramHighlights: React.FC = () => {
  const instagramShowcases = [
    {
      id: 'ig-1',
      accountName: 'Balki Technologies',
      accountHandle: '@balki.technologies',
      postImage: '/products/robotic_arm_mobile_control.jpg',
      channelType: 'Demo Preview',
      caption:
        'Robotics prototyping demos, classroom 4-DOF arm builds, and student tinkering highlights shared through our official Instagram page.',
      postUrl: 'https://www.instagram.com/balki.technologies'
    },
    {
      id: 'ig-2',
      accountName: 'Balki Technologies',
      accountHandle: '@balki.technologies',
      postImage: '/products/smart_irrigation_live.jpg',
      channelType: 'Demo Preview',
      caption:
        'Hands-on Arduino, sensor bench wiring, and STEM science fair builds documented on @balki.technologies.',
      postUrl: 'https://www.instagram.com/balki.technologies'
    }
  ];

  return (
    <div className="space-y-6 balki-blog-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E2E52] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-[#F59E0B] via-[#EC4899] to-[#A855F7] text-white shadow-lg shrink-0">
            <Instagram className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#F8FAFC]">Instagram Showcase & Channel</h3>
            <p className="text-xs sm:text-sm text-[#A8B6CC]">
              Preview showcase cards linking directly to our official @balki.technologies profile
            </p>
          </div>
        </div>
        <a
          href="https://www.instagram.com/balki.technologies"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F472B6]/10 border border-[#F472B6]/35 text-[#F472B6] font-bold text-xs hover:bg-[#F472B6]/20 transition whitespace-nowrap shrink-0"
        >
          <span>View @balki.technologies</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {instagramShowcases.map((post) => (
          <SocialPostCard key={post.id} platform="instagram" {...post} />
        ))}
      </div>
    </div>
  );
};
