import { defineSources, type Article } from '@cspnews/core';
import type { Story, StoryArticle } from '@cspnews/grouping';
import { describe, expect, it } from 'vitest';

import { largestPhotoUrl, looksLikePhoto, pickImage } from './image.js';

const SOURCES = new Map(
  defineSources(
    (
      [
        ['aa-tr', 'Anadolu Ajansı', 'wire'],
        ['ntv', 'NTV', 'established'],
        ['sabah', 'Sabah', 'partisan'],
      ] as const
    ).map(([id, name, tier]) => ({
      id,
      name,
      kind: 'rss' as const,
      url: `https://${id}.example/feed`,
      homepage: `https://${id}.example`,
      sections: ['turkey' as const],
      language: 'tr',
      ownerGroup: id,
      camp: 'mainstream' as const,
      tier,
    })),
  ).map((source) => [source.id, source]),
);

function member(sourceId: string, imageUrl?: string, copyOf?: string): StoryArticle {
  const article: Article = {
    id: `${sourceId}-1`,
    sourceId,
    url: `https://${sourceId}.example/haber`,
    title: 'Başlık',
    summary: '',
    publishedAt: new Date('2026-11-11T08:00:00Z'),
    language: 'tr',
    sections: ['turkey'],
    ...(imageUrl ? { imageUrl } : {}),
  };
  return copyOf ? { article, copyOf } : { article };
}

function story(...articles: StoryArticle[]): Story {
  return {
    id: 's1',
    language: 'tr',
    sections: ['turkey'],
    articles,
    firstSeenAt: new Date('2026-11-11T08:00:00Z'),
    lastUpdatedAt: new Date('2026-11-11T08:00:00Z'),
  };
}

describe('pickImage', () => {
  it('prefers the strongest confirming outlet and credits it', () => {
    const image = pickImage(
      story(
        member('sabah', 'https://img.sabah.example/foto.jpg'),
        member('aa-tr', 'https://cdn.aa.example/uploads/deprem.jpg'),
      ),
      SOURCES,
      ['sabah', 'aa-tr'],
    );
    expect(image).toEqual({
      url: 'https://cdn.aa.example/uploads/deprem.jpg',
      sourceId: 'aa-tr',
      sourceName: 'Anadolu Ajansı',
      articleUrl: 'https://aa-tr.example/haber',
    });
  });

  it('prefers a confirming outlet over a stronger one that does not count', () => {
    const image = pickImage(
      story(
        member('aa-tr', 'https://cdn.aa.example/a.jpg'),
        member('ntv', 'https://ntv.example/b.jpg'),
      ),
      SOURCES,
      ['ntv'],
    );
    expect(image?.sourceId).toBe('ntv');
  });

  it('skips logos and placeholders, and returns nothing without a real photo', () => {
    expect(
      pickImage(
        story(
          member('aa-tr', 'https://cdn.aa.example/static/logo.png'),
          member('ntv', 'https://ntv.example/images/default-share.jpg'),
          member('sabah'),
        ),
        SOURCES,
        ['aa-tr', 'ntv', 'sabah'],
      ),
    ).toBeUndefined();
  });
});

describe('looksLikePhoto', () => {
  it('accepts news photos, even on hosts named like assets', () => {
    expect(looksLikePhoto('https://icon-cdn.example/2026/11/deprem-malatya.jpg')).toBe(true);
    expect(looksLikePhoto('https://cdn.example/photos/logolu-tisort.jpg')).toBe(true);
  });

  it('rejects logos, icons, vector and animated images, and bad URLs', () => {
    expect(looksLikePhoto('https://cdn.example/assets/logo.png')).toBe(false);
    expect(looksLikePhoto('https://cdn.example/brand/site_logo_2x.png')).toBe(false);
    expect(looksLikePhoto('https://cdn.example/a/b.svg')).toBe(false);
    expect(looksLikePhoto('https://cdn.example/spacer.gif')).toBe(false);
    expect(looksLikePhoto('not a url')).toBe(false);
  });

  it('rejects hosts that stamp their logo on every photo', () => {
    expect(looksLikePhoto('https://i.guim.co.uk/img/media/abc/master/3334.jpg?width=140')).toBe(
      false,
    );
  });

  it('rejects pictures named as drawn: graphics, illustrations, stock images', () => {
    expect(looksLikePhoto('https://images.ntv.com.tr/images/1LD_Social_Graphics_16x9.jpg')).toBe(
      false,
    );
    expect(looksLikePhoto('https://cdn.example/2026/11/temsili-deprem.jpg')).toBe(false);
    expect(looksLikePhoto('https://cdn.example/ai-illustration-2026.jpg')).toBe(false);
  });

  it('rejects France 24 broadcast frames and title cards, but keeps its agency photos', () => {
    const f24 = 'https://s.france24.com/media/display/1271aa7c/w:1024/p:16x9/';
    expect(looksLikePhoto(`${f24}EN-20261116-100244-100739-CS-01.jpg`)).toBe(false);
    expect(looksLikePhoto(`${f24}mini-apec.png`)).toBe(false);
    expect(
      looksLikePhoto(`${f24}2026-11-28T051224Z-1681141522-RC2RWOA8RD0E-RTRMADP-3-TAIWAN.jpg`),
    ).toBe(true);
    expect(looksLikePhoto(`${f24}AP26200564414743.jpg`)).toBe(true);
  });

  it('rejects Webrazzi header graphics', () => {
    expect(looksLikePhoto('https://cdn.webrazzi.com/uploads/2026/11/astra-sol-623.png')).toBe(
      false,
    );
  });
});

describe('largestPhotoUrl', () => {
  it('asks the BBC image server for its 976px copy', () => {
    expect(
      largestPhotoUrl('https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/53ad/live/x.jpg'),
    ).toBe('https://ichef.bbci.co.uk/ace/standard/976/cpsprodpb/53ad/live/x.jpg');
    expect(largestPhotoUrl('https://ichef.bbci.co.uk/news/240/cpsprodpb/x.jpg')).toBe(
      'https://ichef.bbci.co.uk/news/976/cpsprodpb/x.jpg',
    );
  });

  it('leaves other photos as they are', () => {
    const url = 'https://cdn.example/photo.jpg?w=240';
    expect(largestPhotoUrl(url)).toBe(url);
  });
});
