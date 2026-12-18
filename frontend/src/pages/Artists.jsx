import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/Img';
import { Wrap } from '../components/Section';
import Listing from './Listing';
import { site } from '../lib/catalog';

export function Artists() {
  return (
    <Wrap className="py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Artists of COSMORA</h1>
      <p className="text-sm text-neutral-500 mt-1 mb-8 max-w-xl">Independent illustrators and studios whose work turns everyday carry into something personal.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {site.artists.map((a) => (
          <Link key={a.slug} to={`/artists/${a.slug}`} className="group grid grid-cols-[1fr_1.2fr] bg-mist items-center">
            <div className="p-5"><p className="h-display text-xl leading-tight">{a.name}</p><p className="text-xs text-neutral-500 mt-1">{a.style}</p><p className="text-[11px] font-bold uppercase tracking-[0.15em] mt-4 border-b border-ink inline-block">Explore</p></div>
            <div className="aspect-square"><Img src={a.image} alt={a.name} className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-105 transition duration-500" /></div>
          </Link>
        ))}
      </div>
    </Wrap>
  );
}

export function ArtistPage() {
  const { slug } = useParams();
  const a = site.artists.find((x) => x.slug === slug);
  if (!a) return <Wrap className="py-24 text-center"><h1 className="h-display text-3xl">Artist not found</h1></Wrap>;
  return <Listing title={a.name} subtitle={`${a.style} — shop the artist series.`} base={{ tag: 'style' }} crumbs={[['Artists', '/artists'], [a.name]]} />;
}
