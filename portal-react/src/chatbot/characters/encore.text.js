import { listJoin, num } from '../text.js';

// Encore's text in both languages.
const RELAXED_BN = { city: 'শহর', 'date range': 'তারিখ' };

export const ENCORE_TEXT = {
  en: {
    role: 'Concert ticket agent', section: 'Concerts',
    blurb: 'Tell Encore who you want to see and it checks live ticket stock, ticket types and prices.',
    placeholder: 'Type an artist, genre or city…',
    intro: [
      'Hey, I’m **Encore**. I look after concert tickets here.',
      'Tell me who you want to see and where. I’ll check what’s on sale, how many seats are left, and the price of each ticket type.',
    ],
    help: 'I find concerts by **artist or genre**, **city** and **date**, then show prices and seats left for **Basic**, **Normal** and **Premium** tickets. Ask “what’s the difference between ticket types?” any time.',
    restartLine: 'Fresh start. Who do you want to see?',
    fallback: 'Type an artist, genre or city and I’ll search again, or ask me to **compare ticket types**.',
    steps: {
      what: {
        ask: 'Who or what do you want to see live? Type an artist’s name, or pick a genre.',
        example: 'Nagorik Band or jazz',
        ack: (query, names) => (query ? `Looking for “${query}”. Got it.` : names.length ? `${listJoin(names)} it is.` : 'Anything goes. Fun.'),
      },
      city: { ask: 'Which city?', example: 'Dhaka' },
      when: { ask: 'When would you like to go?', example: 'this weekend' },
      tier: { before: 'Before you choose, here’s what each ticket type includes:', ask: 'Which ticket type suits you?', example: 'Premium' },
      qty: { ask: 'And how many tickets?', example: '2 tickets', retry: 'You can book 1 to 10 tickets at a time. How many do you need?' },
    },
    anyArtist: 'any artist', anyCity: 'any city', allTypes: 'all ticket types',
    tickets: (n) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`,
    searching: (summary) => `Checking live ticket stock for **${summary}**…`,
    none: (who) => `No upcoming concerts match ${who}. Try another artist or genre, or tap **New search**.`,
    relaxed: (keys) => `No exact match, so I widened the **${listJoin(keys)}**. Here’s what’s on sale:`,
    found: (n) => `Found **${n}** ${n === 1 ? 'concert' : 'concerts'} with tickets available to book:`,
    short: (qty, tier, artists) => `Heads up: there aren’t ${qty === 1 ? 'any' : 'enough'} **${tier}** tickets left for ${listJoin(artists)}. The other ticket types are shown so you can switch.`,
    after: (qty) => `Prices are per ticket${qty > 1 ? `, with the total for ${qty}` : ''}. Tap **Reserve** to hold seats for 10 minutes.`,
    compare: 'Compare ticket types', findMovie: 'Find a movie',
    tiersLead: 'Here’s how our ticket types compare:',
    gone: 'That concert is no longer listed.',
    userReserve: (qty, tier, artist) => `Reserve ${qty} × ${tier} for ${artist}`,
    holdFailed: (r) => `Sorry, I couldn’t hold those. ${r.message}`,
    afterHold: 'Anything else? I can find another concert, or Reel can find you a movie for the night before.',
    // Concert and ticket cards
    status: {}, tierStatus: {}, tiers: {}, // English comes from the data
    yourPick: 'your pick', forQty: (n) => `for ${n}`, sold: (pct) => `${pct}% sold`, left: (n, total) => `${n} of ${total} left`,
    soldOut: 'Sold out', only: (n) => `Only ${n}`, reserve: 'Reserve',
    onHold: 'Tickets on hold', heldUntil: (time) => `Held for 10 minutes, until ${time}`,
    ref: 'Booking ref', concert: 'Concert', when: 'When', where: 'Where', ticketsRow: 'Tickets', total: 'Total',
    holdLine: (qty, tier, unit) => `${qty} × ${tier} at ${unit}`,
    demo: 'Demo only: no payment is taken. The full portal continues to checkout from here.',
  },
  bn: {
    role: 'কনসার্ট টিকিট সহকারী', section: 'কনসার্ট',
    blurb: 'কার গান শুনতে চান Encore-কে জানান, সে টিকিট আছে কি না, টিকিটের ধরন ও দাম দেখে দেবে।',
    placeholder: 'শিল্পী, গানের ধরন বা শহর লিখুন…',
    intro: [
      'আমি **Encore**। এখানে কনসার্টের টিকিট আমি দেখি।',
      'কার গান কোথায় শুনতে চান জানান। কোন টিকিট পাওয়া যাচ্ছে, কত আসন বাকি আর কোনটার দাম কত, সব দেখে দেব।',
    ],
    help: 'আমি **শিল্পী বা গানের ধরন**, **শহর** ও **তারিখ** দেখে কনসার্ট খুঁজি, তারপর **বেসিক**, **নরমাল** ও **প্রিমিয়াম** টিকিটের দাম আর বাকি আসন দেখাই। যেকোনো সময় লিখুন “টিকিটের ধরনের পার্থক্য কী?”',
    restartLine: 'আবার শুরু করা যাক। কার গান শুনতে চান?',
    fallback: 'শিল্পী, গানের ধরন বা শহর লিখুন, আমি আবার খুঁজব। অথবা **টিকিটের ধরন তুলনা** করতে বলুন।',
    steps: {
      what: {
        ask: 'কার বা কেমন গান সরাসরি শুনতে চান? শিল্পীর নাম লিখুন, অথবা একটি ধরন বেছে নিন।',
        example: 'নাগরিক ব্যান্ড বা জ্যাজ',
        ack: (query, names) => (query ? `“${query}” খুঁজছি।` : names.length ? `${listJoin(names, 'bn')}, ঠিক আছে।` : 'যেকোনো কনসার্ট হলেই চলবে। বেশ!'),
      },
      city: { ask: 'কোন শহরে?', example: 'ঢাকা' },
      when: { ask: 'কবে যেতে চান?', example: 'এই সপ্তাহে' },
      tier: { before: 'বেছে নেওয়ার আগে দেখে নিন কোন টিকিটে কী কী আছে:', ask: 'কোন ধরনের টিকিট নেবেন?', example: 'প্রিমিয়াম' },
      qty: { ask: 'কয়টি টিকিট লাগবে?', example: '২টি টিকিট', retry: 'একবারে ১ থেকে ১০টি টিকিট নেওয়া যায়। আপনার কয়টি লাগবে?' },
    },
    anyArtist: 'যেকোনো শিল্পী', anyCity: 'যেকোনো শহর', allTypes: 'সব ধরনের টিকিট',
    tickets: (n) => `${num(n, 'bn')}টি টিকিট`,
    searching: (summary) => `টিকিট আছে কি না দেখছি: **${summary}**…`,
    none: (who) => `সামনে এমন কোনো কনসার্ট নেই (${who})। অন্য শিল্পী বা ধরন চেষ্টা করুন, অথবা **নতুন করে খুঁজুন** চাপুন।`,
    relaxed: (keys) => `হুবহু মেলেনি, তাই **${listJoin(keys.map((k) => RELAXED_BN[k] || k), 'bn')}** একটু বাড়িয়ে দেখেছি। যেগুলোর টিকিট আছে:`,
    found: (n) => `**${num(n, 'bn')}টি** কনসার্ট পেয়েছি:`,
    short: (qty, tier, artists) => `খেয়াল করুন: ${listJoin(artists, 'bn')}-এর **${tier}** টিকিট ${qty === 1 ? 'আর নেই' : 'যথেষ্ট নেই'}। চাইলে নিচের অন্য ধরনের টিকিট নিতে পারেন।`,
    after: (qty) => `দাম প্রতি টিকিটের${qty > 1 ? `, সঙ্গে ${num(qty, 'bn')}টির মোট দামও আছে` : ''}। ১০ মিনিটের জন্য আসন ধরে রাখতে **রিজার্ভ** চাপুন।`,
    compare: 'টিকিটের ধরন তুলনা', findMovie: 'সিনেমা খুঁজুন',
    tiersLead: 'আমাদের টিকিটের ধরনগুলোর তুলনা:',
    gone: 'কনসার্টটি এখন আর তালিকায় নেই।',
    userReserve: (qty, tier, artist) => `${artist}: ${num(qty, 'bn')}টি ${tier} টিকিট রিজার্ভ`,
    holdFailed: (r) => `দুঃখিত, টিকিটগুলো ধরে রাখা গেল না। ${r.left > 0 ? `এই ধরনের আর মাত্র ${num(r.left, 'bn')}টি বাকি আছে।` : 'এই ধরনের টিকিট শেষ হয়ে গেছে।'}`,
    afterHold: 'আর কিছু লাগবে? আমি আরেকটি কনসার্ট খুঁজে দিতে পারি, অথবা Reel আপনাকে একটি সিনেমা খুঁজে দিতে পারে।',
    status: { out: 'টিকিট শেষ', few: 'প্রায় শেষ', fast: 'দ্রুত বিক্রি হচ্ছে', ok: 'টিকিট আছে' },
    tierStatus: { out: 'শেষ', few: 'অল্প বাকি', fast: 'দ্রুত বিক্রি হচ্ছে', ok: 'পাওয়া যাচ্ছে' },
    tiers: {
      basic: {
        name: 'বেসিক', tagline: 'শুধু ঢুকতে পারলেই হলো', refund: 'টাকা ফেরত নেই; একবার অন্যকে হস্তান্তর করা যাবে',
        features: ['দাঁড়িয়ে দেখার সাধারণ জায়গা', 'মূল ফটক দিয়ে প্রবেশ', 'ইমেইলে ডিজিটাল টিকিট'],
      },
      normal: {
        name: 'নরমাল', tagline: 'ভালো আসন, পরিষ্কার দেখা যায়', refund: 'শোর ৭২ ঘণ্টা আগে পর্যন্ত ৫০% টাকা ফেরত',
        features: ['নম্বর দেওয়া নির্ধারিত আসন', 'হলের মাঝখান থেকে মঞ্চ দেখা যায়', 'বিনামূল্যে এক বোতল পানি', 'ইমেইল ও এসএমএসে ডিজিটাল টিকিট'],
      },
      premium: {
        name: 'প্রিমিয়াম', tagline: 'সবচেয়ে ভালো আসন', refund: 'শোর ৪৮ ঘণ্টা আগে পর্যন্ত বিনা খরচে বাতিল',
        features: ['মঞ্চের কাছে সামনের আসন', 'দ্রুত প্রবেশ ও লাউঞ্জ ব্যবহারের সুযোগ', 'অফিশিয়াল উপহারসামগ্রী', 'শিল্পীর সঙ্গে দেখা করার লটারিতে অংশগ্রহণ'],
      },
    },
    yourPick: 'আপনার পছন্দ', forQty: (n) => `(${num(n, 'bn')}টি)`, sold: (pct) => `${num(pct, 'bn')}% বিক্রি হয়েছে`,
    left: (n, total) => `${num(total, 'bn')}টির মধ্যে ${num(n, 'bn')}টি বাকি`,
    soldOut: 'শেষ', only: (n) => `মাত্র ${num(n, 'bn')}টি`, reserve: 'রিজার্ভ',
    onHold: 'টিকিট ধরে রাখা হয়েছে', heldUntil: (time) => `১০ মিনিটের জন্য, ${time} পর্যন্ত`,
    ref: 'বুকিং নম্বর', concert: 'কনসার্ট', when: 'কখন', where: 'কোথায়', ticketsRow: 'টিকিট', total: 'মোট',
    holdLine: (qty, tier, unit) => `${num(qty, 'bn')} × ${tier}, প্রতিটি ${unit}`,
    demo: 'এটি শুধু ডেমো: কোনো টাকা নেওয়া হয় না। মূল পোর্টালে এখান থেকে পেমেন্টে যাওয়া যাবে।',
  },
};

export const tierText = (tier, lang) => ({ ...tier, ...ENCORE_TEXT[lang].tiers[tier.id] });
export const CITY_BN = { Dhaka: 'ঢাকা', Chattogram: 'চট্টগ্রাম', Sylhet: 'সিলেট', Khulna: 'খুলনা' };
export const cityName = (city, lang) => (lang === 'bn' && CITY_BN[city]) || city;

// Artists whose names people may type in Bangla letters.
export const ARTISTS_BN = {
  'নাগরিক ব্যান্ড': 'Nagorik Band', 'নাগরিক': 'Nagorik Band', 'মিরা': 'Mira & The Monsoons', 'নিয়ন ফেরিজ': 'The Neon Ferries',
  'অনন্যা সুর': 'Ananya Sur', 'অনন্যা': 'Ananya Sur', 'বাউল এক্সপ্রেস': 'Baul Express', 'ডিজে কালো': 'DJ Kaalo',
  'স্ট্যাটিক ব্লুম': 'Static Bloom', 'রাইম রিকশা': 'Rhyme Rickshaw', 'স্যাফরন স্ট্রিংস': 'Saffron Strings Quartet',
  'লুমেন': 'Lumen', 'ওল্ড মঙ্ক ব্লুজ': 'Old Monk Blues', 'ওল্ড মঙ্ক': 'Old Monk Blues', 'কলরব': 'Kolorob',
};
