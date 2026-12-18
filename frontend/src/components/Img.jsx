import React, { useState } from 'react';

const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#efefec'/><g fill='none' stroke='#b8b8b2' stroke-width='6'><rect x='130' y='140' width='140' height='120' rx='10'/><circle cx='175' cy='185' r='14'/><path d='M135 250l50-45 40 32 25-20 20 33'/></g></svg>`);

export default function Img({ src, alt, className = '', ...rest }) {
  const [bad, setBad] = useState(false);
  return (
    <img src={bad || !src ? PLACEHOLDER : src} alt={alt} loading="lazy" referrerPolicy="no-referrer"
      onError={() => setBad(true)} className={className} {...rest} />
  );
}
