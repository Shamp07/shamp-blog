import React, { useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { observer } from 'mobx-react-lite';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import styled from '@emotion/styled';
import axios from 'axios';

import dsPalette from '@constants/ds-palette';
import PolishModal from '@components/PolishModal';
import AiMark from '@atoms/AiMark';
import Button from '@atoms/Button';
import Viewer from '@atoms/Viewer';
import stores from '@stores';
import * as T from '@types';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import { Page } from '@utilities/route';
import { formatRelative } from '@utilities/date';
import { usePostAi } from '@hooks/ai';
import { useAuth } from '@hooks/auth';
import { POST_LIST_KEY } from '@hooks/post';
import { usePreferAi } from '@hooks/preference';
import { useToc } from '@hooks/toc';
import { getReadingMinutes } from '@utilities/readingTime';
import AiToggle from './AiToggle';
import Neighbors from './Neighbors';
import Toc from './Toc';

const ARTICLE_TITLE_SUFFIX = ' - Shamp Blog';

interface Props {
  post: T.Post;
  neighbors?: T.PostNeighbors;
}

const Article = ({ post, neighbors }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { utilStore } = stores();

  const { data: userData } = useAuth();

  const mutation = useMutation({
    mutationFn: (id: string) => axios.delete('/api/posts', { params: { id } }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: [POST_LIST_KEY] });
      return router.push(Page.HOME);
    },
  });

  const contentRef = useRef<HTMLDivElement>(null);

  const { id, title, publishedAt, tags, thumbnail, viewCount } = post;

  const { ai, request, isRequesting, remove, isRemoving } = usePostAi(post);
  const { preferAi } = usePreferAi();
  // 이 글에서 직접 고른 쪽. 헤더의 설정을 바꾸면 설정을 따른다.
  const [choice, setChoice] = useState<{ isAi: boolean; preferAi: boolean }>();
  const [isPolishOpen, setIsPolishOpen] = useState(false);

  // 읽는 도중에 AI 글이 도착해도 본문을 저절로 바꾸지 않는다. 직접 고르거나 다시 들어오면 보인다.
  const isAiFirst = preferAi && post.aiStatus === T.AI_STATUS.DONE;
  const hasAi = ai.aiStatus === T.AI_STATUS.DONE;
  const isAi = hasAi && (choice?.preferAi === preferAi ? choice.isAi : isAiFirst);
  const content = (isAi && ai.aiContent) || post.content;
  const summary = post.aiSummary ?? post.summary;

  const toc = useToc(contentRef, content);

  const onChoose = (value: boolean) => setChoice({ isAi: value, preferAi });

  const onEdit = () => {
    router.push(`${Page.WRITE}/${id}`);
  };

  const onDelete = () => {
    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: '글을 삭제할까요?',
      description: '삭제한 글은 블로그에서 다시 볼 수 없습니다.',
      confirmText: '삭제',
      isDanger: true,
      callback: () => mutation.mutate(id),
    });
  };

  const onRequestAi = (instruction: string) => {
    request(instruction);
    // 직접 요청했다면 다 되는 대로 AI 글을 보여 준다.
    onChoose(true);
  };

  const onRemoveAi = () => {
    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: 'AI 글을 삭제할까요?',
      description:
        'AI가 다듬은 글만 지우고 원문은 그대로 둡니다. 필요하면 다시 다듬을 수 있습니다.',
      confirmText: 'AI 글 삭제',
      isDanger: true,
      callback: remove,
    });
  };

  const isAdmin = userData?.role === T.USER_ROLE.ADMIN;

  const options = isAdmin ? (
    <>
      {!ai.aiStatus && !isRequesting && (
        <Button variant="secondary" size="small" onClick={() => setIsPolishOpen(true)}>
          AI로 다듬기
        </Button>
      )}
      {hasAi && (
        <Button variant="dangerSoft" size="small" onClick={onRemoveAi} disabled={isRemoving}>
          AI 글 삭제
        </Button>
      )}
      <Button variant="secondary" size="small" onClick={onEdit}>
        수정
      </Button>
      <Button variant="dangerSoft" size="small" onClick={onDelete}>
        삭제
      </Button>
    </>
  ) : null;

  const tagList = tags.map((tag) => (
    <Tag href={Page.HOME} key={tag}>
      {tag}
    </Tag>
  ));

  const description = summary.replace(/\n/g, ' ').trim().substring(0, 150);
  const path = router.asPath.split('?')[0].split('#')[0];

  return (
    <Root>
      <Head>
        <title>{`${title}${ARTICLE_TITLE_SUFFIX}`}</title>
        <meta property="title" content={title} key="title" />
        <meta property="og:title" content={title} key="og-title" />
        <meta property="twitter:title" content={title} />
        <meta name="description" content={description} key="description" />
        <meta property="og:description" content={description} key="og-description" />
        <meta property="twitter:description" content={description} />
        <meta property="og:url" content={`${process.env.NEXT_PUBLIC_SITE_URL}${path}`} />
        <meta property="og:type" content="article" key="og-type" />
        {thumbnail && <meta property="og:image" content={thumbnail} key="og-image" />}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono&display=swap"
          rel="stylesheet"
        />
      </Head>
      <Container>
        <header>
          <AiMarkWrapper>
            <AiMark status={ai.aiStatus} isRequesting={isRequesting} onRequest={onRequestAi} />
          </AiMarkWrapper>
          <Title>{title}</Title>
          <DetailWrapper>
            <Details>
              <time dateTime={publishedAt}>{formatRelative(publishedAt)}</time>
              <span>읽는 시간 {getReadingMinutes(content)}분</span>
              <span>조회 {viewCount.toLocaleString('ko-KR')}</span>
            </Details>
            <OptionWrapper>
              {hasAi && <AiToggle isAi={isAi} onChange={onChoose} />}
              {options}
            </OptionWrapper>
          </DetailWrapper>
          <TagWrapper>{tagList}</TagWrapper>
        </header>
        <Content ref={contentRef}>
          <Viewer content={content} />
        </Content>
      </Container>
      {isPolishOpen && (
        <PolishModal onSubmit={onRequestAi} onClose={() => setIsPolishOpen(false)} />
      )}
      {neighbors && <Neighbors {...neighbors} />}
      <TocWrapper>
        <Toc {...toc} />
      </TocWrapper>
    </Root>
  );
};

const ARTICLE_WIDTH = 864;
const TOC_WIDTH = 224;
const TOC_GAP = 32;

const Root = styled.div({
  position: 'relative',
  width: `${ARTICLE_WIDTH}px`,
  margin: '3.5rem 0',

  [MediaQuery[T.Device.TABLET]]: {
    width: 'calc(100% - 2rem)',
    margin: '1rem 0',
  },

  [MediaQuery[T.Device.MOBILE]]: {
    width: '100%',
    margin: '.5rem 0 1rem',
  },
});

const Container = styled.article({
  boxSizing: 'border-box',
  padding: '4rem 3rem',
  borderRadius: Radius.LARGE,
  background: dsPalette.themeWhite.toString(),
  boxShadow: Shadow.CARD,

  [MediaQuery[T.Device.TABLET]]: {
    padding: '3rem 2rem',
  },

  // 좁은 화면에서는 본문 폭을 줄이지 않도록 카드 여백 없이 화면을 가득 채운다.
  [MediaQuery[T.Device.MOBILE]]: {
    padding: '2rem 1rem',
    borderRadius: 0,
  },
});

// 본문은 가운데 그대로 두고, 오른쪽 여백이 충분할 때만 목차를 보여 준다.
const TocWrapper = styled.aside({
  position: 'absolute',
  top: 0,
  bottom: 0,
  left: `calc(100% + ${TOC_GAP}px)`,
  width: `${TOC_WIDTH}px`,

  [`@media(max-width: ${ARTICLE_WIDTH + (TOC_GAP + TOC_WIDTH + 16) * 2}px)`]: {
    display: 'none',
  },
});

const Title = styled.h1({
  fontSize: '3rem',
  lineHeight: 1.5,
  letterSpacing: '-.004em',
  marginTop: 0,
  fontWeight: 800,
  marginBottom: '2rem',
  wordBreak: 'keep-all',

  [MediaQuery[T.Device.TABLET]]: {
    fontSize: '2.25rem',
  },
});

const DetailWrapper = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.75rem 1rem',
  justifyContent: 'space-between',
  alignItems: 'center',
  minHeight: '2rem',
  color: dsPalette.typeSecond.toString(),

  [MediaQuery[T.Device.MOBILE]]: {
    fontSize: '.875rem',
  },
});

const DETAIL_GAP = '1.25rem';

// 항목마다 앞에 중앙점을 두고, 줄 맨 앞에 오는 점은 왼쪽으로 밀어 잘라낸다.
// 그래서 좁은 화면에서 줄이 바뀌어도 점으로 시작하는 줄이 생기지 않는다.
const Details = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  rowGap: '.25rem',
  marginLeft: `-${DETAIL_GAP}`,
  clipPath: `inset(0 0 0 ${DETAIL_GAP})`,

  '& > *': {
    position: 'relative',
    paddingLeft: DETAIL_GAP,
    whiteSpace: 'nowrap',

    '&::before': {
      content: '""',
      position: 'absolute',
      top: '50%',
      left: `calc(${DETAIL_GAP} / 2)`,
      width: '3px',
      height: '3px',
      borderRadius: '50%',
      background: 'currentColor',
      transform: 'translate(-50%, -50%)',
    },
  },
});

const OptionWrapper = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.5rem',
});

const TagWrapper = styled.div({
  marginTop: '.875rem',
  marginBottom: '-.875rem',
  minHeight: '.875rem',
});

const Tag = styled(Link)({
  marginBottom: '.875rem',
  background: dsPalette.surface.toString(),
  paddingLeft: '1rem',
  paddingRight: '1rem',
  height: '2rem',
  borderRadius: '1rem',
  display: 'inline-flex',
  alignItems: 'center',
  marginRight: '.875rem',
  color: dsPalette.themePrimary.toString(),
  textDecoration: 'none',
  fontWeight: 500,
  fontSize: '1rem',

  [MediaQuery[T.Device.MOBILE]]: {
    height: '1.5rem',
    fontSize: '.75rem',
    borderRadius: '.75rem',
    paddingLeft: '.75rem',
    paddingRight: '.75rem',
    marginRight: '.5rem',
    marginBottom: '.5rem',
  },
});

const AiMarkWrapper = styled.div({
  marginBottom: '.5rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',

  '&:empty': {
    display: 'none',
  },
});

const Content = styled.div({
  marginTop: '4rem',

  [MediaQuery[T.Device.MOBILE]]: {
    marginTop: '3rem',
  },
});

export default observer(Article);
