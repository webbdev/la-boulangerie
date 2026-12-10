import type { Content } from "@/lib/types";

/**
 * Fallback content. The site renders this until Sanity is connected,
 * and any field left empty in Sanity falls back to the value here.
 * The same data is in /studio/seed/seed.ndjson for a one-command import.
 * All of it is sample content for the template.
 */
export const seed: Content = {
  settings: {
    name: "La Boulangerie",
    tagline: "Neighbourhood bakery & coffee",
    address: "14 Wheatsheaf Lane, London E8 2AB",
    phone: "020 7946 0321",
    email: "hello@laboulangerie.example",
    weekdayHours: { open: "07:00", close: "19:00" },
    weekendHours: { open: "08:00", close: "18:00" },
    policies:
      "Oat and soy milk at no extra charge. Kitchen handles wheat, nuts, sesame, dairy and eggs; no certified gluten-free products. Pre-order by 20:00 for next-day pickup from opening. Dogs welcome. Step-free entrance.",
    social: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "Facebook", url: "https://facebook.com" },
      { label: "YouTube", url: "https://youtube.com" },
    ],
  },
  home: {
    heroTitle: "Home to freshly baked goodness",
    heroText:
      "Bread, pastries and coffee made from scratch every morning at your neighbourhood boulangerie.",
    specialsTitle: "Our bakehouse specials",
    specialsText: "Handmade breads and pastries to delight your senses",
    aboutTitle: "About La Boulangerie",
    aboutSubtitle: "Tradition and love baked into every loaf",
    aboutText:
      "La Boulangerie is a small neighbourhood bakery where French technique meets a relaxed London café. Every loaf is mixed, shaped and baked on site with a long, slow proof, and our coffee comes from a roaster a few streets away. Come in for a croissant on the way to work, or stay a while with a friend and a slice of something sweet.",
    offerTitle: "Special offers",
    offerSubtitle: "Try the seasonal delights",
    offerText:
      "Don't miss our limited seasonal bakes, from spiced buns in winter to berry tarts in summer.",
    reviewsLede: "What our neighbours say about La Boulangerie.",
    contactTitle: "Contact us",
    contactText:
      "Reserve whole loaves and celebration cakes by 20:00 and collect them from 07:00 the next morning. Questions? Ask Margot, our assistant, bottom right.",
  },
  menu: [
    {
      title: "Baked goods",
      slug: "baked-goods",
      order: 1,
      items: [
        { name: "Classic sourdough loaf", price: 5.5, tags: ["vegan"] },
        { name: "Whole wheat sourdough", price: 5.8, tags: ["vegan"] },
        { name: "Olive and rosemary sourdough", price: 6.2, tags: ["vegan"] },
        { name: "Classic baguette", price: 2.8, tags: ["vegan"] },
        { name: "Butter croissant", price: 3.2, tags: ["vegetarian"] },
        { name: "Pain au chocolat", price: 3.5, tags: ["vegetarian"] },
        { name: "Cheddar stuffed pretzel", price: 3.9, tags: ["vegetarian"] },
      ],
    },
    {
      title: "Drinks",
      slug: "drinks",
      order: 2,
      items: [
        { name: "Coffee", price: 2.9, description: "Locally roasted, brewed in-house: espresso, americano or filter." },
        { name: "Flat white", price: 3.6, description: "Double ristretto with steamed milk. Oat milk free." },
        {
          name: "Fresh juice",
          description: "Orange, carrot and ginger, squeezed to order.",
          sizes: [
            { label: "Small", price: 2.5 },
            { label: "Medium", price: 3.5 },
            { label: "Large", price: 4.5 },
          ],
        },
        { name: "Healthy smoothie", price: 4.5, description: "Banana, berries, oats and yoghurt." },
        { name: "Hot chocolate", price: 3.8, description: "70% dark chocolate melted into whole milk." },
        { name: "Wine", price: 6.5, description: "Glass of red, white or rosé, from 12:00." },
      ],
    },
    {
      title: "Cakes & sweets",
      slug: "cakes-and-sweets",
      order: 3,
      items: [
        { name: "Berry tart", price: 4.8, tags: ["vegetarian"] },
        { name: "Chocolate chip cookie cake, slice", price: 4.5, tags: ["vegetarian"] },
        { name: "Lemon & poppy seed loaf", price: 3.8, tags: ["vegetarian"] },
        { name: "Vegan brownie", price: 3.4, tags: ["vegan"] },
      ],
    },
    {
      title: "Brunch",
      slug: "brunch",
      order: 4,
      items: [
        { name: "Sourdough toast & cultured butter", price: 4.5, description: "With house jam.", tags: ["vegetarian"] },
        { name: "Croque monsieur", price: 9.5, description: "Ham, gruyère, béchamel on sourdough." },
        { name: "Eggs on toast", price: 8.5, description: "Soft scrambled, chives.", tags: ["vegetarian"] },
        { name: "Granola bowl", price: 7.0, description: "Yoghurt, poached fruit, toasted oats.", tags: ["vegetarian"] },
      ],
    },
  ],
  // Placeholders only: real reviews come from Sanity.
  reviews: [
    { name: "Reviewer name", quote: "A short quote from a real customer review appears here." },
    { name: "Reviewer name", quote: "Add reviews in Sanity Studio and they fill these rows automatically." },
    { name: "Reviewer name", quote: "Keep each quote to one or two sentences so the layout stays calm." },
  ],
};
