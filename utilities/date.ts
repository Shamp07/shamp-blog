const rtf = new Intl.RelativeTimeFormat('ko', { numeric: 'always' });

// eslint-disable-next-line import/prefer-default-export
export const formatRelative = (iso: string, now = Date.now()) => {
  const date = new Date(iso);
  const sec = Math.floor((now - date.getTime()) / 1000);

  if (sec < 60) return '방금 전';
  if (sec < 3600) return rtf.format(-Math.floor(sec / 60), 'minute');
  if (sec < 86400) return rtf.format(-Math.floor(sec / 3600), 'hour');
  if (sec < 86400 * 100) return rtf.format(-Math.floor(sec / 86400), 'day');

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul',
  }).format(date);
};
