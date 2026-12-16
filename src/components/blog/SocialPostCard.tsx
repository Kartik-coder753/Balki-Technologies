import React from 'react';
import { ExternalLink, Instagram, Linkedin, Facebook } from 'lucide-react';
import { BlogImage } from './BlogImage';

export interface SocialPostProps {
  platform: 'instagram' | 'linkedin' | 'facebook';
  accountName: string;
  accountHandle: string;
  postImage: string;
  caption: string;
  channelType: string;
  postUrl: string;
  ctaLabel?: string;
}

export const SocialPostCard: React.FC<SocialPostProps> = ({
  platform,
  accountName,
  accountHandle,
  postImage,
  caption,
  channelType,
  postUrl,
  ctaLabel
}) => {
  const platformMeta = {
    instagram: {
      name: 'Instagram',
      icon: Instagram,
      badgeBg: 'from-[#F59E0B] via-[#EC4899] to-[#A855F7]',
      accentText: 'text-[#F472B6]',
      buttonStyle:
        'bg-[#F472B6]/10 border-[#F472B6]/35 text-[#F472B6] hover:bg-[#F472B6]/20',
      defaultCta: 'View on Instagram'
    },
    linkedin: {
      name: 'LinkedIn',
      icon: Linkedin,
      badgeBg: 'from-[#0A66C2] to-[#397BFF]',
      accentText: 'text-[#397BFF]',
      buttonStyle:
        'bg-[#397BFF]/15 border-[#397BFF]/40 text-[#60A5FA] hover:bg-[#397BFF]/25',
      defaultCta: 'View on LinkedIn'
    },
    facebook: {
      name: 'Facebook',
      icon: Facebook,
      badgeBg: 'from-[#1877F2] to-[#00D4FF]',
      accentText: 'text-[#00D4FF]',
      buttonStyle:
        'bg-[#00D4FF]/10 border-[#00D4FF]/35 text-[#00D4FF] hover:bg-[#00D4FF]/20',
      defaultCta: 'View on Facebook'
    }
  }[platform];

  const PlatformIcon = platformMeta.icon;

  return (
    <article className="balki-blog-gradient-border group bg-[#101B32] border border-[#1E2E52] rounded-2xl overflow-hidden hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between shadow-xl hover:shadow-[#00D4FF]/10">
      <div>
        {/* Card Header */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-[#1E2E52]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-10 rounded-xl overflow-hidden border border-[#1E2E52] bg-white px-1.5 py-1 shrink-0 flex items-center justify-center">
              <BlogImage
                src="/assets/aistudio/WhatsApp_Image_2026-12-11_at_1.14.05_PM_4a08a210.jpeg"
                alt={accountName}
                className="w-full h-full object-contain"
                fallbackLabel="Balki"
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5 truncate">
                <span className="truncate">{accountName}</span>
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-md bg-gradient-to-tr ${platformMeta.badgeBg} text-white shrink-0`}
                >
                  <PlatformIcon className="w-3 h-3" />
                </span>
              </div>
              <div className="text-[11px] text-[#A8B6CC] truncate">
                {accountHandle} · {channelType}
              </div>
            </div>
          </div>

          <a
            href={postUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${accountName} on ${platformMeta.name}`}
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-[#080F20] border border-[#1E2E52] text-[#CBD5E1] hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition flex items-center justify-center shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Genuine Balki Visual Media */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050A17]">
          <BlogImage
            src={postImage}
            alt={`${accountName} ${platformMeta.name} visual showcase`}
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
            fallbackLabel={`${platformMeta.name} — ${accountName}`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080F20]/65 via-transparent to-transparent pointer-events-none"
          />
        </div>

        {/* Honest Summary Copy (no fabricated dates or fake metrics) */}
        <div className="p-5 space-y-2">
          <div className={`text-[11px] font-bold uppercase tracking-wider ${platformMeta.accentText}`}>
            {platformMeta.name} Channel Preview
          </div>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            {caption}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 py-4 border-t border-[#1E2E52] flex items-center justify-between gap-3 bg-[#0C1529]">
        <span className="text-[11px] text-[#A8B6CC]">
          Official Balki Technologies Channel
        </span>
        <a
          href={postUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition whitespace-nowrap shrink-0 ${platformMeta.buttonStyle}`}
        >
          <span>{ctaLabel || platformMeta.defaultCta}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
};
