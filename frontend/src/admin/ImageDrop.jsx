// Click-or-drop image picker with live preview
import { useEffect, useRef, useState } from 'react';

export default function ImageDrop({ current, onFile, square, hint }) {
  const [preview, setPreview] = useState(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pick(file) {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onFile(file);
  }

  const src = preview || current;
  return (
    <label className={'thumb-drop' + (square ? ' square' : '') + (drag ? ' drag' : '')}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}>
      {src && <img src={src} alt="" />}
      <span>Click or drop {square ? 'a photo' : 'an image'}<br /><small>{hint}</small></span>
      <input ref={inputRef} type="file" accept="image/*" onChange={e => pick(e.target.files[0])} />
    </label>
  );
}
