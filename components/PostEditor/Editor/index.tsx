import React from 'react';
import dynamic from 'next/dynamic';
import axios from 'axios';

const WrappedEditor = dynamic(() => import('./WrappedEditor'), { ssr: false });

interface Props {
  content: string;
  onChange(value: string): void;
}

const addImageBlobHook = async (blob: Blob, callback: (url: string) => void) => {
  const formData = new FormData();
  formData.append('image', blob);
  const { data } = await axios.post('/api/images', formData, {
    headers: {
      'Content-type': 'multipart/form-data',
    },
  });
  callback(data);
};

const Editor = ({ content, onChange }: Props) => (
  <WrappedEditor
    initialValue={content}
    placeholder="내용을 입력해주세요..."
    hideModeSwitch
    initialEditType="markdown"
    height="70vh"
    onChange={onChange}
    hooks={{ addImageBlobHook }}
  />
);

export default Editor;
