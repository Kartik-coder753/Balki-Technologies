import React from 'react';
import { SocialPostCard } from './SocialPostCard';

export const SocialChannelsHub: React.FC = () => {
  return (
    <section aria-labelledby="balki-social-hub-heading" className="pt-8 border-t border-[#1E2E52] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#00D4FF]">
            Official Social Channels
          </div>
          <h2 id="balki-social-hub-heading" className="text-2xl sm:text-3xl font-black text-[#F8FAFC] mt-1">
            Connect with Balki Technologies
          </h2>
          <p className="text-sm text-[#CBD5E1] mt-1">
            Follow our verified Instagram, LinkedIn, and Facebook pages for hardware showcases, workshops, and community announcements.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SocialPostCard
          platform="instagram"
          accountName="Balki Technologies"
          accountHandle="@balki.technologies"
          postImage="/products/robotic_arm_mobile_control.jpg"
          channelType="Official Profile"
          caption="Explore robotics bench builds, live hardware demos, and student tinkering highlights on Instagram."
          postUrl="https://www.instagram.com/balki.technologies"
          ctaLabel="View on Instagram"
        />
        <SocialPostCard
          platform="linkedin"
          accountName="Balki Technologies Private Limited"
          accountHandle="Company Page"
          postImage="/products/lab_rental_fleet_3d_dso.png"
          channelType="Official Profile"
          caption="Follow ATL lab rollouts, institutional engineering partnerships, and company updates on LinkedIn."
          postUrl="https://www.linkedin.com/company/balki-technologies-private-limited/"
          ctaLabel="View on LinkedIn"
        />
        <SocialPostCard
          platform="facebook"
          accountName="Balki Technologies"
          accountHandle="@balki.technologies"
          postImage="/products/solar_tracker_overhead.jpg"
          channelType="Official Profile"
          caption="Stay updated on STEM exhibitions, hackathon announcements, and clean energy kits on Facebook."
          postUrl="https://www.facebook.com/balki.technologies"
          ctaLabel="View on Facebook"
        />
      </div>
    </section>
  );
};
