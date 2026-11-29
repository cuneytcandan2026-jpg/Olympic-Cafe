// Christmas and New Year 2026/27. Everything festive on the site reads from here.
// Times are UTC. The UK is on GMT (UTC+0) in December and January, so they are UK times too.
export const SEASON = {
  // The Christmas look runs to the end of Boxing Day, then the New Year look takes over.
  newYearFrom: '2026-12-27T00:00:00Z',
  // The hero counts down to this moment, then says Happy New Year.
  midnight: '2027-01-01T00:00:00Z',
  // 2pm UK time on New Year's Day. Everything festive disappears, even on a page someone already has open.
  until: '2027-01-01T14:00:00Z',
  year: 2027,
};

// Nothing festive is built once the season is over, or with FESTIVE=off.
export const SEASON_ON = process.env.FESTIVE !== 'off' && Date.now() < Date.parse(SEASON.until);

// One per pull of the hero cracker, in a shuffled order, so nobody sees a repeat until they have read them all.
export const CRACKER_JOKES = [
  { q: "What's Santa's favourite breakfast?", a: 'Ho-ho-hash browns.' },
  { q: "What's the cheesiest Christmas carol?", a: 'Deck the Halloumi.' },
  { q: "What's a coffee's favourite Christmas song?", a: 'All I want for Christmas is brew.' },
  { q: 'What do snowmen eat for breakfast?', a: 'Snowflakes.' },
  { q: 'Why did the turkey join the band?', a: 'It already had the drumsticks.' },
  { q: 'What do eggs say when the Christmas party starts?', a: "Let's get cracking!" },
  { q: 'Why was the Christmas tree bad at knitting?', a: 'It kept dropping its needles.' },
  { q: 'How does a snowman get around?', a: 'By icicle.' },
  { q: 'What do elves learn at school?', a: 'The elf-abet.' },
  { q: "What's the best thing to put in a mince pie?", a: 'Your teeth.' },
  { q: 'Why did Rudolph get a bad school report?', a: 'He went down in history.' },
  { q: 'What do you get if you cross a bell with a skunk?', a: 'Jingle smells.' },
  { q: 'What did the gingerbread man put on his bed?', a: 'A cookie sheet.' },
  { q: 'Why does Santa have three gardens?', a: 'So he can hoe, hoe, hoe.' },
  { q: 'Which side of a turkey has the most feathers?', a: 'The outside.' },
  { q: "What's the most popular wine at Christmas?", a: '"I don\'t like sprouts!"' },
  { q: 'What do you call a cat on the beach at Christmas?', a: 'Sandy Claws.' },
  { q: "What do you call Santa's little helpers?", a: 'Subordinate clauses.' },
];
