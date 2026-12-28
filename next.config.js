/** @type {import('next').NextConfig} */
module.exports = {
  allowedDevOrigins: ['dev.shamp.kr'],
  // MUI와 emotion이 서버에서 같은 emotion 인스턴스를 쓰게 해 클래스 이름 불일치를 막는다.
  transpilePackages: [
    '@emotion/cache',
    '@emotion/react',
    '@emotion/styled',
    '@mui/lab',
    '@mui/material',
    '@mui/styled-engine',
    '@mui/system',
  ],
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};
