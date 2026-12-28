import React, { MouseEvent, ChangeEvent, KeyboardEvent, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { observer, useLocalObservable } from 'mobx-react-lite';
import styled from '@emotion/styled';

import * as T from '@types';
import dsPalette from '@constants/ds-palette';
import { usePostForEdit } from '@hooks/post';
import PostWriter from './PostWriter';
import PostPreview from './PostPreview';

interface Form {
  inputs: {
    title: string;
    tag: string;
    content: string | null;
  };
  tags: string[];
  onChange(event: ChangeEvent<HTMLInputElement>): void;
  onChangeContent(value: string): void;
  onKeyPress(event: KeyboardEvent<HTMLInputElement>): void;
  onDelete(event: MouseEvent<HTMLElement>): void;
  onLoadEditPost(post: Omit<T.EditPost, 'postStatus'>): void;
}

const PostEditor = () => {
  const router = useRouter();

  const form = useLocalObservable<Form>(() => ({
    inputs: {
      title: '',
      tag: '',
      content: null,
    },
    tags: [],
    onChange(event) {
      this.inputs = {
        ...this.inputs,
        [event.target.name]: event.target.value,
      };
    },
    onChangeContent(value) {
      this.inputs.content = value;
    },
    onKeyPress(event) {
      const {
        tags,
        inputs: { tag },
      } = this;
      if (event.key === 'Enter' && tag) {
        if (!tags.includes(this.inputs.tag)) tags.push(tag);
        this.inputs.tag = '';
      }
    },
    onDelete(event) {
      const idx = this.tags.indexOf(event.currentTarget.innerText);
      if (idx > -1) this.tags.splice(idx, 1);
    },
    onLoadEditPost(post) {
      const { title, content, tags } = post;
      this.inputs = {
        title,
        content,
        tag: '',
      };
      this.tags = tags;
    },
  }));

  const { data, isSuccess } = usePostForEdit();
  const isNew = !router.query.id;

  useEffect(() => {
    if (isSuccess && data) {
      const { id, title, content, tags } = data;

      form.onLoadEditPost({
        id,
        title,
        content,
        tags,
      });
    } else if (isNew) {
      form.onChangeContent('');
    }
  }, [form, isNew, isSuccess, data]);

  if (!isNew && !isSuccess) return null;

  return (
    <Root>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono&display=swap"
          rel="stylesheet"
        />
      </Head>
      <PostWriter
        title={form.inputs.title}
        tag={form.inputs.tag}
        tags={form.tags}
        content={form.inputs.content}
        onChange={form.onChange}
        onChangeContent={form.onChangeContent}
        onKeyPress={form.onKeyPress}
        onDelete={form.onDelete}
      />
      <PostPreview title={form.inputs.title} content={form.inputs.content} />
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  position: 'absolute',
  width: '100%',
  height: '100%',
  top: 0,
  background: dsPalette.themeWhite.toString(),
});

export default observer(PostEditor);
