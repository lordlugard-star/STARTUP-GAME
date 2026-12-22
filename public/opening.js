// The opening of the game: the light goes, your family writes, your torch shows the room, and the light comes back.
// Only words live here. All of it was written by Claude for Lugard to review. The windows are in ui/opening.js.

export const FAMILY = { bea: 'Tantine Bea', paul: 'Tonton Paul', mum: 'Mum', dad: 'Dad', grace: 'Grace' };

// What the family writes in the group. {me} is your name, {startup} the name of your startup, {school} your university.
export const CHAT = {
  hello: [
    ['bea', 'Eeeh! Our child is at the UNIVERSITY!'],
    ['paul', 'The first one in this whole family. I told everybody at work.'],
    ['mum', 'I have not stopped smiling since this morning.'],
    ['bea', 'Remind me, which one is this? I have so many of you. What is your name?'],
  ],
  name: [
    ['bea', '{me}! Of course. I carried you on my back.'],
    ['paul', 'Send us a photo. I want to show my boss.'],
  ],
  photo: [['mum', 'Look at my child! But you are thin. Are you eating?']],
  noPhoto: [['mum', 'No light there also? Here it is three days now.']],
  child: [['bea', 'I remember this one as a small child. Always doing something. What was it again?']],
  path: {
    builder: [['paul', 'My radio! It was you? It never worked again.']],
    hustler: [['bea', 'You sold me my own biscuits. Twice.']],
    scholar: [['mum', 'I kept every report card. All of them.']],
  },
  kind: [['paul', 'And which university is it? A public one, or one of the expensive ones?']],
  which: [['paul', 'Say the name well. I will repeat it tomorrow.']],
  school: [
    ['paul', '{school}. Wow!'],
    ['bea', 'I am putting it on my status. And what do you study there?'],
  ],
  faculty: [['bea', 'There is more than one kind? Which one?']],
  course: [
    ['mum', 'I do not understand it, and I am very proud.'],
    ['grace', 'And the thing you build on your laptop at night? What is it called?'],
  ],
  startup: [
    ['grace', '{startup}. I like it.'],
    ['dad', '{path}'],
    ['dad', 'This {startup}. Is it serious?'],
  ],
  end: [['paul', 'Ah, leave the child! University! Good night, everybody.']],
};

// What you can answer. The small line says what it does in the game.
export const ME = {
  name: 'It is me, {me}.',
  photo: 'Take a photo',
  noPhoto: 'Not now, there is no light',
  noPhotoSay: 'Not now, there is no light here.',
  photoSay: 'Here.',
  path: {
    builder: 'I opened the radio to see inside',
    hustler: 'I sold biscuits to the whole class',
    scholar: 'I was first in class, every year',
  },
  kinds: {
    public: ['A public one', 'Dad can pay it'],
    private: ['A private one', 'Dad pays a lot, and watches you closely'],
  },
  spin: ['Guess, Tonton', 'The game picks one for you'],
  noStartup: 'It has no name yet',
};

// "Is it serious?" He wants proof, and no answer is enough. He comes back to it when he calls, see remembers.
export const DAD_ASKS = {
  proud: {
    say: 'It will be big, Dad.',
    back: 'Big how? Show me one person who has paid you. Until then, your books.',
    remembers: 'You told me it will be big. I am still waiting to see it.',
  },
  joking: {
    say: 'Serious? I cannot even pay for light.',
    back: 'You laugh. The day somebody pays you for it, I will laugh too. Until then, your books.',
    remembers: 'And no jokes with this one.',
  },
  honest: {
    say: 'I do not know yet. But I want to try.',
    back: 'That is honest. But trying is not proof. Show me one person who has paid you. Until then, your books.',
    remembers: 'You told me you want to try. Try. But the fees come first.',
  },
};

// Two private messages, after the group is quiet. Ma Solange is then in your contacts.
export const PRIVATE = {
  kevin: [
    'My guy! The light is gone here also.',
    'Ma Solange at the shop asked me who can build things. I gave her your name. When yours works, go and see her.',
  ],
  kevinMe: 'I will go and see her.',
  dad: ['Have you eaten?'],
  dadMe: [
    ['Yes, Dad.', 'Good.'],
    ['Not yet.', 'Eat. Then sleep.'],
  ],
};

// What your torch finds. at: the thing in the room.
export const TORCH = [
  { at: 'desk', name: 'Your desk', text: 'You build your startup here, at night, when everybody sleeps.' },
  { at: 'bed', name: 'Your bed', text: 'Tired people build slowly. So sleep, even when you do not want to.' },
  { at: 'door', name: 'The door', text: 'Behind it is the town: school, work, and the people who may pay you.' },
];
export const CHEERS = ['Light!', 'Light don come!', 'Eeeh!', 'Charge your phones!'];

// The first call from Dad, after the game has started. {fees} is what he says about the money, see DAD_PAYS in schools.js.
export const FEES_CALL = {
  hello: 'Good morning. I hope you slept.',
  text: '{me}. You saw it? Fifty thousand. {fees} I borrowed a part of it, and the school wants it by Friday. {remembers}',
  choices: [
    { say: 'Yes, Dad. I will pay it by Friday.', back: 'Good. Finish school. The rest can wait.', fx: { trust: 5 } },
    { say: 'Thank you, Dad. I know it is not easy.', back: '... Hmm. Eat well.', fx: { trust: 2, company: 8 } },
    {
      say: 'Dad, a part of it could start my business.',
      back: 'Business? With which proof? Bring me one person who has paid you, and then we talk.',
      fx: { trust: -5 },
    },
  ],
};
