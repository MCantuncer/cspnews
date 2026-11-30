import type { WrittenStory } from '@cspnews/core';

import { ILLUSTRATION_TOPICS, type IllustrationTopic } from './illustrations.js';

/**
 * Which house illustration a story gets (docs/design/decisions/illustrations.md), by rules
 * only: the first topic, in order, whose words appear in the title, short title or first
 * summary line of either version. A story that matches nothing gets no illustration.
 *
 * A word matches at its start, so Turkish endings still match (`mahkeme` finds
 * `mahkemesi`). A word that ends in `$` must also end there (`ai$` is not `aid`).
 */
const WORDS: Readonly<Record<IllustrationTopic, readonly string[]>> = {
  earthquake: [
    'earthquake',
    'quake',
    'tremor',
    'aftershock',
    'seismic',
    'deprem',
    'artçı',
    'sarsıntı',
  ],
  storm: [
    'storm',
    'flood',
    'hurricane',
    'typhoon',
    'cyclone',
    'heavy rain',
    'blizzard',
    'heatwave',
    'fırtına',
    'sel$',
    'sele$',
    'selde',
    'kasırga',
    'tayfun',
    'sağanak',
    'kar yağış',
    'sıcak hava dalga',
  ],
  space: [
    'space agency',
    'spacecraft',
    'space station',
    'outer space',
    'spacex',
    'starship',
    'rocket',
    'nasa',
    'orbit',
    'satellite',
    'astronaut',
    'moon$',
    'mars$',
    'uzay',
    'roket',
    'uydu$',
    'uydusu',
    'uydular',
    'yörünge',
    'astronot',
  ],
  health: [
    'hospital',
    'virus',
    'outbreak',
    'vaccine',
    'disease',
    'ebola',
    'epidemic',
    'pandemic',
    'cancer',
    'hastane',
    'virüs',
    'salgın',
    'aşı$',
    'aşısı',
    'hastalı',
    'kanser',
  ],
  election: [
    'election',
    'elected$',
    'elects$',
    'vote',
    'voters',
    'ballot',
    'polls$',
    'referendum',
    'seçim',
    'seçmen',
    'sandık',
    'oy$',
    'oyl',
    'referandum',
  ],
  court: [
    'court',
    'judge',
    'trial',
    'prosecutor',
    'indictment',
    'lawsuit',
    'sued$',
    'sues$',
    'verdict',
    'sentenced',
    'convicted',
    'probe',
    'investigation',
    'arrest',
    'detained',
    'mahkeme',
    'dava',
    'savcı',
    'iddianame',
    'hakim',
    'hâkim',
    'yargı',
    'tutukla',
    'gözaltı',
    'soruşturma',
    'kovuşturma',
    'hapis',
  ],
  parliament: [
    'parliament',
    'lawmakers',
    'mps$',
    'senate',
    'congress',
    'lower house',
    'immunity',
    'meclis',
    'tbmm',
    'milletvekil',
    'dokunulmazlı',
    'kanun teklif',
    'yasa teklif',
    'yasa tasarı',
  ],
  broadcast: [
    'broadcast',
    'tv rights',
    'television rights',
    'streaming rights',
    'yayın hak',
    'yayıncı',
    'yayın ihale',
  ],
  football: [
    'football',
    'soccer',
    'süper lig',
    'premier league',
    'champions league',
    'europa league',
    'la liga',
    'serie a$',
    'bundesliga',
    'world cup',
    'fifa',
    'uefa',
    'futbol',
    'şampiyonlar ligi',
    'dünya kupası',
    'galatasaray',
    'fenerbahçe',
    'beşiktaş',
    'trabzonspor',
  ],
  diplomacy: [
    'talks',
    'summit',
    'ceasefire',
    'truce',
    'peace',
    'negotiat',
    'foreign minister',
    'sanction',
    'diplomat',
    'görüşme',
    'zirve',
    'ateşkes',
    'barış anlaşma',
    'barış görüşme',
    'müzakere',
    'dışişleri',
    'yaptırım',
    'diplomat',
  ],
  energy: [
    'oil$',
    'gas$',
    'energy',
    'electricity',
    'power plant',
    'power grid',
    'opec',
    'nuclear plant',
    'petrol',
    'doğalgaz',
    'doğal gaz',
    'enerji',
    'elektrik',
    'santral',
  ],
  transport: [
    'flight',
    'airline',
    'airport',
    'aircraft',
    'plane$',
    'rail',
    'train$',
    'trains$',
    'uçuş',
    'havayol',
    'havalimanı',
    'uçak',
    'tren$',
    'treni',
    'trenle',
    'demiryol',
  ],
  markets: [
    'inflation',
    'interest rate',
    'central bank',
    'stocks$',
    'stock market',
    'shares',
    'market$',
    'markets$',
    'economy',
    'gdp$',
    'bond',
    'valued at',
    'valuation',
    'ipo$',
    'enflasyon',
    'faiz',
    'merkez bankası',
    'borsa',
    'hisse',
    'piyasa',
    'ekonomi',
    'büyüme',
    'değerle',
    'halka arz',
  ],
  chip: [
    'ai$',
    'artificial intelligence',
    'chip',
    'semiconductor',
    'gpu',
    'cpu',
    'processor',
    'chatbot',
    'openai',
    'nvidia',
    'anthropic',
    'gemini',
    'chatgpt',
    'yapay zeka',
    'yapay zekâ',
    'çip',
    'yarı iletken',
    'işlemci',
  ],
};

/** Tech stories are about the technology first: chips and AI come before money and talks. */
const TECH_FIRST: readonly IllustrationTopic[] = ['space', 'chip'];

const LETTER = '[\\p{L}\\p{N}]';

function pattern(words: readonly string[]): RegExp {
  const alternatives = words.map((word) => {
    const whole = word.endsWith('$');
    const stem = (whole ? word.slice(0, -1) : word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return `${stem}${whole ? `(?!${LETTER})` : ''}`;
  });
  return new RegExp(`(?<!${LETTER})(?:${alternatives.join('|')})`, 'u');
}

const PATTERNS = Object.fromEntries(
  ILLUSTRATION_TOPICS.map((topic) => [topic, pattern(WORDS[topic])]),
) as Record<IllustrationTopic, RegExp>;

type Section = WrittenStory['section'];

/**
 * The illustration topic for a story, or undefined when no topic fits. It reads both versions
 * together, so English and Turkish readers always see the same drawing.
 */
export function illustrationTopic(
  story: Pick<WrittenStory, 'section' | 'versions'>,
): IllustrationTopic | undefined {
  const raw = (['en', 'tr'] as const)
    .map((language) => {
      const { shortTitle, title, summary } = story.versions[language];
      return [shortTitle, title, summary.what].join(' \n ');
    })
    .join(' \n ');
  // Turkish İ/I lower-case differently from English ones; test both spellings.
  const texts = [raw.toLocaleLowerCase('tr'), raw.toLocaleLowerCase('en')];
  return orderFor(story.section).find((topic) => texts.some((text) => PATTERNS[topic].test(text)));
}

function orderFor(section: Section): readonly IllustrationTopic[] {
  return section === 'tech'
    ? [...TECH_FIRST, ...ILLUSTRATION_TOPICS.filter((topic) => !TECH_FIRST.includes(topic))]
    : ILLUSTRATION_TOPICS;
}
