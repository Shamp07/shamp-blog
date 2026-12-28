import React from 'react';
import dynamic from 'next/dynamic';
import axios from 'axios';
import type { UploadImgEvent } from 'md-editor-rt';

const WrappedEditor = dynamic(() => import('./WrappedEditor'), { ssr: false });

interface Props {
  content: string;
  onChange(value: string): void;
}

const uploadImage = async (file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await axios.post<string>('/api/images', formData);
  return data;
};

// 서버가 업로드 시각을 파일 이름으로 쓰기 때문에, 이름이 겹치지 않게 한 장씩 차례로 올린다.
const onUploadImg: UploadImgEvent = async (files, callback) => {
  for (const file of files) {
    const url = await uploadImage(file);
    callback([{ url, alt: file.name, title: '' }]);
  }
};

const Editor = ({ content, onChange }: Props) => (
  <WrappedEditor
    value={content}
    placeholder="내용을 입력해주세요..."
    style={{ height: '70vh' }}
    onChange={onChange}
    onUploadImg={onUploadImg}
  />
);

export default Editor;
