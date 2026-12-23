// The universities you can choose, and the classmates who can build with you. Only words and colours live here.
// The numbers are under schools and campus.mates in balance.json.
// All of it was written by Claude for Lugard to review. The schools are invented. They are not real places.

// look: the colours of its buildings, see campus.js and lecture-hall.js.
// favour: what this school can do for your startup, once a semester.
export const SCHOOLS = {
  kolemba: {
    name: 'University of Kolemba',
    look: { wall: 0xe0a458, trim: 0x9c4a2e, roof: 0xa5583f },
    line: 'Four thousand students, eight hundred chairs. Everybody knows somebody here.',
    good: 'The biggest crowd to share your product with',
    bad: 'After 9:00 there is no chair left, and you hear nothing',
    favour: {
      by: 'Student union',
      label: 'A table at the main gate',
      text: 'By noon your voice is gone, and the list of names is long.',
    },
  },
  poly: {
    name: 'Kolemba Polytechnic',
    look: { wall: 0xb9c4c4, trim: 0xc9702a, roof: 0x55697a },
    line: 'Workshops, old machines, and lecturers who test you before you sit down.',
    good: 'A night in the computer lab helps you build',
    bad: 'Most CAs come early, when you know only one lesson',
    favour: {
      by: 'Lab keeper',
      label: 'A night in the computer lab',
      text: 'He locks you in at ten and opens at six. You never built so much.',
    },
  },
  ndara: {
    name: 'University of Ndara Hills',
    look: { wall: 0xefe3c4, trim: 0x3f7a4c, roof: 0x2f6b4f },
    line: 'Cool air, a quiet campus, and a long road to get there.',
    good: 'More school points, and a small grant for student businesses',
    bad: 'The road makes you more tired',
    favour: {
      by: 'Dean of students',
      label: 'Student business grant',
      text: 'Three forms, two stamps, and then real money.',
    },
  },
  aurelia: {
    name: 'Saint Aurelia Business School',
    look: { wall: 0xfaf5ea, trim: 0x7a1f3a, roof: 0x8a3a2e },
    line: 'Air conditioning, neckties, and classmates whose parents own things.',
    good: "A classmate's parent can order from you",
    bad: 'Dad pays so much that he watches you closely. He sends less money',
    favour: {
      by: "A classmate's mother",
      label: 'An order from her company',
      text: '"My daughter says you are serious. Send me the bill."',
    },
  },
  horizon: {
    name: 'Horizon Tech Institute',
    look: { wall: 0xdfe8ee, trim: 0x1f6fb2, roof: 0x2c3a47 },
    line: 'New computers, a glass door, and a demo day with cameras.',
    good: 'Demo day brings hype and users',
    bad: 'Dad pays a lot, and sends less money',
    favour: {
      by: 'Partners office',
      label: 'A place at demo day',
      text: 'Four minutes on a small stage. People take photos of your screen.',
    },
  },
  brighthill: {
    name: 'Bright Hill College',
    look: { wall: 0xf6d98a, trim: 0x2b4a7d, roof: 0xb8492f },
    line: 'Thirty students in a class. The lecturers know your name, and your mother.',
    good: 'You make friends faster',
    bad: 'Miss one class, and they write to your parents',
    favour: {
      by: 'The director',
      label: 'A word from the director',
      text: 'He puts your name in the school newsletter, and lends you his own computer room.',
    },
  },
};
export const KINDS = {
  public: ['Public', 'Dad sends you the whole fee: 50,000 FCFA.'],
  private: ['Private', 'Dad pays most of it at the bank. You carry the last 50,000 FCFA.'],
};
// What Dad says about the fees when he calls on the first morning. PLACEHOLDER lines.
export const DAD_PAYS = {
  none: 'It is for your school fees, and nothing else.',
  public: 'That is the whole fee for {name}, and it is for nothing else.',
  private: 'The other {dad} I paid at the bank myself. This is the last part for {name}, and it is for nothing else.',
};

// The four who sit near you in class, see interiors.js. role: what they do for the startup.
export const CLASSMATES = {
  steve: {
    name: 'Steve',
    role: 'Tells everybody',
    about: 'Sleeps in class, but knows the whole campus by name.',
    ask: 'Let me sell it. I already talk all day for free.',
    welcome: 'I told eleven people before I even sat down.',
  },
  eric: {
    name: 'Eric',
    role: 'Collects the money',
    about: 'Counts everything, also his missing photocopies.',
    ask: 'Who owes you money? Give me the list.',
    welcome: 'I opened a notebook for us. It has columns.',
  },
  larissa: {
    name: 'Larissa',
    role: 'Tests and designs',
    about: 'Has the best notes in class, and an opinion on every screen.',
    ask: 'Your buttons are ugly. I can fix that.',
    welcome: 'I found nine problems on the way here. In the taxi.',
  },
  nadine: {
    name: 'Nadine',
    role: 'Builds with you',
    about: 'Best in class. She does not work with people who fail.',
    ask: 'I read your code. It is brave. I can make it good.',
    welcome: 'I start with the hard part. Do not disturb me before eight.',
  },
};
// What they write in the team chat when exams start. PLACEHOLDER line.
export const EXAM_BREAK = 'Exams this week. No startup until Friday, we all need to pass.';
