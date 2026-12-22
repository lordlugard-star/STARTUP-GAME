// The story: five chapters. People remember what you did, and it comes back in a later chapter.
// Only words and small settings live here. All of it was written by Claude for Lugard to review.
//
// A scene works like a surprise in moments.js, with four more things:
//   day    the earliest day of the chapter on which it can come
//   when   it only comes if this is true
//   mark   what people remember, for example { kevin: 'helped' }. Later scenes read it as m.kevin
//   echo   a message some days later: { days, who, text, fx }
// Any text, fx, when or chance may be a function of (m, f): m is what people remember, f holds facts about your life,
// see storyFacts() in rules/story.js. The last scene of a chapter has end: 1.
import { L } from './moments.js';

const DAD = { who: 'Dad', look: 'dad' },
  KEVIN = { who: 'Kevin', job: 'Your best friend', customer: 'kevin' },
  GRACE = { who: 'Grace', job: 'Your cousin', customer: 'grace' },
  ROSE = { who: 'Tantine Rose', job: 'Your neighbour', customer: 'rose' },
  JORDAN = { who: 'Jordan', job: 'Another founder', look: L(0xffc83d, 'fade') },
  NDI = { who: 'Mr Ndi', job: 'Your lecturer', look: L(0x5b6b74, 'short', { glasses: 0x22303a, top: 'shirt' }) },
  NADINE = { who: 'Nadine', job: 'Best in class', look: L(0xffc83d, 'locs') },
  FABRICE = {
    who: 'Fabrice',
    job: 'Always has a deal',
    look: L(0x8a4fbf, 'fade', { glasses: 0x22303a, top: 'blazer' }),
  },
  KOTTO = { who: 'Madame Kotto', job: 'Owns eleven pharmacies', look: L(0x22303a, 'bun', { top: 'blazer' }) };

// Who stands by you, and who does not.
export const loyal = m => ['partner', 'back', 'brother'].includes(m.kevin),
  proud = m => m.dad === 'proud';
const part = (f, share, least) => -Math.min(f.users, Math.max(least, Math.round(f.users * share)));

export const CHAPTERS = [
  {
    title: 'The fees',
    line: 'Fifty thousand in your pocket, and it is not yours.',
    hook: 'Dad will come to see where his money sleeps.',
    scenes: [
      {
        id: 'c1-loan',
        ...KEVIN,
        day: 0,
        text: (m, f) =>
          `My laptop died, and my client wants his work on Friday. ${f.paid ? 'Lend me 20,000.' : 'I know you have the fees on you. Lend me 20,000.'} You will have it back before the week ends. I swear on my mother.`,
        choices: [
          {
            label: 'Give him 20,000',
            need: 20000,
            hint: (m, f) => (f.paid ? 'It is a lot of money' : "It is Dad's money"),
            fx: { cash: -20000, company: 15 },
            mark: { kevin: 'helped' },
            text: 'He holds your hand a bit too long. "You do not know what you just did for me."',
          },
          {
            label: 'Let him use your laptop at night',
            hint: 'You sleep badly',
            fx: { energy: -20, points: -5 },
            mark: { kevin: 'shared' },
            text: 'He types until four. You sleep with a pillow on your head.',
          },
          {
            label: '"I cannot touch this money"',
            hint: 'True, but he needed you',
            fx: { company: -12 },
            mark: { kevin: 'refused' },
            text: '"I understand," he says. He does not look at you when he says it.',
          },
        ],
      },
      {
        id: 'c1-rose',
        ...ROSE,
        day: 1,
        text: 'Your light was on until three again. That is not homework, I know what homework looks like. Does your father know what you do at night?',
        choices: [
          {
            label: 'Tell her everything',
            hint: 'She talks to the whole street',
            fx: { company: 10 },
            mark: { rose: 'ally' },
            text: 'She listens to the end. "My husband also had an idea once. Nobody helped him." She pours you more tea.',
          },
          {
            label: '"It is homework, Tantine"',
            hint: 'She is not stupid',
            mark: { rose: 'lied' },
            text: '"Homework." She folds her cloth very slowly. "All right."',
          },
          {
            label: 'Ask her to keep it secret',
            need: 3000,
            hint: 'A small gift helps: 3,000 FCFA',
            fx: { cash: -3000 },
            mark: { rose: 'secret' },
            text: 'She puts the money away without counting it. "Me? I have seen nothing."',
          },
        ],
      },
      {
        id: 'c1-kevin',
        ...KEVIN,
        day: 2,
        text: m =>
          ({
            helped:
              'Finished! The client paid me an hour ago. Here is your 20,000, and 6,000 on top. Take it before I spend it.',
            shared: 'The client paid. And you, you look terrible. Because of me. Half of it is yours: 10,000.',
          })[m.kevin] ||
          'I lost the client. He gave the work to somebody with a laptop. Do not worry. It is not your fault.',
        choices: [
          {
            when: m => m.kevin === 'helped',
            label: 'Take the 26,000',
            hint: 'Fair is fair',
            fx: { cash: 26000 },
            text: 'You shake hands. Clean business between friends.',
          },
          {
            when: m => m.kevin === 'helped',
            label: 'Take 20,000. Keep the rest, brother',
            hint: 'Less money, more friend',
            fx: { cash: 20000, company: 20 },
            mark: { kevin: 'brother' },
            text: '"One day you will need me," he says. "And I will remember this."',
          },
          {
            when: m => m.kevin === 'shared',
            label: 'Take the 10,000',
            hint: 'You earned it',
            fx: { cash: 10000 },
            text: '"You see? We are a good team." He means it.',
          },
          {
            when: m => m.kevin === 'shared',
            label: '"Keep it. Buy a laptop"',
            hint: 'So that you can sleep',
            fx: { company: 20 },
            mark: { kevin: 'brother' },
            text: 'He puts the money back very carefully, like something that could break.',
          },
          {
            when: m => m.kevin === 'refused',
            label: 'Go with him to talk to the client',
            hint: 'Tiring',
            fx: { energy: -20, company: 15 },
            mark: { kevin: 'mended' },
            text: 'The client does not change his mind. But Kevin laughs all the way home, for the first time this week.',
          },
          {
            when: m => m.kevin === 'refused',
            label: '"I had no choice"',
            hint: 'Maybe true',
            fx: { company: -8 },
            mark: { kevin: 'cold' },
            text: '"There is always a choice," he says. Then he talks about football.',
          },
        ],
      },
      {
        id: 'c1-dad',
        ...DAD,
        end: 1,
        day: 4,
        job: 'He did not say he was coming',
        text: (m, f) =>
          m.rose === 'lied'
            ? 'I met Tantine Rose at the junction. She says that you do not sleep, and that you lie about why. So. I am here. Tell me yourself.'
            : m.rose === 'ally'
              ? 'I met Tantine Rose at the junction. She told me "be patient with that child". Patient with what?'
              : f.paid
                ? 'The school says the fees are paid. Good. So why do your eyes look like that?'
                : 'I came to see where my money sleeps. The school has not seen it. Where is it?',
        choices: [
          {
            label: 'Show him what you are building',
            hint: m => (m.rose === 'ally' ? 'Rose has prepared him' : 'He may not like it'),
            mark: { dad: 'knows' },
            risk: {
              p: m => (m.rose === 'ally' ? 0.85 : 0.5),
              win: {
                text: 'He holds the phone far from his eyes and presses one button. It works. "Hmm," he says. From him, that is a speech.',
                fx: { trust: 14 },
              },
              lose: {
                text: '"So this is where my money goes. Into a telephone." He leaves. But he knows now, and you did not lie.',
                fx: { trust: -10 },
              },
            },
          },
          {
            label: '"It is only school, Dad"',
            hint: 'Easy today',
            fx: { trust: 6 },
            mark: { dad: 'lied' },
            text: '"Good," he says. He wants to believe you. That is the worst part.',
          },
          {
            label: '"Give me one term. If I fail, I stop"',
            hint: 'A promise. He will not forget it',
            fx: { trust: 4 },
            mark: { dad: 'deal' },
            text: 'He looks at your hand for a while, then he shakes it. "Ten out of twenty. Not nine and a half."',
          },
        ],
      },
    ],
  },
  {
    title: 'The first believers',
    line: 'Building was easy. Now people put their names, and their money, next to yours.',
    hook: m => (m.kevin === 'cold' ? 'Kevin has been seen with Jordan.' : 'Kevin wants to ask you something big.'),
    needs: { text: 'Make your first sale.', ok: f => f.launched && f.sales },
    scenes: [
      {
        id: 'c2-jordan',
        ...JORDAN,
        day: 0,
        text: 'So you are the one everybody talks about. I am Jordan. I have an office, two cars and a team. I am looking for my next product. How does yours work?',
        choices: [
          {
            label: 'Show him everything. Be proud',
            hint: 'He asks very good questions',
            fx: { fun: 12, hype: 8 },
            mark: { jordan: 'saw' },
            text: 'He takes a photo of your screen. "For inspiration," he says.',
          },
          {
            label: 'Smile, and tell him nothing',
            hint: 'Careful',
            mark: { jordan: 'polite' },
            text: '"Smart," he says. He is still smiling, but only with his mouth.',
          },
          {
            label: '"Go and find your own idea"',
            hint: 'People are listening',
            fx: { fun: 8, hype: 12 },
            mark: { jordan: 'enemy' },
            text: 'Somebody behind him laughs. Jordan does not. "We will see each other again."',
          },
        ],
      },
      {
        id: 'c2-grace',
        ...GRACE,
        day: 1,
        text: 'The family savings group has 60,000 this month. I told them to put it in you. If you lose it, I cannot eat at a wedding for ten years. Do you want it?',
        choices: [
          {
            label: 'Take the 60,000',
            hint: 'They will want it back one day',
            fx: { cash: 60000 },
            mark: { grace: 'invested' },
            text: 'She makes you sign in a school notebook, under the names of eleven aunts.',
          },
          {
            label: '"Not yet. I could lose it"',
            hint: 'Honest, but you need money',
            fx: { company: 8 },
            mark: { grace: 'waited' },
            text: 'She closes the notebook. "You know, that answer makes me trust you more."',
          },
        ],
      },
      {
        id: 'c2-ndi',
        ...NDI,
        day: 2,
        when: (m, f) => f.school,
        text: "You sleep in my class. I should be angry. But I saw what you made, on your classmate's phone, during my lesson. There is a contest for young builders. I can write your name.",
        choices: [
          {
            label: 'Yes. Write my name',
            hint: 'More work, more chances',
            fx: { energy: -8, fun: 12 },
            mark: { ndi: 'entered' },
            text: 'He writes it in ink. "Now you cannot embarrass me. In both subjects."',
          },
          {
            label: '"First I want to fix my marks"',
            hint: 'He will help you',
            fx: { grade: 0.8 },
            mark: { ndi: 'studied' },
            text: 'He takes out chapter four and a red pen. It is a long afternoon, and it helps.',
          },
        ],
      },
      {
        id: 'c2-group',
        ...NADINE,
        day: 3,
        when: (m, f) => f.school,
        text: 'We are in the same group for the big project: you, me, Steve, Eric and Larissa. We need a subject before tonight. Eric says that yours already has users. Is it true?',
        choices: [
          {
            label: '"Then let us use my startup"',
            hint: 'Four people look inside it for the first time',
            fx: { friends: 3, points: 15, energy: -8 },
            mark: { group: 'startup' },
            text: 'They open everything. Larissa finds a mistake in one minute. Steve has already shown it to the next table. "All right," says Nadine. "This is better than the price of tomatoes."',
          },
          {
            label: '"Let us take a normal subject"',
            hint: 'Good marks, and nobody asks questions',
            fx: { grade: 0.8 },
            mark: { group: 'normal' },
            text: 'You write twelve pages about the price of tomatoes. It is a good mark. Nobody ever speaks about it again.',
          },
        ],
      },
      {
        id: 'c2-kevin',
        ...KEVIN,
        end: 1,
        day: 4,
        text: m =>
          ({
            brother:
              'I have thought about it for a week. I do not want to help you. I want to build this with you. Ten percent, and I never look at another job.',
            cold: 'I will be honest with you. Jordan offered me a job. Real salary. I told him that I need one night. Give me a reason to say no.',
          })[m.kevin] ||
          'Jordan offered me a job. I said I would think about it, but I would rather work with you. Ten percent?',
        choices: [
          {
            label: 'Give him 10%',
            hint: 'You own less. You are two',
            fx: { own: -10, points: 40, company: 30 },
            mark: { kevin: 'partner' },
            text: 'You shake hands like it is a big contract. It is.',
          },
          {
            when: m => m.kevin !== 'cold',
            label: '"Stay my friend. I pay you per job"',
            need: 10000,
            hint: '10,000 FCFA. He may still leave',
            fx: { cash: -10000, points: 30 },
            risk: {
              p: m => (m.kevin === 'brother' ? 0.9 : 0.5),
              win: { text: '"Fine. But you buy the food." He opens his laptop.', mark: { kevin: 'back' } },
              lose: {
                text: "He does the job, and does it well. On Monday he starts at Jordan's office.",
                fx: { company: -15 },
                mark: { kevin: 'gone' },
              },
            },
          },
          {
            label: '"Take the job"',
            hint: 'You keep everything, and you lose him',
            fx: { company: -20 },
            mark: { kevin: 'gone' },
            text: 'He nods for a long time. "Then we are competitors," he says, and tries to make it a joke.',
          },
        ],
      },
    ],
  },
  {
    title: 'The copy',
    line: 'Somebody with more money is building the same thing.',
    hook: 'The radio wants two founders in one room.',
    needs: { text: 'Get 40 people to use your product.', ok: f => f.users >= 40 },
    scenes: [
      {
        id: 'c3-copy',
        ...JORDAN,
        day: 0,
        text: m =>
          (m.jordan === 'saw'
            ? 'Remember that photo I took? We launched this morning. Same screens. Better colours. '
            : 'We launched this morning. You will find that it looks familiar. ') +
          (m.kevin === 'gone' ? 'Your friend Kevin works fast, by the way.' : 'And mine is free.'),
        choices: [
          {
            label: 'Call your users, one by one',
            hint: 'Very tiring, but they stay',
            fx: (m, f) => ({ energy: -28, people: part(f, m.jordan === 'saw' ? 0.06 : 0.02, 1), company: 10 }),
            mark: { fight: 'people' },
            text: 'By the evening your voice is gone. Most of them did not know that a real person was behind it.',
          },
          {
            label: 'Build what he cannot copy',
            hint: 'Better product. Some people leave',
            fx: (m, f) => ({ energy: -15, points: 55, bugs: 3, people: part(f, m.jordan === 'saw' ? 0.14 : 0.08, 2) }),
            mark: { fight: 'product' },
            text: 'You go home angry, and you write the best code of your life.',
          },
          {
            label: 'Laugh, and do nothing',
            hint: 'Maybe he goes away',
            fx: (m, f) => ({ people: part(f, m.jordan === 'saw' ? 0.22 : 0.14, 3), fun: 5 }),
            mark: { fight: 'nothing' },
            text: 'He does not go away.',
          },
        ],
      },
      {
        id: 'c3-kevin',
        ...KEVIN,
        day: 1,
        when: m => m.kevin === 'gone',
        text: 'Do not say anything. He has not paid me. Three weeks. And he calls your product "the original" when he thinks that I do not hear. I should not have gone.',
        choices: [
          {
            label: '"Come back. Your chair is still here"',
            hint: 'Forgive him',
            fx: { company: 25, points: 25 },
            mark: { kevin: 'back', returned: 1 },
            text: 'He was already carrying his bag. He had been outside for twenty minutes.',
          },
          {
            label: '"You made your choice"',
            hint: 'It feels good for one minute',
            fx: { fun: 5, company: -15 },
            mark: { kevin: 'lost' },
            text: '"Yes," he says. "I did." You hear his steps for a long time.',
          },
        ],
      },
      {
        id: 'c3-loyal',
        ...KEVIN,
        day: 1,
        when: m => ['partner', 'back'].includes(m.kevin) && !m.returned,
        text: 'Jordan called me. 200,000 to leave you, and to bring the code. I said no so fast that I did not even finish my rice. Did I do right?',
        choices: [
          {
            label: '"You did. Tonight I cook"',
            need: 2000,
            hint: '2,000 FCFA',
            fx: { cash: -2000, food: 30, company: 25 },
            text: 'You burn it. He eats all of it.',
          },
          {
            label: '"Of course. Now back to work"',
            hint: 'You are in a hurry',
            fx: { points: 20, company: -8 },
            text: 'He waits a second for something more. Then he opens his laptop.',
          },
        ],
      },
      {
        id: 'c3-list',
        ...FABRICE,
        day: 2,
        text: 'My cousin cleans the office of your friend Jordan. This key has every customer he has. Names, numbers, all. 15,000. Nobody will ever know.',
        choices: [
          {
            label: 'Buy the list',
            need: 15000,
            hint: 'Many new users. It is stealing',
            fx: { cash: -15000, people: 14 },
            mark: { dirty: 1 },
            text: 'You write to all of them that night. Your hands are cold the whole time.',
          },
          {
            label: 'Send him away',
            hint: 'You sleep well',
            fx: { energy: 5 },
            mark: { clean: 1 },
            text: '"Honest people are always tired," he says, and he goes to look for Jordan.',
          },
          {
            label: 'Warn Jordan',
            hint: 'He would not do it for you',
            fx: { fun: 5 },
            mark: { clean: 1, warned: 1 },
            text: 'A long silence on the phone. Then: "Why would you tell me this?" You do not really know.',
          },
        ],
      },
      {
        id: 'c3-class',
        ...NADINE,
        day: 3,
        when: (m, f) => f.school && m.group === 'startup',
        text: "We got the best mark for your project. And now Jordan wants to buy our group's work. He offered each of us 10,000. We said that we must ask you first. What are we to you? Classmates, or more?",
        choices: [
          {
            label: '"More. Let us put it on paper"',
            hint: 'You share 3% between the four of them',
            fx: { own: -3, friends: 4, company: 15 },
            mark: { class: 'loyal' },
            text: 'Eric writes the paper, with a ruler. All four of them sign it on the back of an old CA. Steve cries a little, and says that it is the dust.',
          },
          {
            label: '"Can we speak after the exams?"',
            hint: 'You keep everything. They wait',
            fx: { friends: -2, points: 15 },
            mark: { class: 'waiting' },
            text: '"After the exams," says Nadine. She closes her notebook. They do not sell to Jordan. But they also stop asking how it goes.',
          },
        ],
      },
      {
        id: 'c3-radio',
        who: 'Radio Soleil',
        job: 'You are live, with Jordan',
        end: 1,
        day: 4,
        look: L(0xd6336c, 'bob', { glasses: 0x22303a }),
        text: 'Good evening, town! Two founders, one idea. Jordan says that he was first. You at the back, take the microphone. Who are you, and why should we use yours?',
        choices: [
          {
            label: 'Tell the true story, from the first night',
            hint: m => (m.fight === 'people' ? 'Your users are listening' : 'You may be too shy'),
            risk: {
              p: m => (m.fight === 'people' ? 0.85 : 0.6),
              win: {
                text: 'You talk about the light at three in the morning. The phone lines fill up. The third caller is Ma Solange, and nobody can stop her.',
                fx: { hype: 35, people: 12, fun: 20 },
                mark: { radio: 'won' },
              },
              lose: {
                text: 'You forget your own price. Jordan is smooth. But two people wait for you outside, and they sign up.',
                fx: { people: 2, fun: -12 },
                mark: { radio: 'lost' },
              },
            },
          },
          {
            label: '"He is a thief. He copied me"',
            hint: m => (m.dirty ? 'Are your own hands clean?' : 'Loud, and risky'),
            risk: {
              p: m => (m.dirty ? 0 : 0.6),
              win: {
                text: 'He has no answer. You hear him breathe into the microphone. The whole town hears it too.',
                fx: { hype: 40, people: 8 },
                mark: { radio: 'won' },
              },
              lose: {
                text: m =>
                  m.dirty
                    ? '"A thief?" says Jordan. "Ask this one who bought my customer list." Eleven seconds of silence is very long on the radio.'
                    : '"Prove it," he says. You cannot. Not in thirty seconds.',
                fx: (m, f) => (m.dirty ? { hype: -40, people: part(f, 0.15, 5), trust: -8 } : { hype: -10, fun: -10 }),
                mark: { radio: 'lost' },
              },
            },
          },
          {
            when: m => m.warned,
            label: 'Let Jordan speak first',
            hint: 'You did him a favour once',
            fx: { hype: 25, people: 10, company: 15 },
            mark: { radio: 'won', jordan: 'respect' },
            text: '"Honestly?" says Jordan. "Somebody tried to rob me, and this one called to warn me. If you must choose, choose them." Nobody in the studio expected that. Not even Jordan.',
          },
        ],
      },
    ],
  },
  {
    title: 'What you owe',
    line: 'Everybody who helped you needs something, in the same week.',
    hook: 'Dad heard the radio.',
    needs: { text: 'Get 80 people to use your product.', ok: f => f.users >= 80 },
    scenes: [
      {
        id: 'c4-grace',
        ...GRACE,
        day: 0,
        when: m => m.grace === 'invested',
        text: 'Uncle Emile is in the hospital. The family needs the 60,000. Today, not on Friday. I told them that you would not let us down.',
        choices: [
          {
            label: 'Give back 60,000, and 10,000 more',
            need: 70000,
            hint: '70,000 FCFA',
            fx: { cash: -70000, company: 20 },
            mark: { grace: 'repaid' },
            text: 'She counts it twice and stops talking. "I will tell all eleven of them," she says.',
          },
          {
            label: 'Give half today, half later',
            need: 30000,
            hint: '30,000 FCFA',
            fx: { cash: -30000 },
            mark: { grace: 'half' },
            text: '"Half," she says. "All right. Half is not nothing."',
          },
          {
            label: '"I do not have it"',
            hint: 'It is for a hospital',
            fx: { company: -25, trust: -10 },
            mark: { grace: 'angry' },
            text: 'She does not shout. You wish that she would shout.',
          },
        ],
      },
      {
        id: 'c4-uncle',
        ...GRACE,
        day: 0,
        when: m => m.grace !== 'invested',
        text: 'You remember when you refused the family money? Uncle Emile is in the hospital now, and that 60,000 is paying for it. If you had taken it... Anyway. Will you come and see him?',
        choices: [
          {
            label: 'Go with her, and bring fruit',
            need: 3000,
            hint: '3,000 FCFA and your afternoon',
            fx: { cash: -3000, energy: -12, company: 25 },
            mark: { grace: 'repaid' },
            text: 'He is thin, and he is making jokes. "They tell me you are on the radio now. Do they pay you by the word?"',
          },
          {
            label: '"I have so much work"',
            hint: 'You do',
            fx: { points: 25, company: -15 },
            mark: { grace: 'angry' },
            text: '"Of course," she says. "Work."',
          },
        ],
      },
      {
        id: 'c4-contest',
        ...NDI,
        day: 1,
        when: (m, f) => f.school && m.ndi === 'entered',
        text: 'You are in the final of the contest! It is this afternoon. It is also the afternoon of my extra lesson, the one you need. I cannot choose for you. I really cannot.',
        choices: [
          {
            label: 'Go to the final',
            hint: 'Prize money, or nothing',
            fx: { grade: -0.6, energy: -12 },
            risk: {
              p: m => (loyal(m) ? 0.75 : 0.5),
              win: {
                text: m =>
                  `${loyal(m) ? 'Kevin holds up the phone while you talk. ' : ''}First place. They give you one of those very big cheques that no bank accepts, and then a real one.`,
                fx: { cash: 75000, hype: 25, trust: 8 },
                mark: { ndi: 'champion' },
              },
              lose: {
                text: 'Third place, and a pen. Mr Ndi says that it is a good pen.',
                fx: { hype: 8 },
                mark: { ndi: 'tried' },
              },
            },
          },
          {
            label: 'Stay for the lesson',
            hint: 'Safe marks',
            fx: { grade: 1.2 },
            mark: { ndi: 'studied' },
            text: 'You are the only one in the room. He closes the door and explains everything from the beginning.',
          },
        ],
      },
      {
        id: 'c4-mum',
        who: 'Mum',
        job: 'She is calling, and it is late for her',
        phone: 1,
        day: 2,
        text: 'I will tell you something, and you did not hear it from me. For your fees, your father sold his motorbike. He walks to work now. He says that it is for his health.',
        choices: [
          {
            label: 'Send him 40,000 for a motorbike',
            need: 40000,
            hint: '40,000 FCFA. He will know why',
            fx: { cash: -40000, trust: 12 },
            mark: { bike: 1 },
            echo: { days: 2, who: 'dad', text: 'Somebody sent me money. I will not ask who. The brakes are good.' },
            text: '"I will say that I found it in a book," says Mum. You can hear that she is smiling and crying.',
          },
          {
            label: '"I will pay him back, all of it"',
            hint: 'Words, for now',
            fx: { fun: -8 },
            mark: { promise: 1 },
            text: '"He does not want it back," she says. "He wants you to finish."',
          },
        ],
      },
      {
        id: 'c4-dad',
        ...DAD,
        job: 'He is wearing his good shirt',
        end: 1,
        day: 4,
        text: (m, f) =>
          m.dad === 'lied'
            ? 'I was at the barber. The radio was on. A voice was talking about a business, at three in the morning, in the room that I pay for. I know that voice. You told me it was only school.'
            : m.dad === 'deal'
              ? `I heard you on the radio. The barber turned it up. But we shook hands, you and me. ${f.out ? 'And you lost your place.' : `Your average is ${f.grade}.`} So?`
              : 'I heard you on the radio. I told the barber "that is my child". He gave me a free shave. Now tell me the truth. Can a person live from this thing?',
        choices: [
          {
            when: (m, f) => m.dad === 'deal' && !f.out && f.grade >= 10,
            label: 'Show him your marks',
            hint: 'You kept your word',
            fx: { trust: 30, fun: 25 },
            mark: { dad: 'proud' },
            text: 'He reads the paper twice. He folds it and puts it in his shirt, on the side of the heart. "Then build," he says.',
          },
          {
            when: (m, f) => m.dad === 'deal' && (f.out || f.grade < 10),
            label: '"I failed. I still cannot stop"',
            hint: 'You break your promise to his face',
            fx: { trust: -15 },
            mark: { dad: 'hurt' },
            text: '"A handshake," he says, looking at his hand. "My father never signed a paper in his life."',
          },
          {
            when: m => m.dad === 'lied',
            label: 'Say sorry. Tell him everything',
            hint: m => (m.bike ? 'He has thought about the motorbike' : 'It is late, but it is the truth'),
            risk: {
              p: m => (m.bike ? 0.85 : 0.45),
              win: {
                text: 'You talk for an hour. He does not interrupt once. At the end he asks what a user is.',
                fx: { trust: 18 },
                mark: { dad: 'proud' },
              },
              lose: {
                text: '"I would have said no," he says. "But you did not even give me the chance." He goes home early.',
                fx: { trust: -12 },
                mark: { dad: 'hurt' },
              },
            },
          },
          {
            when: m => m.dad === 'knows',
            label: 'Open the numbers and show him',
            hint: (m, f) => `${f.users} people use it`,
            fx: { trust: 22, fun: 20 },
            mark: { dad: 'proud' },
            text: 'You explain what comes in and what goes out. He corrects one of your sums. He is right.',
          },
          {
            label: '"You never believed in me"',
            hint: 'You cannot take it back',
            fx: { trust: -20, fun: -15 },
            mark: { dad: 'hurt' },
            text: 'He takes a long time to stand up. "I sold what I had," he says. "What do you call that?"',
          },
        ],
      },
    ],
  },
  {
    title: 'The day you cannot split',
    line: 'Three places need you at the same hour. Who will stand there for you?',
    hook: 'Madame Kotto will want an answer.',
    needs: { text: 'Get 150 people to use your product.', ok: f => f.users >= 150 },
    scenes: [
      {
        id: 'c5-offer',
        ...JORDAN,
        day: 0,
        text: m =>
          m.jordan === 'respect'
            ? 'I am closing mine. No, do not be polite, yours is better. My users are looking for a home. Take them. You called me once when you did not have to.'
            : m.radio === 'won'
              ? 'You won, all right? People ask me if I am the copy. I will sell you my users. 40,000, and I go and do something with cars.'
              : 'Be reasonable. I am bigger. 150,000 for a quarter of your company, and we stop fighting. You could sleep again.',
        choices: [
          {
            when: m => m.jordan === 'respect',
            label: 'Shake his hand',
            hint: 'One good deed, a long time ago',
            fx: { people: 45, company: 15 },
            mark: { deal: 'joined' },
            text: '"Do not break it," he says. He gives you the photo that he took of your screen. He printed it.',
          },
          {
            when: m => m.jordan !== 'respect' && m.radio === 'won',
            label: 'Buy his users',
            need: 40000,
            hint: '40,000 FCFA',
            fx: { cash: -40000, people: 40 },
            mark: { deal: 'bought' },
            text: 'He counts the money in front of you. Then he helps you to move them, and he is good at it.',
          },
          {
            when: m => m.jordan !== 'respect' && m.radio !== 'won',
            label: 'Take the 150,000',
            hint: 'You sell 25% to him',
            fx: { cash: 150000, own: -25 },
            mark: { deal: 'sold' },
            text: 'He already had the paper in his bag. He already had your name on it.',
          },
          {
            when: m => m.jordan !== 'respect',
            label: '"No. I do this my way"',
            hint: 'You owe him nothing',
            fx: { fun: 10, hype: 10 },
            mark: { deal: 'none' },
            text: '"I would have said the same," he says. That may be the first true thing he has told you.',
          },
        ],
      },
      {
        id: 'c5-kotto',
        ...KOTTO,
        day: 1,
        text: m =>
          `I have eleven pharmacies, and I want this in all of them. ${m.dirty ? 'I also heard about a customer list. In my business, that word is "theft". Explain.' : 'I asked people about you before I came. I always ask.'} If I sign, I sign on the day of the exam. It is the only day I have.`,
        choices: [
          {
            when: m => m.dirty,
            label: 'Admit it, and say what you changed',
            hint: 'It may cost you the contract',
            risk: {
              p: 0.6,
              win: {
                text: '"Everybody has a list," she says at last. "Few people say it. We continue."',
                fx: { fun: 10 },
                mark: { kotto: 'yes' },
              },
              lose: {
                text: 'She closes her bag. "Thank you for the honesty. I still have to sleep at night." But she keeps your number.',
                fx: { fun: -12 },
                mark: { kotto: 'cold' },
              },
            },
          },
          {
            when: m => m.dirty,
            label: '"That is a lie from Jordan"',
            hint: 'She asked people before she came',
            fx: { fun: -10, hype: -10 },
            mark: { kotto: 'cold' },
            text: '"I see," she says. She writes one word in her notebook. You can read it upside down.',
          },
          {
            when: m => !m.dirty,
            label: '"I will be there"',
            hint: 'It is also the day of the exam',
            fx: { fun: 12 },
            mark: { kotto: 'yes' },
            text: 'She gives you a card. It is so thick that it stands up by itself on the table.',
          },
          {
            when: m => !m.dirty,
            label: 'Ask her for half now',
            hint: 'Brave',
            risk: {
              p: 0.5,
              win: {
                text: 'For the first time she laughs. "Good. I was waiting to see if you would ask."',
                fx: { cash: 60000 },
                mark: { kotto: 'yes' },
              },
              lose: {
                text: '"First show me that you can keep an appointment," she says. But she still gives you the date.',
                fx: { fun: -5 },
                mark: { kotto: 'yes' },
              },
            },
          },
        ],
      },
      {
        id: 'c5-day',
        who: 'The day',
        job: 'Seven in the morning, and your phone does not stop',
        phone: 1,
        end: 1,
        day: 3,
        text: (m, f) =>
          `${m.kotto === 'yes' ? 'Madame Kotto signs at ten, or never.' : 'A client is waiting at ten. A small one, but a client.'} ${f.school ? 'The exam is at ten.' : 'The school office can see you at ten about your future.'} And Mum writes: the family is giving Dad a party for his thirty years of work. At ten. "He will not say that he wants you there. So I am saying it."`,
        choices: [
          {
            label: 'Go to the client',
            hint: m => (m.kotto === 'yes' ? 'The contract of your life' : 'It is only a small one'),
            mark: { day: 'client' },
            fx: (m, f) => dayFx('client', m, f),
            text: (m, f) => dayText('client', m, f),
          },
          {
            label: 'Go to the exam',
            hint: 'What you promised everybody',
            mark: { day: 'exam' },
            fx: (m, f) => dayFx('exam', m, f),
            text: (m, f) => dayText('exam', m, f),
          },
          {
            label: 'Go to Dad',
            hint: 'Thirty years',
            mark: { day: 'dad' },
            fx: (m, f) => dayFx('dad', m, f),
            text: (m, f) => dayText('dad', m, f),
          },
        ],
      },
    ],
  },
];

/* ---- the last day: whoever you treated well stands in the place where you cannot be ---- */
// Is this place all right today, because you go there or because somebody goes for you?
export const covered = (place, m) =>
  m.day === place ||
  {
    client: loyal(m) || m.class === 'loyal',
    exam: ['champion', 'tried', 'studied'].includes(m.ndi),
    dad: m.grace === 'repaid',
  }[place];

function dayFx(go, m, f) {
  const now = { ...m, day: go },
    big = m.kotto === 'yes',
    fx = {};
  if (covered('client', now)) fx.cash = big ? 180000 : 30000;
  if (f.school) fx.grade = covered('exam', now) ? 1.5 : -2;
  fx.trust = go === 'dad' ? 30 : covered('dad', now) ? 8 : -20;
  return fx;
}
function dayText(go, m, f) {
  const now = { ...m, day: go },
    big = m.kotto === 'yes',
    out = [];
  if (go === 'client')
    out.push(
      big
        ? 'Madame Kotto signs eleven times, once for each pharmacy.'
        : 'The small client signs. It is not much, but it is real.',
    );
  else
    out.push(
      !loyal(m) && covered('client', now)
        ? `Nadine closes her book and goes to the client, with Eric to count. They come back with ${big ? 'eleven signatures' : 'a signature'}, and a list of what you must repair.`
        : covered('client', now)
          ? `Kevin puts on your only jacket and goes to the client. He comes back with ${big ? 'eleven signatures' : 'a signature'} and a stain on the sleeve.`
          : 'Nobody goes to the client. At eleven the phone stops ringing.',
    );
  if (go === 'exam')
    out.push(
      f.school
        ? 'You write until your hand hurts.'
        : 'The school office gives you a form, and a chair, and a second look.',
    );
  else if (f.school)
    out.push(
      covered('exam', now)
        ? 'Mr Ndi puts your paper in his own drawer. "You will write it tonight, in front of me."'
        : 'Your chair at the exam stays empty.',
    );
  if (go === 'dad')
    out.push(
      proud(m)
        ? 'Dad stops in the middle of his speech when you come in. He has to start again.'
        : 'Dad sees you at the door. He says nothing, and he moves one chair so that you can sit next to him.',
    );
  else
    out.push(
      covered('dad', now)
        ? 'Grace sits in your chair next to Dad and holds up the phone, so that he can see you wave.'
        : 'There is an empty chair next to Dad. Mum leaves it there all day.',
    );
  return out.join(' ');
}

// How it ended, person by person. Shown once after the last scene, and kept in the Story app.
export function ending(m, f) {
  const places = ['client', 'exam', 'dad'].filter(p => covered(p, m)).length;
  return {
    title: ['', 'You did it alone', 'Almost everything', 'You were never alone'][places],
    lines: [
      [
        'Kevin',
        {
          partner: 'He has ten percent, and he still eats your food.',
          back: 'He came back, and he stayed.',
          brother: 'He never asked for anything. You still owe him one.',
        }[m.kevin] || 'You see him sometimes. He crosses the street to say hello, and it stays at hello.',
      ],
      [
        'Grace',
        {
          repaid: 'She tells everybody at weddings that she believed in you first.',
          half: 'She still has a page with your name in the notebook.',
          angry: 'She answers your messages with one word.',
        }[m.grace] || 'She is waiting for your call.',
      ],
      ...(m.group
        ? [
            [
              'Your classmates',
              {
                loyal: 'They still have the paper with four signatures. Steve framed his.',
                waiting: 'They say hello in the corridor. You never had that talk after the exams.',
              }[m.class] ||
                (m.group === 'startup'
                  ? 'They tell everybody that they saw it first.'
                  : 'You remember their names, and the price of tomatoes.'),
            ],
          ]
        : []),
      [
        'Jordan',
        m.deal === 'joined'
          ? 'He sends you customers. You send him jokes.'
          : m.deal === 'sold'
            ? 'He owns a quarter of your dream, and he calls every Monday.'
            : m.radio === 'won'
              ? 'He sells cars now. He is very good at it.'
              : 'He is still there, across the street, with better colours.',
      ],
      [
        'Dad',
        m.dad === 'proud'
          ? 'He keeps your first receipt in his Bible.'
          : m.day === 'dad'
            ? 'You two do not talk about it. But he moved the chair.'
            : 'He asks Mum how you are. He knows that you can hear him.',
      ],
    ],
    last: `${f.users} people use what you built. ${places === 3 ? 'On the worst day, everybody you had helped was standing somewhere for you.' : places === 2 ? 'One chair stayed empty. You know which one.' : 'You chose one place, and nobody was in the other two. Next time, who would you help first?'}`,
  };
}
