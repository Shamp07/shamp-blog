import React from 'react';
import dynamic from 'next/dynamic';
import axios, { isAxiosError } from 'axios';
import type { UploadImgEvent } from 'md-editor-rt';

import * as T from '@types';

const WrappedEditor = dynamic(() => import('./WrappedEditor'), { ssr: false });

interface Props {
  content: string;
  onChange(value: string): void;
  onError(message: string): void;
}

const uploadImage = async (file: File) => {
  const { name, type } = file;
  const { data } = await axios.post<T.ImageUpload>('/api/images', { name, type });
  await axios.put(data.uploadUrl, file, { headers: { 'Content-Type': type } });
  return data.imageUrl;
};

const getUploadErrorMessage = (error: unknown) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;

  if (status === 401) return '로그인이 만료되었습니다. 새 탭에서 로그인한 뒤 다시 올려 주세요.';
  return '이미지를 올리지 못했습니다. 잠시 후 다시 시도해 주세요.';
};

const Editor = ({ content, onChange, onError }: Props) => {
  // 서버가 업로드 시각을 파일 이름으로 쓰기 때문에, 이름이 겹치지 않게 한 장씩 차례로 올린다.
  const onUploadImg: UploadImgEvent = async (files, callback) => {
    onError('');
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        callback([{ url, alt: file.name, title: '' }]);
      }
    } catch (error) {
      onError(getUploadErrorMessage(error));
    }
  };

  return (
    <WrappedEditor
      value={content}
      placeholder="내용을 입력해주세요..."
      style={{ height: '100%' }}
      onChange={onChange}
      onUploadImg={onUploadImg}
    />
  );
};

export default Editor;
