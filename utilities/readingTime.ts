const CHARACTERS_PER_MINUTE = 500;

// 코드 블록과 이미지, 링크 주소는 읽는 양에 넣지 않는다.
export const getReadingMinutes = (content: string) => {
  const text = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\]\([^)]*\)/g, '')
    .replace(/\s/g, '');

  return Math.max(1, Math.round(text.length / CHARACTERS_PER_MINUTE));
};
