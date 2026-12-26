(function (global) {
  'use strict';

  const DAY = 864e5;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // Concert dates are relative to today, so "this week" always finds something.
  const at = (days, hh, mm = 0) => {
    const d = new Date(today.getTime() + days * DAY);
    d.setHours(hh, mm, 0, 0);
    return d.toISOString();
  };

  const T = ['11:30', '14:45', '18:00', '21:15'];

  // Sample list for the home page and for when the movie server isn't running.
  // The real library is movie-server/movies.json.
  const movies = [
    { id: 'm01', title: 'Iron Monsoon', year: 2026, genres: ['Action', 'Thriller'], language: 'Bangla', rating: 7.8, runtime: 142, availability: 'cinema', colors: ['#1f3b4d', '#e0533d'], times: T, synopsis: 'A coast-guard captain races a cyclone and a smuggling ring on the same night.' },
    { id: 'm02', title: 'The Last Ferry to Bhola', year: 2025, genres: ['Drama'], language: 'Bangla', rating: 8.4, runtime: 128, availability: 'cinema', colors: ['#0f4c5c', '#e9c46a'], times: T, synopsis: 'Strangers on an overnight ferry trade the stories they never told their families.' },
    { id: 'm03', title: 'Quantum Tide', year: 2026, genres: ['Sci-Fi', 'Action'], language: 'English', rating: 7.6, runtime: 135, availability: 'cinema', colors: ['#14213d', '#4cc9f0'], times: T, synopsis: 'An ocean engineer finds a wave that arrives a day before it breaks.' },
    { id: 'm04', title: 'Laugh Track', year: 2024, genres: ['Comedy'], language: 'English', rating: 6.9, runtime: 98, availability: 'streaming', colors: ['#ffb703', '#fb5607'], times: [], synopsis: 'A failing sitcom crew discovers their studio audience is entirely robots.' },
    { id: 'm05', title: 'Hollow Pines', year: 2025, genres: ['Horror', 'Thriller'], language: 'English', rating: 7.1, runtime: 104, availability: 'cinema', colors: ['#10220f', '#6b8f71'], times: T, synopsis: 'Five friends rent a cabin whose guestbook keeps writing itself.' },
    { id: 'm06', title: 'Monsoon Letters', year: 2023, genres: ['Romance', 'Drama'], language: 'Bangla', rating: 8.1, runtime: 118, availability: 'streaming', colors: ['#355070', '#e56b6f'], times: [], synopsis: 'Two pen pals in Sylhet and Khulna fall in love one rainy season at a time.' },
    { id: 'm07', title: 'Paper Kites', year: 2026, genres: ['Animation', 'Comedy'], language: 'English', rating: 8.0, runtime: 95, availability: 'cinema', colors: ['#48cae4', '#ffd166'], times: T, synopsis: 'A kite with a big ego must win the spring festival to save its maker’s shop.' },
    { id: 'm08', title: 'Dilli Express', year: 2025, genres: ['Action', 'Comedy'], language: 'Hindi', rating: 7.0, runtime: 150, availability: 'cinema', colors: ['#9d0208', '#f48c06'], times: T, synopsis: 'A train conductor and a pickpocket team up to stop a heist on wheels.' },
    { id: 'm09', title: 'Seoul After Midnight', year: 2024, genres: ['Thriller'], language: 'Korean', rating: 8.3, runtime: 121, availability: 'streaming', colors: ['#0b090a', '#c1121f'], times: [], synopsis: 'A night-shift taxi driver realises every passenger is a witness to the same crime.' },
    { id: 'm10', title: 'Orbit of Ash', year: 2023, genres: ['Sci-Fi', 'Drama'], language: 'English', rating: 8.6, runtime: 158, availability: 'streaming', colors: ['#22223b', '#9a8c98'], times: [], synopsis: 'The last crew of a dying station decides who gets the final seat home.' },
    { id: 'm11', title: 'Grandma’s Ghost', year: 2026, genres: ['Horror', 'Comedy'], language: 'Bangla', rating: 6.8, runtime: 102, availability: 'cinema', colors: ['#3c1642', '#86bbd8'], times: T, synopsis: 'A family’s late grandmother returns, mostly to criticise their cooking.' },
    { id: 'm12', title: 'Second Spring', year: 2025, genres: ['Romance'], language: 'Korean', rating: 7.9, runtime: 112, availability: 'streaming', colors: ['#ff8fab', '#7aa6e8'], times: [], synopsis: 'Two widowed florists compete for the same corner shop, and then for each other.' },
    { id: 'm13', title: 'Rickshaw Racer', year: 2024, genres: ['Animation', 'Action'], language: 'Bangla', rating: 7.4, runtime: 88, availability: 'streaming', colors: ['#06d6a0', '#118ab2'], times: [], synopsis: 'A young rickshaw puller enters the wildest street race in Old Dhaka.' },
    { id: 'm14', title: 'The Glass Verdict', year: 2026, genres: ['Thriller', 'Drama'], language: 'English', rating: 8.2, runtime: 131, availability: 'cinema', colors: ['#2b2d42', '#8d99ae'], times: T, synopsis: 'A juror starts to suspect the defendant is the only honest person in court.' },
    { id: 'm15', title: 'Shaadi Season', year: 2026, genres: ['Romance', 'Comedy'], language: 'Hindi', rating: 6.7, runtime: 139, availability: 'cinema', colors: ['#d00000', '#ffba08'], times: T, synopsis: 'A wedding planner books three weddings on one day, and one of them is her ex’s.' },
    { id: 'm16', title: 'Red Delta', year: 2025, genres: ['Action'], language: 'English', rating: 7.3, runtime: 126, availability: 'streaming', colors: ['#370617', '#dc2f02'], times: [], synopsis: 'A retired river pilot takes one last job through a delta nobody returns from.' },
    { id: 'm17', title: 'Night Shift at Ward 9', year: 2024, genres: ['Horror'], language: 'Korean', rating: 7.7, runtime: 109, availability: 'streaming', colors: ['#001219', '#0a9396'], times: [], synopsis: 'A new nurse learns why nobody accepts the night shift on the ninth floor.' },
    { id: 'm18', title: 'Stand-Up Sister', year: 2025, genres: ['Comedy', 'Drama'], language: 'English', rating: 7.5, runtime: 101, availability: 'streaming', colors: ['#f15bb5', '#fee440'], times: [], synopsis: 'A nun with stage fright secretly enters a city comedy contest.' },
    { id: 'm19', title: 'Signal from Europa', year: 2026, genres: ['Sci-Fi', 'Thriller'], language: 'English', rating: 7.9, runtime: 140, availability: 'cinema', colors: ['#03045e', '#00b4d8'], times: T, synopsis: 'A radio telescope intern decodes a message that asks for her by name.' },
    { id: 'm20', title: 'Bay of Lanterns', year: 2023, genres: ['Drama'], language: 'Hindi', rating: 8.0, runtime: 133, availability: 'streaming', colors: ['#6a040f', '#faa307'], times: [], synopsis: 'Three generations of a fishing family hold on to one festival night.' },
    { id: 'm21', title: 'Moonlit Market', year: 2026, genres: ['Animation', 'Romance'], language: 'Korean', rating: 7.6, runtime: 99, availability: 'cinema', colors: ['#3a0ca3', '#ff9e00'], times: T, synopsis: 'Two stall-keeping spirits fall for each other at a market that opens once a year.' },
    { id: 'm22', title: 'Fast Lane Dhaka', year: 2026, genres: ['Action', 'Thriller'], language: 'Bangla', rating: 7.2, runtime: 137, availability: 'cinema', colors: ['#212529', '#f77f00'], times: T, synopsis: 'A delivery rider is caught between two gangs and a city that never stops moving.' },
    { id: 'm23', title: 'Old Town Chuckles', year: 2023, genres: ['Comedy'], language: 'Bangla', rating: 7.0, runtime: 106, availability: 'streaming', colors: ['#e76f51', '#f4a261'], times: [], synopsis: 'A sweet shop owner turns his feud with the tea stall next door into a neighbourhood war.' },
    { id: 'm24', title: 'The Whispering Archive', year: 2025, genres: ['Horror', 'Sci-Fi'], language: 'English', rating: 6.9, runtime: 115, availability: 'streaming', colors: ['#1b263b', '#778da9'], times: [], synopsis: 'A digital archivist hears voices in files that were deleted decades ago.' },
  ];

  // Prices are whole taka. `left` is the live stock the chat bot reports.
  const tier = (price, total, left) => ({ price, total, left });

  const concerts = [
    { id: 'c01', artist: 'Nagorik Band', tour: 'Rooftop Echoes Tour', genres: ['Rock'], city: 'Dhaka', venue: 'Riverfront Arena', date: at(3, 19, 30), colors: ['#1d3557', '#e63946'], tiers: { basic: tier(800, 600, 412), normal: tier(1800, 300, 96), premium: tier(4500, 80, 9) } },
    { id: 'c02', artist: 'Mira & The Monsoons', tour: 'Late Night Standards', genres: ['Jazz'], city: 'Dhaka', venue: 'Blue Lotus Club', date: at(2, 20), colors: ['#0b3954', '#00a6a6'], tiers: { basic: tier(1000, 120, 0), normal: tier(2200, 80, 14), premium: tier(5000, 30, 3) } },
    { id: 'c03', artist: 'The Neon Ferries', tour: 'Harbour Lights', genres: ['Pop'], city: 'Chattogram', venue: 'Port City Dome', date: at(6, 19), colors: ['#ff006e', '#3a86ff'], tiers: { basic: tier(900, 800, 530), normal: tier(2000, 400, 210), premium: tier(4800, 100, 41) } },
    { id: 'c04', artist: 'Ananya Sur', tour: 'Moonlight Melodies', genres: ['Classical', 'Folk'], city: 'Dhaka', venue: 'National Arts Hall', date: at(10, 18, 30), colors: ['#5f0f40', '#fb8b24'], tiers: { basic: tier(700, 300, 188), normal: tier(1500, 250, 60), premium: tier(3500, 60, 0) } },
    { id: 'c05', artist: 'Baul Express', tour: 'Songs of the River', genres: ['Folk'], city: 'Sylhet', venue: 'Tea Garden Amphitheatre', date: at(14, 17), colors: ['#2d6a4f', '#d8a31a'], tiers: { basic: tier(500, 1000, 720), normal: tier(1200, 300, 140), premium: tier(3000, 80, 22) } },
    { id: 'c06', artist: 'DJ Kaalo', tour: 'Afterglow', genres: ['EDM'], city: 'Dhaka', venue: 'Skyline Open Air', date: at(20, 21), colors: ['#10002b', '#00f5d4'], tiers: { basic: tier(1200, 1500, 310), normal: tier(2500, 500, 45), premium: tier(6500, 120, 4) } },
    { id: 'c07', artist: 'Static Bloom', tour: 'Feedback Season', genres: ['Rock'], city: 'Khulna', venue: 'Sundarban Grounds', date: at(27, 19), colors: ['#283618', '#dda15e'], tiers: { basic: tier(600, 900, 650), normal: tier(1400, 300, 233), premium: tier(3200, 60, 38) } },
    { id: 'c08', artist: 'Rhyme Rickshaw', tour: 'Gully Verses', genres: ['Hip-hop'], city: 'Dhaka', venue: 'Warehouse 21', date: at(35, 20, 30), colors: ['#212121', '#ffbe0b'], tiers: { basic: tier(900, 700, 410), normal: tier(1900, 250, 120), premium: tier(4200, 70, 18) } },
    { id: 'c09', artist: 'Saffron Strings Quartet', tour: 'Four Seasons Reimagined', genres: ['Classical'], city: 'Chattogram', venue: 'Harbour Concert Hall', date: at(48, 19), colors: ['#7f5539', '#e9c46a'], tiers: { basic: tier(800, 200, 150), normal: tier(1700, 200, 120), premium: tier(3800, 50, 31) } },
    { id: 'c10', artist: 'Lumen', tour: 'Prism World Tour', genres: ['Pop', 'EDM'], city: 'Dhaka', venue: 'Riverfront Arena', date: at(62, 20), colors: ['#3d5a80', '#ee6c4d'], tiers: { basic: tier(1500, 2000, 1650), normal: tier(3000, 800, 560), premium: tier(8000, 150, 12) } },
    { id: 'c11', artist: 'Old Monk Blues', tour: 'Smoke & Strings', genres: ['Jazz'], city: 'Sylhet', venue: 'Hillside Lounge', date: at(75, 20), colors: ['#432818', '#bb9457'], tiers: { basic: tier(900, 150, 120), normal: tier(1800, 100, 64), premium: tier(4000, 30, 20) } },
    { id: 'c12', artist: 'Kolorob', tour: 'Homecoming', genres: ['Rock', 'Folk'], city: 'Dhaka', venue: 'Riverfront Arena', date: at(110, 19, 30), colors: ['#9b2226', '#0a9396'], tiers: { basic: tier(1000, 1800, 1700), normal: tier(2200, 600, 540), premium: tier(5500, 120, 99) } },
  ];

  const ticketTiers = [
    { id: 'basic', name: 'Basic', tagline: 'Just get me in', refund: 'Non-refundable; can be transferred once', features: ['General admission standing area', 'Entry through the main gate', 'Digital ticket by email'] },
    { id: 'normal', name: 'Normal', tagline: 'A good seat and a clear view', refund: '50% refund up to 72 hours before the show', features: ['Reserved, numbered seat', 'Mid-hall view of the stage', 'Free bottle of water', 'Digital ticket by email and SMS'] },
    { id: 'premium', name: 'Premium', tagline: 'Best seats in the house', refund: 'Free cancellation up to 48 hours before the show', features: ['Front-section seat near the stage', 'Fast-track entry and lounge access', 'Official merch pack', 'Entry into the meet-and-greet draw'] },
  ];

  global.PortalMockDB = { movies, concerts, ticketTiers };
})(window);
