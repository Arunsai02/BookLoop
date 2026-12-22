const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const resolveMediaUrl = (url: string) => {
  if (!url || /^(?:https?:|data:|blob:)/i.test(url)) return url;
  const baseUrl = new URL(apiBaseUrl, window.location.origin);
  return new URL(url, baseUrl).toString();
};
