/**
 * Homepage hero slider content. Edit freely.
 * To use your own photos: put them in /public/hero (for example /public/hero/slide-1.jpg) and set
 * `image: '/hero/slide-1.jpg'`. Recommended size: 1600x900 or larger, landscape.
 * The default images are placeholders loaded from picsum.photos (needs an internet connection).
 */
export type HeroSlide = {
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  cta2?: { label: string; href: string };
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: 'https://picsum.photos/seed/shopwave-hero-style/1600/900',
    alt: 'Stylish everyday essentials laid out on a table',
    eyebrow: 'New season, new favourites',
    title: 'Everyday things, chosen well.',
    text: 'Headphones that last, bags that carry and small comforts for home. Fair prices and delivery to your door in days, not weeks.',
    cta: { label: 'Shop all products', href: '/products' },
    cta2: { label: 'See offers', href: '/products?deals=1' },
  },
  {
    image: 'https://picsum.photos/seed/shopwave-hero-tech/1600/900',
    alt: 'Modern gadgets and electronics',
    eyebrow: 'Electronics',
    title: 'Tech that keeps up with you.',
    text: 'Wireless audio, smartwatches and fast chargers from brands worth trusting. Pay your way with JazzCash, Easypaisa, card or cash.',
    cta: { label: 'Explore electronics', href: '/products?category=electronics' },
    cta2: { label: 'Top rated', href: '/products?sort=rating' },
  },
  {
    image: 'https://picsum.photos/seed/shopwave-hero-home/1600/900',
    alt: 'A calm, comfortable living space',
    eyebrow: 'Home & living',
    title: 'Small comforts, big difference.',
    text: 'Linen, candles and ceramics that make a house feel like home. Free delivery on orders above the free-shipping threshold.',
    cta: { label: 'Shop home & living', href: '/products?category=home-living' },
    cta2: { label: 'New arrivals', href: '/products?sort=newest' },
  },
];
