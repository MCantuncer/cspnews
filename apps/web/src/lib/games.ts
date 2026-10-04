/**
 * Games, the site's third place (docs/design/decisions/games-home.md): a home page that lists the
 * two daily games, each a section of its own.
 */
import type { Level } from '@cspnews/songgame';

import type { InterfaceLanguage } from './evidence';
import { localePath } from './locale';

const WORDS = {
  en: {
    title: 'Games',
    lede: 'Two short games, new every day at midnight, Istanbul time.',
    allGames: 'All games',
    word: 'Five Letters',
    wordWhat:
      'Find the day’s five-letter word in six tries. Green is the right spot, yellow is elsewhere in the word.',
    wordIn: 'Play in',
    song: 'What’s Playing?',
    songWhat:
      'Four songs a day. Each starts with 0.1 s of sound; the less you hear before you name it, the more it scores.',
    levelWhat: {
      easy: 'The songs everyone knows.',
      hard: 'Known songs, not the first hit you think of.',
    } as Record<Level, string>,
    play: 'Play',
  },
  tr: {
    title: 'Oyunlar',
    lede: 'İki kısa oyun, her gece yarısı İstanbul saatiyle yenilenir.',
    allGames: 'Tüm oyunlar',
    word: 'Beş Harf',
    wordWhat:
      'Günün beş harfli kelimesini altı denemede bul. Yeşil doğru yer, sarı kelimede başka bir yer.',
    wordIn: 'Oyna:',
    song: 'Ne Çalıyor?',
    songWhat:
      'Her gün dört şarkı. Her biri 0,1 saniyelik sesle başlar; ne kadar az dinleyip bilirsen o kadar puan.',
    levelWhat: {
      easy: 'Herkesin bildiği şarkılar.',
      hard: 'Bilinen ama ilk akla gelmeyen şarkılar.',
    } as Record<Level, string>,
    play: 'Oyna',
  },
};

export type GamesWords = (typeof WORDS)['en'];
export const gamesWordsFor = (lang: InterfaceLanguage): GamesWords => WORDS[lang];
export const gamesPath = (lang: InterfaceLanguage): string => localePath('/games', lang);
