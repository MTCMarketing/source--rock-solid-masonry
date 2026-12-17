/**
 * Single source of truth for site content.
 * Facts come from the owner's message and the Google Business listing. Reviews are copied word for word.
 */

export const business = {
  name: "Rock Solid Masonry & Construction",
  short: "Rock Solid",
  owner: "Justin",
  phone: "(360) 620-8380",
  phoneHref: "tel:+13606208380",
  area: "Kitsap County, WA",
  rating: 5,
  reviewCount: 5,
  years: "20+",
  reviewsLink: "https://www.google.com/search?q=%2B1(360)620-8380#lrd=0x549047c64bea7101:0x8afddd76b533e907,1,,,,",
  profileLink:
    "https://www.google.com/search?q=%2B1(360)620-8380#lpg=cid:CgIgAQ%3D%3D,ik:CAoSHENJQUJJaEFZcXF0bmpKYmNod1BFell6clNjODk%3D",
  slogan:
    "Providing custom brick, block, and stone for homeowners, as well as builders in the Kitsap area for over 20 years.",
};

export const nav = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Our Work", href: "/#work" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/#contact" },
];

/** Stone is the specialty, so it leads and gets the large feature card. */
export const services = [
  {
    id: "stonework",
    title: "Custom Stonework",
    img: "/images/stonework.webp",
    alt: "Hand-laid natural stone wall",
    lead: "Our specialty. Natural and cultured stone, cut, fitted and set by hand.",
    points: ["Stone veneer & accent walls", "Retaining & garden walls", "Columns & pillars", "Steps, caps & hearths"],
  },
  {
    id: "fireplaces",
    title: "Outdoor Fireplaces",
    img: "/images/fireplace.webp",
    alt: "Stone outdoor fireplace on a patio",
    lead: "Custom stone and brick fireplaces and fire pits built to be the heart of your backyard.",
  },
  {
    id: "brick",
    title: "Brick Masonry",
    img: "/images/brick.webp",
    alt: "Mason laying red brick",
    lead: "New brickwork, repairs and repointing done clean, square and built to last.",
  },
  {
    id: "block",
    title: "Block Work",
    img: "/images/block.webp",
    alt: "Concrete block wall under construction",
    lead: "Structural CMU walls, foundations and retaining walls for homes and builders.",
  },
  {
    id: "chimney",
    title: "Chimneys & Repointing",
    img: "/images/chimney.webp",
    alt: "Brick chimney on a home roof",
    lead: "Chimney rebuilds, crowns and tuckpointing to bring aging masonry back to life.",
  },
  {
    id: "construction",
    title: "Building Projects",
    img: "/images/construction.webp",
    alt: "Masonry construction on a new home",
    lead: "Masonry packages for new construction, remodels and builder partnerships.",
  },
];

/** Owner's own job photos from the Google Business profile. */
export const work = [
  { src: "/work/stone-entry-columns.webp", alt: "Stacked stone columns framing a timber-frame entry", wide: true },
  { src: "/work/stone-pillar.webp", alt: "Stacked stone porch pillar with cap" },
  { src: "/work/stone-cottage.webp", alt: "Natural stone facade with arched doorway" },
  { src: "/work/stone-veneer-entry.webp", alt: "Ledgestone veneer at a modern front entry" },
  { src: "/work/interior-fireplace.webp", alt: "Floor-to-ceiling stone fireplace in progress" },
  { src: "/work/stone-chimney.webp", alt: "Stone chimney and wainscot on a white home", wide: true },
  { src: "/work/stone-column-walkway.webp", alt: "Stone porch column beside a new walkway" },
  { src: "/work/chimney-scaffold.webp", alt: "Tall stone chimney being built on scaffolding" },
  { src: "/work/greenhouse-stone-base.webp", alt: "Greenhouse on a natural stone knee wall", wide: true },
  { src: "/work/garage-stone-wainscot.webp", alt: "Stone wainscot on a new garage" },
  { src: "/work/shop-garage.webp", alt: "Shop and garage project with stone accents" },
];

export const steps = [
  { t: "Site Visit", d: "We come out, look at the space and listen to what you have in mind." },
  { t: "Custom Design", d: "Stone, brick or block, we help pick materials and details that fit your home." },
  { t: "Precision Build", d: "Careful, square, hand-set work by an experienced crew who sweats the details." },
  { t: "Clean Finish", d: "We keep your property tidy every day and leave it spotless at the end." },
];

export const reviews = [
  {
    author: "Angela Fenton",
    date: "9 months ago",
    text: "The most beautiful masonry fireplace—truly a work of art. The custom design was executed with incredible precision, super clean workmanship, and impeccable organization. Every detail was thoughtfully considered, and the final result was absolute perfection. From the initial bid to the finished work, it was a genuine pleasure to work with them.",
  },
  {
    author: "Tom Rasmussen",
    date: "3 years ago",
    text: "We recently had Justin and team repoint our aging brick chimney. They did a fantastic job, were respectful to the property, keeping everything clean and tidy whilst the project was underway. Justin is a very clear communicator and delivers exceptional results. I highly recommend them for any masonry work or other building projects!",
  },
  {
    author: "shaun winslow",
    date: "2 years ago",
    text: "Amazing work. We have had Justin over for 3 different projects at our home. His attention to the details and quality are amazing! Always cleans up at the end of every day. The stonework definitely catches everyone’s eye!",
  },
  { author: "Kaylee Sleight", date: "a year ago", text: "Good communication and very responsive!" },
  { author: "Maxwell Anderson", date: "5 years ago", text: "Responsive and extremely helpful. Highly recommend." },
];

export const areas = ["Bremerton", "Silverdale", "Port Orchard", "Poulsbo", "Bainbridge Island", "Kingston", "Seabeck", "Hansville"];
