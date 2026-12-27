import { jest } from '@jest/globals';
import request from 'utils/request';
import {
  DEFAULT_GOOGLE_CSE_URL,
  getSearchEndpoint,
  getSearchQuery,
} from 'services/search';

jest.mock('utils/request', () => ({
  get: jest.fn(),
}));

describe('search service', () => {
  const originalUrl = process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL;
  const originalKey = process.env.NEXT_PUBLIC_GOOGLE_SEARCH_API_KEY;
  const originalCx = process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_CX;

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL;
    process.env.NEXT_PUBLIC_GOOGLE_SEARCH_API_KEY = 'test-key';
    process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_CX = 'test-cx';
  });

  afterEach(() => {
    jest.clearAllMocks();
    if (originalUrl === undefined) {
      delete process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL;
    } else {
      process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL = originalUrl;
    }
    if (originalKey === undefined) {
      delete process.env.NEXT_PUBLIC_GOOGLE_SEARCH_API_KEY;
    } else {
      process.env.NEXT_PUBLIC_GOOGLE_SEARCH_API_KEY = originalKey;
    }
    if (originalCx === undefined) {
      delete process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_CX;
    } else {
      process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_CX = originalCx;
    }
  });

  it('defaults to the Google Custom Search endpoint when no override is set', () => {
    request.get.mockResolvedValueOnce({ data: { items: [] } });

    getSearchQuery({ query: 'forest loss', page: 2 });

    expect(getSearchEndpoint()).toBe(DEFAULT_GOOGLE_CSE_URL);
    expect(request.get).toHaveBeenCalledWith(DEFAULT_GOOGLE_CSE_URL, {
      params: {
        key: 'test-key',
        cx: 'test-cx',
        q: 'forest loss',
        start: 2,
        filter: 0,
      },
    });
  });

  it('uses NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL when configured', () => {
    process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL =
      '  https://search-proxy.example.org/customsearch/v1  ';
    request.get.mockResolvedValueOnce({ data: { items: [] } });

    getSearchQuery({ query: 'amazon' });

    expect(getSearchEndpoint()).toBe(
      'https://search-proxy.example.org/customsearch/v1'
    );
    expect(request.get).toHaveBeenCalledWith(
      'https://search-proxy.example.org/customsearch/v1',
      {
        params: {
          key: 'test-key',
          cx: 'test-cx',
          q: 'amazon',
          start: 1,
          filter: 0,
        },
      }
    );
  });
});
