/** @type {import('next').NextConfig} */
module.exports = {
  allowedDevOrigins: ['dev.shamp.kr'],
  experimental: {
    // 글을 읽고 뒤로 갔을 때, 스크롤로 불러온 목록에서 보던 위치로 돌아가게 한다.
    scrollRestoration: true,
  },
  transpilePackages: [
    // MUI와 emotion이 서버에서 같은 emotion 인스턴스를 쓰게 해 클래스 이름 불일치를 막는다.
    '@emotion/cache',
    '@emotion/react',
    '@emotion/styled',
    '@mui/material',
    '@mui/styled-engine',
    '@mui/system',
    // Vercel은 require()로 ESM을 불러오는 기능을 꺼 두는데, 이 패키지가 ESM 전용인 refractor를 require()한다.
    'react-syntax-highlighter',
  ],
};
