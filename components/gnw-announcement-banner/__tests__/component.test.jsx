import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GnwAnnouncementBanner, {
  BANNER_VERSION,
  STORAGE_KEY,
} from '../component';

const mockRouter = { pathname: '/' };

jest.mock('next/router', () => ({
  useRouter: () => mockRouter,
}));

const NOW = new Date('2026-12-04T12:00:00Z').getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

const QUESTIONS = [
  [
    'What has caused deforestation in Gabon since 2001?',
    'ask-deforestation-gabon',
  ],
  ['Build a monitoring dashboard for Pará, Brazil', 'ask-dashboard-para'],
  [
    'Analyze recent disturbances in Kalimantan, Indonesia',
    'ask-disturbances-kalimantan',
  ],
];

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

  it('renders the sentence, the rename link, the questions and five links', () => {
    render(<GnwAnnouncementBanner />);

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

  it.each([
    ['Try the preview', undefined, 'try-preview'],
    ...QUESTIONS.map(([question, content]) => [question, question, content]),
  ])('links "%s" to Horizon with the right query', (name, prompt, content) => {
    render(<GnwAnnouncementBanner />);
    const url = getLinkUrl(name);

    expect(url.origin).toBe('https://horizon.globalnaturewatch.org');
    expect(url.pathname).toBe('/app');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      ...(prompt && { prompt }),
      utm_source: 'gfw',
      utm_medium: 'banner',
      utm_campaign: 'horizon-banner',
      utm_content: content,
    });
  });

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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: BANNER_VERSION,
          dismissedAt: NOW - 13 * DAY_MS,
        })
      );
      render(<GnwAnnouncementBanner />);

      expect(getBanner()).not.toBeInTheDocument();
    }
  );

  it.each([
    [
      'the dismissal is 14 days old',
      STORAGE_KEY,
      JSON.stringify({
        version: BANNER_VERSION,
        dismissedAt: NOW - 14 * DAY_MS,
      }),
    ],
    [
      'the dismissal was for another version',
      STORAGE_KEY,
      JSON.stringify({ version: 'an-older-copy', dismissedAt: NOW - DAY_MS }),
    ],
    [
      'only the old rename banner was dismissed',
      'gnwAnnouncementBannerDismissed',
      'true',
    ],
    ['the stored dismissal cannot be read', STORAGE_KEY, 'not json'],
  ])('shows again when %s', (label, key, value) => {
    mockRouter.pathname = '/map';
    localStorage.setItem(key, value);
    render(<GnwAnnouncementBanner />);

    expect(getBanner()).toBeInTheDocument();
  });
});
