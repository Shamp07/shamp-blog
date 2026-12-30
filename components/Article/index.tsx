import React, { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { observer } from 'mobx-react-lite';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import styled from '@emotion/styled';
import axios from 'axios';

import dsPalette from '@constants/ds-palette';
import { AUTHOR, SITE_URL } from '@constants/site';
import PolishModal from '@components/PolishModal';
import Seo from '@components/Seo';
import AiMark from '@atoms/AiMark';
import Viewer from '@atoms/Viewer';
import stores from '@stores';
import * as T from '@types';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import { getPostPath, Page } from '@utilities/route';
import { formatRelative } from '@utilities/date';
import { usePostAi } from '@hooks/ai';
import { useAuth } from '@hooks/auth';
import { POST_LIST_KEY, useViewCount } from '@hooks/post';
import { useToc } from '@hooks/toc';
import { getReadingMinutes } from '@utilities/readingTime';
import AdminMenu from './AdminMenu';
import ContentTabs from './ContentTabs';
import Neighbors from './Neighbors';
import Toc from './Toc';

// 관리자가 열 때만 필요하므로 방문자가 받는 파일에서 뺀다.
const CompareDialog = dynamic(() => import('./CompareDialog'), { ssr: false });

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

  const { id, title, publishedAt, updatedAt, tags, thumbnail } = post;
  const viewCount = useViewCount(post);

  const { ai, request, isRequesting, remove, isRemoving } = usePostAi(post);
  const [isAiChosen, setIsAiChosen] = useState<boolean>();
  const [isPolishOpen, setIsPolishOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // 읽는 도중에 다듬은 글이 도착해도 본문을 저절로 바꾸지 않는다. 직접 고르거나 다시 들어오면 보인다.
  const isAiFirst = post.aiStatus === T.AI_STATUS.DONE;
  const hasAi = ai.aiStatus === T.AI_STATUS.DONE;
  const isAi = hasAi && (isAiChosen ?? isAiFirst);
  const content = (isAi && ai.aiContent) || post.content;
  const summary = post.aiSummary ?? post.summary;

  const toc = useToc(contentRef, content);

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
    // 직접 요청했다면 다 되는 대로 다듬은 글을 보여 준다.
    setIsAiChosen(true);
  };

  const onRemoveAi = () => {
    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: '다듬은 글을 삭제할까요?',
      description: '다듬은 글만 지우고 원문은 그대로 둡니다. 필요하면 다시 다듬을 수 있습니다.',
      confirmText: '다듬은 글 삭제',
      isDanger: true,
      callback: remove,
    });
  };

  const isAdmin = userData?.role === T.USER_ROLE.ADMIN;

  const tagList = tags.map((tag) => (
    <Tag href={Page.HOME} key={tag}>
      {tag}
    </Tag>
  ));

  const description = summary.replace(/\s+/g, ' ').trim().substring(0, 150) || title;
  const path = getPostPath(post);
  const url = `${SITE_URL}${path}`;
  const author = { '@type': 'Person', ...AUTHOR };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    image: thumbnail ? [thumbnail] : undefined,
    datePublished: publishedAt,
    dateModified: updatedAt,
    keywords: tags.length ? tags : undefined,
    inLanguage: 'ko-KR',
    mainEntityOfPage: url,
    url,
    author,
    publisher: author,
  };

  return (
    <Root>
      <Seo
        title={title}
        description={description}
        path={path}
        image={thumbnail}
        article={{ publishedAt, updatedAt, tags }}
        jsonLd={jsonLd}
      />
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono&display=swap"
          rel="stylesheet"
        />
      </Head>
      <Container>
        <header>
          <TagWrapper>{tagList}</TagWrapper>
          <Title>{title}</Title>
          <DetailWrapper>
            <Details>
              {/* 서버와 브라우저가 그리는 사이에 시간이 넘어가면 글자가 달라질 수 있다. */}
              <time suppressHydrationWarning dateTime={publishedAt}>
                {formatRelative(publishedAt)}
              </time>
              <span>읽는 시간 {getReadingMinutes(content)}분</span>
              <span>조회 {viewCount.toLocaleString('ko-KR')}</span>
            </Details>
            {isAdmin && (
              <AdminMenu
                canPolish={!ai.aiStatus && !isRequesting}
                canCompare={hasAi && Boolean(ai.aiContent)}
                canRemoveAi={hasAi && !isRemoving}
                onEdit={onEdit}
                onPolish={() => setIsPolishOpen(true)}
                onCompare={() => setIsCompareOpen(true)}
                onRemoveAi={onRemoveAi}
                onDelete={onDelete}
              />
            )}
          </DetailWrapper>
          <ContentBar>
            {hasAi ? (
              <ContentTabs isAi={isAi} onChange={setIsAiChosen} />
            ) : (
              <AiMark status={ai.aiStatus} isRequesting={isRequesting} onRequest={onRequestAi} />
            )}
          </ContentBar>
        </header>
        <Content ref={contentRef}>
          <Viewer content={content} />
        </Content>
      </Container>
      {isPolishOpen && (
        <PolishModal onSubmit={onRequestAi} onClose={() => setIsPolishOpen(false)} />
      )}
      {isCompareOpen && ai.aiContent && (
        <CompareDialog
          original={post.content}
          polished={ai.aiContent}
          onClose={() => setIsCompareOpen(false)}
        />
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
  padding: '3.5rem 3rem',
  borderRadius: Radius.LARGE,
  background: dsPalette.themeWhite.toString(),
  boxShadow: Shadow.CARD,

  [MediaQuery[T.Device.TABLET]]: {
    padding: '3rem 2rem',
  },

  // 좁은 화면에서는 본문 폭을 줄이지 않도록 카드 여백 없이 화면을 가득 채운다.
  [MediaQuery[T.Device.MOBILE]]: {
    padding: '1.75rem 1rem 2rem',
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
  fontSize: '2.75rem',
  lineHeight: 1.35,
  letterSpacing: '-.004em',
  marginTop: 0,
  fontWeight: 800,
  marginBottom: '1.25rem',
  wordBreak: 'keep-all',

  [MediaQuery[T.Device.TABLET]]: {
    fontSize: '2.25rem',
  },

  [MediaQuery[T.Device.MOBILE]]: {
    fontSize: '1.875rem',
    marginBottom: '.875rem',
  },
});

const DetailWrapper = styled.div({
  display: 'flex',
  gap: '.5rem',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: '2rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.9375rem',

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

const TagWrapper = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.5rem',
  marginBottom: '1rem',

  '&:empty': {
    display: 'none',
  },
});

const Tag = styled(Link)({
  display: 'inline-flex',
  alignItems: 'center',
  height: '1.75rem',
  padding: '0 .75rem',
  borderRadius: '.875rem',
  background: dsPalette.themePrimarySoft.toString(),
  color: dsPalette.themePrimary.toString(),
  fontSize: '.875rem',
  fontWeight: 600,
  textDecoration: 'none',

  [MediaQuery[T.Device.MOBILE]]: {
    height: '1.625rem',
    padding: '0 .625rem',
    fontSize: '.8125rem',
  },
});

// 글 정보와 본문을 나누는 선. 그 위에 본문을 바꾸는 탭이나 다듬기 상태를 놓는다.
const ContentBar = styled.div({
  marginTop: '1.75rem',
  borderBottom: `1px solid ${dsPalette.border.toString()}`,
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',

  [MediaQuery[T.Device.MOBILE]]: {
    marginTop: '1rem',
  },

  // 탭이 아닌 상태 표시
  '& > output, & > button': {
    height: '2.75rem',
  },
});

const Content = styled.div({
  marginTop: '2.5rem',

  [MediaQuery[T.Device.MOBILE]]: {
    marginTop: '1.75rem',
  },
});

export default observer(Article);
