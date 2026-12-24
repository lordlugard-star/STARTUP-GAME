// Who lives on Social, and what they build. The game makes its own people from these parts, and they stay: the one who
// starts something today can fail, grow or help you weeks later. Words only, the rules are in rules/world.js.
export const GIVEN_NAMES =
  'Abdou Aline Alphonse Ambe Annick Armand Arnaud Ateh Aurore Basile Beatrice Bello Bertrand Celestine Christelle Claude Constance Dieudonné Djibril Edith Elvis Emmanuel Enanga Eric Eugénie Fadimatou Félicité Gaston Georgette Germaine Gilles Hadja Hamidou Honorine Hortense Innocent Jacky Joel Josiane Judith Justine Landry Leonie Lucas Manka Marceline Martial Mado Moussa Nafissatou Neh Noella Odette Oumarou Pascal Pauline Placide Rachel Raïssa Raoul Rodrigue Roger Rosine Salomon Samira Sandrine Simon Sonia Stéphane Sidonie Thérèse Thierry Ursule Valentin Viviane Wilfried Yaya Zenabou'.split(
    ' ',
  );
export const LAST_NAMES =
  'Abena Achu Ambassa Atangana Awono Ayissi Bate Besong Bikele Che Djoumessi Ebong Ekane Eyong Fokou Fru Kamdem Kamga Kengne Kuate Lobe Mbarga Mbia Mengue Moukoko Ndip Ndongo Ngono Ngwa Njoya Nkeng Nyambi Oben Onana Ottou Sadou Sama Tabi Tagne Talom Tanyi Tchana Tiku Wandji Yimga Zambo'.split(
    ' ',
  );
export const TOWNS =
  'the lake road, the old station, the hill quarter, the port, the coffee hills, the northern road, the fish market, the bridge quarter, the university hill, the timber yard, the border town, the salt beach'.split(
    ', ',
  );
// What a builder makes: [name, line, picture, colour, who uses it].
export const MADE = [
  ['Tomato Watch', "Today's price in six markets", 'chart', '#c2410c', 'market women'],
  ['Good Seat', 'Know which bus still has a window', 'list', '#2563c9', 'travellers'],
  ['Borehole', 'Which tap has water right now', 'map', '#13807b', 'families'],
  ['Kilo', 'Weigh your harvest with your phone', 'chart', '#8a5a12', 'farmers'],
  ['Landlord', 'Rent, with a receipt both sides believe', 'list', '#5b6b74', 'tenants'],
  ['Tailor Made', 'Your measures, kept for next time', 'shop', '#b8327f', 'tailors'],
  ['Night Nurse', 'Which pharmacy is open now', 'map', '#c2264b', 'parents'],
  ['Three Stones', 'Recipes for what is in the kitchen', 'lesson', '#d9730d', 'cooks'],
  ['Penalty', 'Goals from every small pitch in town', 'chat', '#1f9d55', 'football fans'],
  ['Old Exam', "Last year's papers, with the why", 'lesson', '#3b62c4', 'students'],
  ['Small Change', 'Never look for coins again', 'list', '#0f766e', 'shopkeepers'],
  ['Choir Book', 'Every part of every song', 'chat', '#7a3b8f', 'choirs'],
  ['Goat Finder', 'It wears a bell with a number', 'map', '#4d7c0f', 'herders'],
  ['Wedding List', 'Who brings what, and who said they would', 'list', '#be185d', 'aunties'],
  ['Generator', 'Share one, and share the fuel', 'chart', '#ca8a04', 'neighbours'],
  ['Clean Block', 'Whose turn it is to sweep', 'list', '#0891b2', 'students in rooms'],
  ['Barber First', 'Your number in the queue', 'list', '#374151', 'barbers'],
  ['Rain Coat', 'Riders who go when it rains', 'map', '#1d4ed8', 'riders'],
  ['Lost and Found', 'The town looks for it with you', 'chat', '#9333ea', 'people who lose keys'],
  ['Fish Clock', 'When the boats come back', 'chart', '#0369a1', 'fish sellers'],
  ['Hand Letter', 'You talk, and it writes the letter', 'chat', '#a16207', 'grandparents'],
  ['Half Price', 'Bread of this morning, tonight', 'shop', '#ea580c', 'hungry students'],
  ['Teacher Joe', 'Homework, explained by a real teacher', 'lesson', '#4338ca', 'pupils'],
  ['Block Count', 'How many blocks your wall needs', 'chart', '#78716c', 'builders of houses'],
  ['My Turn', 'The savings group that never forgets', 'list', '#15803d', 'savings groups'],
  ['Sound System', 'Rent speakers from a neighbour', 'shop', '#7c3aed', 'people with a party'],
  ['Vaccine Day', 'It calls before the nurse comes', 'list', '#e11d48', 'mothers'],
  ['Cocoa Dry', 'Is it dry enough to sell?', 'chart', '#7c2d12', 'cocoa farmers'],
  ['Two Wheels', 'Spare parts for every moto', 'shop', '#334155', 'mechanics'],
  ['Story Night', 'The tales of your grandmother, recorded', 'chat', '#6d28d9', 'children'],
  ['Shade', 'Rent a stall for one day', 'map', '#b45309', 'new sellers'],
  ['Light Back', 'Tells you when the power returns', 'chat', '#eab308', 'everybody'],
  ['Pay Day', 'Small wages, on time', 'list', '#047857', 'cleaners and guards'],
  ['Soap Box', 'Made at home, sold in town', 'shop', '#db2777', 'soap makers'],
  ['Good Road', 'Where the holes are this week', 'map', '#475569', 'drivers'],
  ['Class Bell', 'It rings when the lecturer really comes', 'list', '#2f6fd0', 'students'],
];
// What other people do, for those who are not builders.
export const WORK = {
  student: ['Student, second year', 'Student, always tired', 'Student and part-time DJ', 'Student of physics'],
  worker: ['Electrician', 'Nurse', 'Taxi driver', 'Teacher', 'Sells phones', 'Mechanic', 'Radio presenter', 'Baker'],
  investor: ['Invests in small companies', 'Sold a company once', 'Looks for the next thing'],
};
// Comments under their posts, by how the news feels.
export const BACK = {
  good: [
    'You earned this.',
    'I remember when you had nothing but a notebook.',
    'Now they will all say they knew you.',
    'My whole family is dancing.',
    'Teach us.',
    'From here! From HERE!',
    'I told my boss about it. He pretended not to listen.',
    'Do not forget us.',
    'I was user number three. Ask anybody.',
    'Mum, look, this is possible.',
    'I needed to read this today.',
    'Then drinks are on you.',
  ],
  bad: [
    'Courage. It passes.',
    'This happened to my brother too. He is fine now.',
    'Sleep first. Then think.',
    'Who did this? Names.',
    'We are here. Write to me.',
    'I am sorry. You did not deserve it.',
    'I knew it. I said nothing, but I knew it.',
    'Tomorrow is also a day.',
    'Do not answer them. Build.',
    'At least you tried. I am still planning.',
    'This made me angry on a full stomach.',
  ],
  think: [
    'There are two sides here.',
    'I read it three times. I agree with half.',
    'My uncle says the opposite, and he is loud.',
    'Can somebody explain it to me slowly?',
    'Source? Or did your cousin say it?',
    'I come for the comments.',
    'Bookmarking this for my next argument.',
    'Hmm.',
    'And what does the other one say?',
    'This will end in a meeting.',
    'I give it two weeks.',
    'Let us wait. Things always look different on Friday.',
  ],
  ai: [
    'Does it work when the light goes?',
    'My data finished while I read this.',
    'It still cannot find my street.',
    'So do I still need to learn things?',
    'I asked it for a joke. It explained the joke.',
    'We also have clever people. We need the machines.',
    'My little sister broke it in one question.',
    'And who pays for all that electricity?',
    'In my language it says "good morning" at night.',
    'One day somebody from here will do this.',
  ],
};
