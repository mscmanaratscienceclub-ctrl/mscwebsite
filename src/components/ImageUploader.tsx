'use client';

import { Button } from '@astryxdesign/core/Button';
import Image from 'next/image';
import { useRef, useState } from 'react';

type UploadState = {
  status: 'idle' | 'uploading' | 'done' | 'error';
  url: string | null;
};

type UploadResponse = { url?: string };

function isUploadResponse(value: unknown): value is UploadResponse {
  return typeof value === 'object' && value !== null;
}

/**
 * Image upload widget for cover art and profile photos.
 * Uploads directly to /api/upload and stores the returned local URL in a hidden input.
 * @param props - Labels, name, optional existing image URL, and preview shape.
 * @returns Upload widget with preview or file picker.
 */
export function ImageUploader(props: {
  name: string;
  label: string;
  currentUrl?: string | null;
  currentAlt?: string;
  removeLabel: string;
  uploadLabel: string;
  uploadingLabel: string;
  errorPrefix: string;
  shape?: 'cover' | 'avatar';
  scope?: 'public' | 'private';
}) {
  const [state, setState] = useState<UploadState>({
    status: props.currentUrl ? 'done' : 'idle',
    url: props.currentUrl ?? null,
  });
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setState((current) => ({ status: 'uploading', url: current.url }));

    const body = new FormData();
    body.append('file', file);
    body.append('scope', props.scope ?? 'private');

    try {
      const response = await fetch('/api/upload', { method: 'POST', body });
      const rawJson: unknown = await response.json();
      const json: UploadResponse = isUploadResponse(rawJson) ? rawJson : {};

      if (!response.ok || !json.url) {
        setState((current) => ({ status: 'error', url: current.url }));
      } else {
        setState({ status: 'done', url: json.url });
      }
    } catch {
      setState((current) => ({ status: 'error', url: current.url }));
    } finally {
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  function handleRemove() {
    setState({ status: 'idle', url: null });
  }

  const { url } = state;
  const avatar = props.shape === 'avatar';

  return (
    <div className={avatar ? 'image-uploader image-uploader-avatar' : 'image-uploader'}>
      <input type="hidden" name={props.name} value={url ?? ''} />

      {url ? (
        <div className="image-uploader-preview">
          <Image
            src={url}
            alt={props.currentAlt ?? props.label}
            width={avatar ? 96 : 320}
            height={avatar ? 96 : 180}
            className={
              avatar ? 'image-uploader-img image-uploader-img-avatar' : 'image-uploader-img'
            }
            unoptimized
          />
          <Button
            type="button"
            label={props.removeLabel}
            variant="ghost"
            size="sm"
            onClick={handleRemove}
          />
        </div>
      ) : (
        <label className="image-uploader-label">
          <span>{state.status === 'uploading' ? props.uploadingLabel : props.uploadLabel}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={state.status === 'uploading'}
            onChange={handleChange}
            className="image-uploader-input"
          />
        </label>
      )}

      {state.status === 'error' && (
        <p className="notice error" role="alert">
          {props.errorPrefix}
        </p>
      )}
    </div>
  );
}
