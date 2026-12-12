import type { ConcessionItem } from '../types';

export const CONCESSIONS: ConcessionItem[] = [
  {
    id: 'truffle-popcorn',
    name: 'Truffle & Sea-Salt Popcorn',
    description: 'Warm heirloom kernels tossed in black truffle butter & flaky sea salt',
    price: 260,
    tag: 'Signature',
    category: 'snack',
  },
  {
    id: 'yuzu-coldbrew',
    name: 'Yuzu Espresso Cold Brew',
    description: '18-hour single-origin cold brew finished with bright Japanese yuzu zest',
    price: 220,
    tag: 'Barista Pick',
    category: 'drink',
  },
  {
    id: 'pretzel-brie',
    name: 'Artisanal Pretzel & Smoked Cheddar',
    description: 'Warm sourdough knots with aged cheddar fondue & pickled jalapeño',
    price: 310,
    tag: 'Warm',
    category: 'snack',
  },
  {
    id: 'twilight-duo',
    name: 'The Premiere Duo Box',
    description: '2x Craft Sodas or Cold Brews + Large Caramel-Salted Popcorn',
    price: 540,
    tag: 'Save ₹160',
    category: 'combo',
  },
];
