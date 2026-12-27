import request from 'utils/request';

export const DEFAULT_GOOGLE_CSE_URL =
  'https://www.googleapis.com/customsearch/v1';

export const getSearchEndpoint = () =>
  (process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_URL || '').trim() ||
  DEFAULT_GOOGLE_CSE_URL;

export const getSearchQuery = ({ query, page }) =>
  request.get(getSearchEndpoint(), {
    params: {
      key: process.env.NEXT_PUBLIC_GOOGLE_SEARCH_API_KEY,
      cx: process.env.NEXT_PUBLIC_GOOGLE_CUSTOM_SEARCH_CX,
      q: query,
      start: page || 1,
      filter: 0,
    },
  });
