// Default photos, shown until the editor uploads their own in Sanity. Sources and licences: CREDITS.md
import aboutBakeryCounter from "./about-bakery-counter.jpg";
import galleryCinnamonBuns from "./gallery-cinnamon-buns.jpg";
import galleryCroissantTray from "./gallery-croissant-tray.jpg";
import galleryCroissantsCappuccino from "./gallery-croissants-cappuccino.jpg";
import galleryPastryBasket from "./gallery-pastry-basket.jpg";
import heroMarketLoaves from "./hero-market-loaves.jpg";
import offerSourdough from "./offer-sourdough.jpg";
import specialCroissant from "./special-croissant.jpg";
import specialKnotBuns from "./special-knot-buns.jpg";
import specialPastryBoard from "./special-pastry-board.jpg";

export const photos = {
  hero: { src: heroMarketLoaves, alt: "Sourdough loaves in paper bags beside a large dark loaf" },
  about: { src: aboutBakeryCounter, alt: "A café counter laid with croissants, buns and cakes under globe lamps" },
  offer: { src: offerSourdough, alt: "A floured, scored sourdough loaf on a cooling rack" },
  specials: [
    { src: specialCroissant, alt: "A sugar-dusted croissant on a dark wooden board" },
    { src: specialPastryBoard, alt: "Sugar-dusted twisted pastries on a wooden board" },
    { src: specialKnotBuns, alt: "Pearl-sugar knot buns on baking paper" },
  ],
  gallery: [
    { src: galleryCroissantTray, alt: "A tray of golden croissants" },
    { src: galleryPastryBasket, alt: "A basket of croissants and pains au chocolat" },
    { src: galleryCinnamonBuns, alt: "A basket of sugar-dusted cinnamon swirls" },
    { src: galleryCroissantsCappuccino, alt: "Cream- and jam-filled croissants beside a cappuccino" },
  ],
};
