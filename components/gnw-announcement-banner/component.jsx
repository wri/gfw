import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/router';
import cx from 'classnames';

import Icon from 'components/ui/icon';

import { GNW_ANNOUNCEMENT_URL } from 'utils/external-links';
import { getHorizonUrl } from 'utils/horizon-prompt';

import closeIcon from 'assets/icons/close.svg?sprite';

// Bump with every copy change: a dismissal only hides the copy it was made on.
export const BANNER_VERSION = 'horizon-2026-12';
// A new key, so a dismissal of the old rename banner does not hide this one.
export const STORAGE_KEY = 'gnwHorizonBannerDismissal';
export const DISMISS_DURATION_MS = 14 * 24 * 60 * 60 * 1000;

// Each link has its own utm_content so clicks on each can be compared.
const getBannerUrl = (prompt, content) =>
  getHorizonUrl(prompt, {
    medium: 'banner',
    campaign: 'horizon-banner',
    content,
  });

const TRY_PREVIEW_URL = getBannerUrl(null, 'try-preview');

const QUESTIONS = [
  {
    text: 'How has grassland changed in Mongolia?',
    content: 'ask-grassland-mongolia',
  },
  {
    text: 'Build a monitoring dashboard for Pará, Brazil',
    content: 'ask-dashboard-para',
  },
  {
    text: 'Analyze recent disturbances in Kalimantan, Indonesia',
    content: 'ask-disturbances-kalimantan',
  },
].map(({ text, content }) => ({ text, url: getBannerUrl(text, content) }));

// Storage that cannot be read or parsed counts as not dismissed: an error in
// an effect would unmount the whole page, and showing the banner is harmless.
const isDismissed = () => {
  try {
    const { version, dismissedAt } =
      JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return (
      version === BANNER_VERSION &&
      Date.now() - dismissedAt < DISMISS_DURATION_MS
    );
  } catch (error) {
    return false;
  }
};

const GnwAnnouncementBanner = ({ className }) => {
  const { pathname } = useRouter();
  // The homepage server-renders the banner so it does not shift the page for
  // most visitors; other pages wait for the check so a dismissed banner never
  // flashes there.
  const [visible, setVisible] = useState(pathname === '/' ? true : null);

  useEffect(() => {
    setVisible(!isDismissed());
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: BANNER_VERSION, dismissedAt: Date.now() })
    );
  };

  if (!visible) {
    return null;
  }

  return (
    <div
      className={cx('c-gnw-announcement-banner', className)}
      role="region"
      aria-label="Global Nature Watch Horizon announcement"
    >
      <div className="banner-content">
        <div className="banner-main">
          <p className="banner-text">
            <strong>Meet Global Nature Watch Horizon,</strong> our new product:
            understand what&apos;s changing in nature and why, with help from
            AI.
          </p>
          <div className="banner-actions">
            <a
              className="banner-button"
              href={TRY_PREVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Try the preview <span aria-hidden="true">→</span>
            </a>
            <a
              className="banner-rename-link"
              href={GNW_ANNOUNCEMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              About our new name
            </a>
          </div>
        </div>
        <div className="banner-questions">
          <span>Ask:</span>
          {QUESTIONS.map(({ text, url }) => (
            <a
              key={text}
              className="banner-question"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {text}
            </a>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="banner-dismiss"
        onClick={handleDismiss}
        aria-label="Dismiss banner"
      >
        <Icon icon={closeIcon} className="close-icon" />
      </button>
    </div>
  );
};

GnwAnnouncementBanner.propTypes = {
  className: PropTypes.string,
};

export default GnwAnnouncementBanner;
