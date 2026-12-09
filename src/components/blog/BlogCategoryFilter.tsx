import React from 'react';
import {
  Compass,
  Newspaper,
  Instagram,
  Linkedin,
  Microscope,
  Briefcase,
  Award
} from 'lucide-react';

interface BlogCategoryFilterProps {
  selectedPath: string;
  onSelectPath: (path: string) => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  showTopicsBar: boolean;
}

const LEARNING_PATHS = [
  { label: 'All Insights', icon: Compass },
  { label: 'Articles & Blogs', icon: Newspaper },
  { label: 'Instagram Updates', icon: Instagram },
  { label: 'LinkedIn Updates', icon: Linkedin },
  { label: 'Lab Guides', icon: Microscope },
  { label: 'Case Studies', icon: Briefcase },
  { label: 'Events & Achievements', icon: Award }
];

const ARTICLE_TOPICS = [
  'All Topics',
  'Robotics & Automation',
  'Artificial Intelligence',
  'ATL Labs & STEM Education',
  'Clean Energy',
  'Innovation & Research',
  'Projects & Case Studies',
  'Events & Company Updates'
];

export const BlogCategoryFilter: React.FC<BlogCategoryFilterProps> = ({
  selectedPath,
  onSelectPath,
  selectedTopic,
  onSelectTopic,
  showTopicsBar
}) => {
  return (
    <div id="blog-content-paths" className="space-y-4">
      {/* Primary Interactive Content Paths */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
        {LEARNING_PATHS.map((path) => {
          const Icon = path.icon;
          const isSelected = selectedPath === path.label;
          return (
            <button
              key={path.label}
              type="button"
              onClick={() => onSelectPath(path.label)}
              aria-pressed={isSelected}
              className={`min-h-[44px] flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
                isSelected
                  ? 'bg-gradient-to-r from-[#00D4FF] to-[#397BFF] text-[#080F20] shadow-lg shadow-[#00D4FF]/20 -translate-y-0.5'
                  : 'bg-[#101B32] border border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#00D4FF]/50 hover:-translate-y-0.5'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#080F20]' : 'text-[#00D4FF]'}`} />
              <span>{path.label}</span>
            </button>
          );
        })}
      </div>

      {/* Secondary Domain Topic Filter (when viewing articles) */}
      {showTopicsBar && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#1E2E52] no-scrollbar">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8B6CC] mr-1 shrink-0">
            Topics:
          </span>
          {ARTICLE_TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onSelectTopic(topic)}
                aria-pressed={active}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
                  active
                    ? 'bg-[#1A2D54] text-[#00D4FF] border border-[#00D4FF]/40'
                    : 'bg-transparent text-[#A8B6CC] border border-transparent hover:text-[#F8FAFC] hover:bg-[#101B32]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
