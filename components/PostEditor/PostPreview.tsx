import React from 'react';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';
import * as T from '@types';
import Viewer from '@atoms/Viewer';

interface Props {
  title: string;
  content: string | null;
}

const PostPreview = ({ title, content }: Props) => (
  <Root>
    <PostViewer>
      <Title>{title}</Title>
      <Viewer content={content} />
    </PostViewer>
  </Root>
);

const Root = styled.div({
  display: 'flex',
  flex: '1 1 0%',
  minWidth: 0,

  // 좁은 화면에서는 반으로 나누면 글을 쓰기 어려우므로 에디터만 보여 준다.
  [MediaQuery[T.Device.MOBILE]]: {
    display: 'none',
  },
});

const PostViewer = styled.div({
  flex: '1 1 0%',
  padding: '3rem',
  background: dsPalette.write.viewerBackground.toString(),
  overflowY: 'auto',
});

const Title = styled.h1({
  fontSize: '2.75rem',
  marginBottom: '4rem',
  fontWeight: 800,
});

export default PostPreview;
