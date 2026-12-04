import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GnwAnnouncementBanner, {
  BANNER_VERSION,
  STORAGE_KEY,
  DISMISS_DURATION_MS,
} from '../component';

const mockRouter = { pathname: '/' };

jest.mock('next/router', () => ({
  useRouter: () => mockRouter,
}));

const NOW = new Date('2026-12-04T12:00:00Z').getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

const QUESTIONS = [
  ['How has grassland changed in Mongolia?', 'ask-grassland-mongolia'],
  ['Build a monitoring dashboard for Pará, Brazil', 'ask-dashboard-para'],
  [
    'Analyze recent disturbances in Kalimantan, Indonesia',
    'ask-disturbances-kalimantan',
  ],
];

const storeDismissal = (dismissal) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dismissal));

const getBanner = () =>
  screen.queryByRole('region', {
    name: 'Global Nature Watch Horizon announcement',
  });

const getLinkUrl = (name) =>
  new URL(screen.getByRole('link', { name }).getAttribute('href'));

describe('GnwAnnouncementBanner', () => {
  beforeEach(() => {
    mockRouter.pathname = '/';
    localStorage.clear();
    jest.spyOn(Date, 'now').mockReturnValue(NOW);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the sentence, the button, the rename link and the questions', () => {
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
    expect(
      screen.getByText('Meet Global Nature Watch Horizon,')
    ).toBeInTheDocument();
    expect(screen.getByText('Ask:')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'About our new name' })
    ).toHaveAttribute(
      'href',
      expect.stringContaining('gfw-now-global-nature-watch')
    );
    expect(screen.getAllByRole('link')).toHaveLength(5);
  });

  it('opens the empty Horizon chat from the button', () => {
    render(<GnwAnnouncementBanner />);
    const url = getLinkUrl('Try the preview');

    expect(`${url.origin}${url.pathname}`).toBe(
      'https://horizon.globalnaturewatch.org/app'
    );
    expect(url.searchParams.has('prompt')).toBe(false);
    expect(url.searchParams.get('utm_source')).toBe('gfw');
    expect(url.searchParams.get('utm_medium')).toBe('banner');
    expect(url.searchParams.get('utm_campaign')).toBe('horizon-banner');
    expect(url.searchParams.get('utm_content')).toBe('try-preview');
  });

  it.each(QUESTIONS)(
    'loads "%s" in Horizon with utm_content %s',
    (question, content) => {
      render(<GnwAnnouncementBanner />);
      const url = getLinkUrl(question);

      expect(`${url.origin}${url.pathname}`).toBe(
        'https://horizon.globalnaturewatch.org/app'
      );
      expect(url.searchParams.get('prompt')).toBe(question);
      expect(url.searchParams.get('utm_medium')).toBe('banner');
      expect(url.searchParams.get('utm_campaign')).toBe('horizon-banner');
      expect(url.searchParams.get('utm_content')).toBe(content);
    }
  );

  it('opens every link in a new tab', () => {
    render(<GnwAnnouncementBanner />);

    screen.getAllByRole('link').forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('hides on dismiss and stores the version and the time', () => {
    render(<GnwAnnouncementBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss banner' }));

    expect(getBanner()).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual({
      version: BANNER_VERSION,
      dismissedAt: NOW,
    });
  });

  it.each(['/', '/map'])(
    'stays hidden on %s for a dismissal less than 14 days old',
    (pathname) => {
      mockRouter.pathname = pathname;
      storeDismissal({
        version: BANNER_VERSION,
        dismissedAt: NOW - 13 * DAY_MS,
      });
      render(<GnwAnnouncementBanner />);

      expect(getBanner()).not.toBeInTheDocument();
    }
  );

  it('shows again once the dismissal is 14 days old', () => {
    mockRouter.pathname = '/map';
    storeDismissal({
      version: BANNER_VERSION,
      dismissedAt: NOW - DISMISS_DURATION_MS,
    });
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
  });

  it('shows again when the dismissal was for another version', () => {
    mockRouter.pathname = '/map';
    storeDismissal({ version: 'an-older-copy', dismissedAt: NOW - DAY_MS });
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
  });

  it('ignores a dismissal of the old rename banner', () => {
    mockRouter.pathname = '/map';
    localStorage.setItem('gnwAnnouncementBannerDismissed', 'true');
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
  });

  it('shows when the stored dismissal cannot be read', () => {
    mockRouter.pathname = '/map';
    localStorage.setItem(STORAGE_KEY, 'not json');
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
  });
});
