import avatar from "../assets/figma/testimonial-avatar.png";

export type Testimonial = {
  name: string;
  role: string;
  location: string;
  quote: string;
  avatar: string;
};

// Only the first card's full text survived the Figma extraction (the response
// was truncated before the 2nd/3rd cards). Add the remaining real testimonials
// here once you send over a fresh "Copy link to selection" for the Témoignages
// frame — see the chat for details.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Wally Delia",
    role: "CM à Y.E.S Choir, Voix off",
    location: "Bénin",
    quote:
      "Hans, un professionnel remarquable 👌 Hans est une personne serviable, dynamique et extrêmement sérieuse dans son travail. Chaque projet qu'il entreprend est traité avec un soin et une attention remarquables, toujours avec un souci du détail. Sa capacité à allier efficacité et réactivité fait de lui un collaborateur de choix. Si vous recherchez quelqu'un de fiable et engagé, Hans saura répondre à vos attentes.",
    avatar,
  },
];
