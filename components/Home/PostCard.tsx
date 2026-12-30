import React from 'react';
import Link from 'next/link';
import styled from '@emotion/styled';

import AiMark from '@atoms/AiMark';
import dsPalette from '@constants/ds-palette';
import * as T from '@types';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import { getPostPath, Page } from '@utilities/route';
import { formatRelative } from '@utilities/date';
import { usePostAi } from '@hooks/ai';

interface Props {
  post: T.PostSummary;
  isDraft: boolean;
}

const PostCard = ({ post, isDraft }: Props) => {
  const { id, title, publishedAt, updatedAt, summary, thumbnail } = post;

  const { ai, request, isRequesting } = usePostAi(post);
  const isAi = !isDraft && ai.aiStatus === T.AI_STATUS.DONE;

  const thumbnailImage = thumbnail ? (
    <ImageWrapper>
      <Thumbnail src={thumbnail} alt="" />
    </ImageWrapper>
  ) : null;

  const date = isDraft ? updatedAt : publishedAt;
  const path = isDraft ? `${Page.WRITE}/${id}` : getPostPath(post);

  return (
    <Root>
      <Section href={path}>
        {thumbnailImage}
        <Inner>
          <Title>{title}</Title>
          <Content>{isAi ? ai.aiSummary : summary}</Content>
        </Inner>
      </Section>
      <Footer>
        {/* 서버와 브라우저가 그리는 사이에 시간이 넘어가면 글자가 달라질 수 있다. */}
        <time suppressHydrationWarning dateTime={date}>
          {formatRelative(date)}
        </time>
        {!isDraft && (
          <AiMark status={ai.aiStatus} isRequesting={isRequesting} onRequest={request} />
        )}
      </Footer>
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  width: '20rem',
  backgroundColor: dsPalette.themeWhite.toString(),
  borderRadius: Radius.LARGE,
  boxShadow: Shadow.CARD,
  margin: '1rem',
  overflow: 'hidden',
  transition: 'box-shadow 0.25s ease-in 0s, transform 0.25s ease-in 0s',

  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: Shadow.FLOATING,
  },

  [MediaQuery[T.Device.TABLET]]: {
    width: 'calc(50% - 2rem)',

    '&:hover': {
      transform: 'none',
      boxShadow: Shadow.FLOATING,
    },
  },

  [MediaQuery[T.Device.MOBILE]]: {
    margin: 0,
    width: '100%',

    '& + &': {
      marginTop: '1rem',
    },
  },
});

const ImageWrapper = styled.div({
  width: '100%',
  paddingTop: '60%',
  position: 'relative',
});

const Thumbnail = styled.img({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'block',
  objectFit: 'cover',
});

const Title = styled.h2({
  fontSize: '1.125rem',
  fontWeight: 700,
  margin: '0 0 .5rem',
  lineHeight: 1.5,
  wordBreak: 'break-word',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
});

const Inner = styled.div({
  padding: '1.25rem 1.25rem .5rem',
});

const Content = styled.p({
  fontSize: '.875rem',
  margin: 0,
  height: '5.25rem',
  color: dsPalette.typeSecond.toString(),
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: '-webkit-box',
  lineHeight: 1.5,
  WebkitLineClamp: '4',
  WebkitBoxOrient: 'vertical',
});

const Section = styled(Link)({
  display: 'flex',
  color: dsPalette.typePrimary.toString(),
  textDecoration: 'none',
  lineHeight: 1.5,
  flex: '1 1 0%',
  flexDirection: 'column',

  '&:focus-visible': {
    borderRadius: Radius.LARGE,
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
    outlineOffset: '-2px',
  },
});

const Footer = styled.div({
  display: 'flex',
  justifyContent: 'space-between',
  padding: '.5rem 1.25rem 1.25rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.75rem',
});

export default PostCard;
