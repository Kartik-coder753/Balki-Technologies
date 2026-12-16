import React from 'react';

export const ACTUAL_BALKI_LOGO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-12-11_at_1.14.05_PM_4a08a210.jpeg';

interface BalkiLogoProps {
  /**
   * 'full' or 'icon' — both render the official locked BALKI TECHNOLOGIES logo asset
   * without redrawing or altering its design.
   */
  type?: 'full' | 'icon';
  /**
   * 'light' is optimized for light backgrounds (navbar, modals, white cards).
   * 'dark' frames the original logo cleanly for dark backgrounds (footer, dark headers).
   */
  variant?: 'light' | 'dark';
  /**
   * Height / sizing utility classes.
   */
  className?: string;
}

/**
 * Primary Balki Technologies Logo Component
 * Uses the exact locked BALKI TECHNOLOGIES logo image asset with object-contain.
 */
export const BalkiLogo: React.FC<BalkiLogoProps> = ({
  variant = 'light',
  className = ''
}) => {
  const isDark = variant === 'dark';

  if (isDark) {
    return (
      <div
        className={`inline-flex items-center justify-center bg-white rounded-xl px-2.5 py-1.5 shadow-sm border border-white/20 select-none ${className}`}
      >
        <img
          src={ACTUAL_BALKI_LOGO_PATH}
          alt="BALKI TECHNOLOGIES"
          className="h-8 sm:h-10 w-auto max-w-[180px] sm:max-w-[230px] object-contain"
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src={ACTUAL_BALKI_LOGO_PATH}
        alt="BALKI TECHNOLOGIES"
        className="h-8 xs:h-9 sm:h-12 md:h-14 w-auto max-w-[155px] xs:max-w-[185px] sm:max-w-[260px] md:max-w-[320px] object-contain"
      />
    </div>
  );
};
