import * as T from '@types';

export const DeviceWidth = {
  [T.Device.MOBILE]: 768,
  [T.Device.TABLET]: 1056,
  [T.Device.LAPTOP]: 1440,
  [T.Device.DESKTOP]: 1920,
};

export const MediaQuery = {
  [T.Device.MOBILE]: `@media(max-width: ${DeviceWidth[T.Device.MOBILE]}px)`,
  [T.Device.TABLET]: `@media(max-width: ${DeviceWidth[T.Device.TABLET]}px)`,
  [T.Device.LAPTOP]: `@media(max-width: ${DeviceWidth[T.Device.LAPTOP]}px)`,
  [T.Device.DESKTOP]: `@media(max-width: ${DeviceWidth[T.Device.DESKTOP]}px)`,
};

export const Radius = {
  // 카드, 팝업, 메뉴처럼 바탕에서 떠 있는 것
  LARGE: '1rem',
  // 입력창, 코드 블록처럼 그 안에 놓이는 것
  SMALL: '.75rem',
};

export const Shadow = {
  CARD: 'rgb(0 0 0 / 4%) 0 4px 16px 0',
  FLOATING: 'rgb(0 0 0 / 12%) 0 12px 32px 0',
};
