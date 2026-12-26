// `label` is the English button and `bn` the Bangla one. `syn` lists other words with the same meaning.
export const opt = (label, bn, value, syn = [], extra = {}) => ({ label, bn, value, syn, ...extra });
export const labelOf = (o, lang) => (lang === 'bn' ? o.bn : o.label);
export const ANY_WORDS = ['any', 'anything', 'all', 'no preference', 'dont mind', 'dont care', 'doesnt matter', 'whatever', 'either',
  'যেকোনো', 'যে কোনো', 'যেকোন', 'যে কোন', 'যা খুশি', 'সব', 'যাই হোক', 'কিছু একটা', 'jekono', 'je kono', 'ja khushi', 'shob', 'sob', 'jai hok'];

/* ---------- Reel ---------- */

export const GENRES = [
  opt('Action', 'অ্যাকশন', 'Action', ['action', 'fight', 'fighting', 'explosions', 'adrenaline', 'action packed', 'chase',
    'একশন', 'মারপিট', 'মারামারি', 'marpit', 'maramari']),
  opt('Comedy', 'কমেডি', 'Comedy', ['comedy', 'funny', 'laugh', 'laughs', 'hilarious', 'fun', 'light hearted', 'lighthearted',
    'হাসি', 'মজা', 'মজার', 'হাস্যকর', 'ফানি', 'hashi', 'hashir', 'hasi', 'hasir', 'moja', 'mojar']),
  opt('Drama', 'ড্রামা', 'Drama', ['drama', 'emotional', 'serious', 'moving', 'cry', 'deep',
    'নাটক', 'আবেগ', 'আবেগঘন', 'কান্না', 'কষ্ট', 'দুঃখ', 'সিরিয়াস', 'natok', 'kannar', 'koshter', 'dukkher', 'abeger']),
  opt('Sci-Fi', 'সাই-ফাই', 'Sci-Fi', ['sci-fi', 'sci fi', 'scifi', 'science fiction', 'space', 'future', 'futuristic', 'aliens',
    'সাই ফাই', 'সায়েন্স ফিকশন', 'কল্পবিজ্ঞান', 'মহাকাশ', 'ভবিষ্যৎ', 'এলিয়েন', 'kolpobiggan', 'mohakash']),
  opt('Horror', 'হরর', 'Horror', ['horror', 'scary', 'spooky', 'ghost', 'ghosts', 'creepy', 'haunted', 'terrifying',
    'ভয়', 'ভয়ংকর', 'ভয়ঙ্কর', 'ভূত', 'ভুত', 'ভৌতিক', 'ভূতুড়ে', 'ভুতুড়ে', 'bhoy', 'bhoyer', 'voy', 'voyer', 'bhut', 'bhuter', 'vut', 'vuter', 'bhooter']),
  opt('Romance', 'রোমান্স', 'Romance', ['romance', 'romantic', 'love', 'love story', 'date night', 'rom com', 'romcom',
    'রোমান্টিক', 'প্রেম', 'ভালোবাসা', 'ভালবাসা', 'prem', 'premer', 'bhalobasha', 'bhalobashar', 'valobasha', 'valobashar']),
  opt('Thriller', 'থ্রিলার', 'Thriller', ['thriller', 'suspense', 'mystery', 'crime', 'tense', 'twist', 'detective',
    'রহস্য', 'সাসপেন্স', 'গোয়েন্দা', 'অপরাধ', 'ক্রাইম', 'rohossho', 'rohosso', 'goyenda']),
  opt('Animation', 'অ্যানিমেশন', 'Animation', ['animation', 'animated', 'cartoon', 'kids', 'family', 'children',
    'এনিমেশন', 'কার্টুন', 'বাচ্চা', 'শিশু', 'ছোটদের', 'পরিবার', 'bachchader', 'bacchader', 'chotoder']),
  opt('Surprise me', 'চমকে দাও', 'any', ['surprise', 'surprise me', 'চমক', ...ANY_WORDS], { any: true }),
];
export const LANGUAGES = [
  opt('English', 'ইংরেজি', 'English', ['english', 'hollywood', 'ইংলিশ', 'হলিউড', 'ingreji', 'ingrezi']),
  opt('Bangla', 'বাংলা', 'Bangla', ['bangla', 'bengali', 'bangladeshi', 'dhallywood', 'বাংলাদেশি', 'ঢালিউড']),
  opt('Hindi', 'হিন্দি', 'Hindi', ['hindi', 'bollywood', 'বলিউড']),
  opt('Korean', 'কোরিয়ান', 'Korean', ['korean', 'k-drama', 'kdrama', 'k drama', 'k-movie', 'কোরীয়']),
  opt('Any language', 'যেকোনো ভাষা', 'any', ANY_WORDS, { any: true }),
];
export const RATINGS = [
  opt('Any rating', 'যেকোনো রেটিং', 0, ANY_WORDS),
  opt('7+ good', '৭+ ভালো', 7, ['good', 'decent', 'solid', 'above average', 'ভালো', 'ভাল', 'bhalo', 'valo']),
  opt('8+ top rated', '৮+ সেরা', 8, ['top', 'top rated', 'best', 'great', 'excellent', 'highly rated', 'must watch', 'only the best',
    'সেরা', 'দারুণ', 'অসাধারণ', 'সবচেয়ে ভালো', 'খুব ভালো', 'shera', 'sera', 'darun', 'khub bhalo', 'khub valo']),
];

/* ---------- Encore ---------- */

export const MUSIC = [
  opt('Rock', 'রক', { genres: ['Rock'] }, ['rock', 'metal', 'alternative', 'guitar', 'মেটাল', 'গিটার']),
  opt('Pop', 'পপ', { genres: ['Pop'] }, ['pop']),
  opt('Jazz', 'জ্যাজ', { genres: ['Jazz'] }, ['jazz', 'blues', 'swing', 'ব্লুজ']),
  opt('Classical', 'ক্লাসিক্যাল', { genres: ['Classical'] }, ['classical', 'orchestra', 'raga', 'instrumental', 'quartet', 'sitar',
    'ক্লাসিকাল', 'শাস্ত্রীয়', 'উচ্চাঙ্গ', 'সেতার', 'রাগ', 'shastriyo']),
  opt('Folk', 'লোকগীতি', { genres: ['Folk'] }, ['folk', 'baul', 'lalon', 'acoustic',
    'ফোক', 'লোকসংগীত', 'লোকসঙ্গীত', 'লোকগান', 'পল্লীগীতি', 'বাউল', 'লালন', 'lokgiti', 'polligiti']),
  opt('Hip-hop', 'হিপ-হপ', { genres: ['Hip-hop'] }, ['hip-hop', 'hip hop', 'hiphop', 'rap', 'rapper', 'হিপ হপ', 'র‍্যাপ']),
  opt('EDM', 'ইডিএম', { genres: ['EDM'] }, ['edm', 'electronic', 'dj', 'techno', 'house', 'dance', 'rave', 'ইলেকট্রনিক', 'ডিজে']),
  opt('Anything', 'যেকোনো কিছু', {}, ['surprise', 'any concert', 'any artist', ...ANY_WORDS], { any: true }),
];
export const CITIES = [
  opt('Dhaka', 'ঢাকা', 'Dhaka', ['dhaka', 'dac', 'dhakay', 'dhakar', 'dhakate']),
  opt('Chattogram', 'চট্টগ্রাম', 'Chattogram', ['chattogram', 'chittagong', 'ctg', 'চিটাগাং', 'চিটাগং', 'chottogram', 'chattograme']),
  opt('Sylhet', 'সিলেট', 'Sylhet', ['sylhet', 'sylhete', 'silet', 'silete']),
  opt('Khulna', 'খুলনা', 'Khulna', ['khulna', 'khulnay', 'khulnar']),
  opt('Anywhere', 'যেকোনো শহর', 'any', ['anywhere', 'any city', 'all cities', 'যেকোনো জায়গা', 'যেখানেই হোক', ...ANY_WORDS], { any: true }),
];
export const WHEN = [
  opt('This week', 'এই সপ্তাহে', 7, ['week', 'this week', 'weekend', 'soon', 'tonight', 'today', 'tomorrow', 'asap',
    'এই সপ্তাহ', 'সপ্তাহ', 'আজ', 'আজকে', 'কাল', 'কালকে', 'আগামীকাল', 'উইকেন্ড', 'শিগগির', 'ei shoptahe', 'ei soptahe', 'ajke', 'kalke', 'agamikal']),
  opt('This month', 'এই মাসে', 30, ['month', 'this month', 'few weeks', 'couple of weeks', 'এই মাস', 'এ মাস', 'চলতি মাস', 'ei mashe', 'ei mase', 'ei mash']),
  opt('Next 3 months', 'আগামী ৩ মাসে', 90, ['3 months', 'three months', 'next month', 'next months', 'later', 'quarter',
    'আগামী ৩ মাস', '৩ মাস', 'তিন মাস', 'পরের মাস', 'আগামী মাস', 'tin mash', 'tin mase', 'porer mashe', 'agami mashe']),
  opt('Any time', 'যেকোনো সময়', 0, ['anytime', 'any time', 'whenever', 'any date', 'যেকোনো দিন', ...ANY_WORDS], { any: true }),
];
export const TIERS = [
  opt('Basic', 'বেসিক', 'basic', ['basic', 'cheap', 'cheapest', 'budget', 'standing', 'general', 'low cost', 'economy',
    'সস্তা', 'কম দামি', 'কম দাম', 'shosta', 'sosta', 'kom dam', 'kom dame', 'kom damer']),
  opt('Normal', 'নরমাল', 'normal', ['normal', 'standard', 'regular', 'seated', 'seat', 'mid', 'middle', 'সাধারণ', 'মাঝারি', 'shadharon', 'sadharon']),
  opt('Premium', 'প্রিমিয়াম', 'premium', ['premium', 'vip', 'front row', 'front section', 'luxury', 'ভিআইপি', 'সামনের সারি']),
  opt('Show all types', 'সব ধরন দেখাও', 'all', ['all', 'all types', 'compare', 'show all', 'not sure', 'dont know', 'any', 'either', 'every',
    'সব', 'যেকোনো', 'জানি না', 'নিশ্চিত না', 'jani na', 'shob', 'sob', 'jekono'], { any: true }),
];
export const QUANTITIES = [
  opt('1', '১', 1, ['just me', 'myself', 'only me', 'শুধু আমি', 'একা', 'shudhu ami']),
  opt('2', '২', 2, ['me and', 'for us', 'both of us', 'আমরা দুজন', 'দুজন']),
  opt('3', '৩', 3),
  opt('4', '৪', 4, ['family', 'পরিবার']),
];

/* ---------- names shown on cards ---------- */

const BN = {};
[...GENRES, ...LANGUAGES, ...MUSIC].forEach((o) => { if (!o.any) BN[o.label] = o.bn; });
// The Bangla name of a genre or language, or the English one if there is none.
export const nameOf = (label, lang) => (lang === 'bn' && BN[label]) || label;
