// Phone calls with your parents. The game picks two things to talk about, then you may ask for one thing.
// All lines are PLACEHOLDER lines by Claude, waiting for real ones from Lugard.
// when: is this subject true today? f holds facts about your life, see facts() in rules/calls.js.
// missed: what they write when you do not answer.
// choices: what you say, what they answer, and what it changes. lie: you hid the truth, and it can come out later.
import { FEES_CALL } from './opening.js';

export const CALLS = {
  mum: {
    missed: 'You are busy? Even one minute? All right.',
    hello: {
      low: 'So you remember that you have a mother.',
      mid: 'My child! Wait, let me go outside, the television is loud.',
      high: 'Ah, my big boss is calling! I was just talking about you.',
    },
    topics: [
      {
        id: 'caught',
        when: f => f.caught,
        text: 'The school wrote to us. You told me that everything was fine. Why did you lie to me?',
        choices: [
          {
            say: 'I was ashamed. I am sorry, Mum.',
            back: 'Never be ashamed with me. But tell me first next time.',
            fx: { trust: 5 },
          },
          { say: 'I did not want you to worry.', back: 'And now I worry twice.', fx: { trust: -2 } },
          {
            say: 'It is not that serious.',
            back: 'Not serious? Let me not tell your father you said that.',
            fx: { trust: -8 },
          },
        ],
      },
      {
        id: 'out',
        when: f => f.out,
        text: 'Your father has not eaten well since the school sent you away. What will you do now?',
        choices: [
          {
            say: 'I will register again. I am saving for it.',
            back: 'Good. That is what I will tell him tonight.',
            fx: { trust: 6 },
          },
          {
            say: 'My startup is my school now.',
            back: 'Then it must feed you, because he will not.',
            fx: { trust: -5, fun: 6 },
          },
        ],
      },
      {
        id: 'marks',
        when: f => f.school && f.grade < 10,
        text: 'How is school? And do not tell me "fine". Tell me the number.',
        choices: [
          {
            say: 'It is hard. My average is {grade}.',
            back: 'Thank you for the truth. Go to class, and I will talk to your father.',
            fx: { trust: 5 },
          },
          {
            say: 'It is fine, Mum. I am passing.',
            back: 'God is good! I will tell everybody at church.',
            fx: { trust: 6 },
            lie: 1,
          },
          { say: 'I am too busy with my app for that.', back: 'Busy? With whose fees?', fx: { trust: -6 } },
        ],
      },
      {
        id: 'missed',
        when: f => f.missed > 0,
        text: "Junior's mother says that you were not in class. Were you sick?",
        choices: [
          {
            say: 'No. I was working on the startup.',
            back: 'At least you say it straight. But school first, please.',
            fx: { trust: -1 },
          },
          {
            say: 'Yes, a little fever.',
            back: 'Oh, sorry! I am sending you something to eat.',
            fx: { trust: 1 },
            later: { fx: { food: 45 }, text: 'Did the food arrive? Eat it hot, and rest.' },
            lie: 1,
          },
        ],
      },
      {
        id: 'fees',
        when: f => f.school && !f.paid,
        text: 'Your father counted that money three times. Did you pay the school?',
        choices: [
          {
            say: 'Not yet. I will do it before Friday.',
            back: 'Do it tomorrow. Money that sleeps in a pocket walks away.',
            fx: {},
          },
          { say: 'Yes, Mum. All paid.', back: 'Good child. I will tell him.', fx: { trust: 5 }, lie: 1 },
          {
            say: 'Can I use a part of it for my business?',
            back: 'I did not hear that. You did not say that.',
            fx: { trust: -6 },
          },
        ],
      },
      {
        id: 'passing',
        when: f => f.school && f.grade >= 12,
        text: 'Mr Ndi greeted me at the market. He used the word "serious" about you!',
        choices: [
          {
            say: 'I had good teachers. At home too.',
            back: 'Ah, this child! You want me to cry in the street?',
            fx: { trust: 4, company: 10 },
          },
          {
            say: 'I work at night so that I can do both.',
            back: 'Both, yes. But sleep is also a subject.',
            fx: { trust: 2, energy: 4 },
          },
        ],
      },
      {
        id: 'tired',
        when: f => f.energy < 40,
        text: 'Your voice is heavy. Are you sleeping?',
        choices: [
          {
            say: 'You are right. I will sleep early tonight.',
            back: 'Good. The computer will still be there tomorrow.',
            fx: { trust: 2 },
          },
          {
            say: 'There is no time to sleep, Mum.',
            back: 'Then there will be time for the hospital.',
            fx: { trust: -2 },
          },
        ],
      },
      {
        id: 'hungry',
        when: f => f.food < 45,
        text: 'What did you eat today?',
        choices: [
          {
            say: 'Bread. And also bread.',
            back: 'Bread! I am giving a parcel to the bus driver now.',
            fx: {},
            later: { fx: { food: 45 }, text: 'The driver has your parcel. Rice and stew. Share it with nobody.' },
          },
          { say: 'I ate well, do not worry.', back: 'Hmm. You were always a bad liar.', fx: { company: 4 } },
        ],
      },
      {
        id: 'job',
        when: f => f.job,
        text: 'Rose tells me that you work at {job} now. With school?',
        choices: [
          {
            say: 'Only until the startup can pay me.',
            back: 'Hard work never killed anyone. Bad planning did.',
            fx: { trust: 3 },
          },
          {
            say: 'I need the money, Mum.',
            back: 'We are trying our best here, you know.',
            fx: { trust: -1, company: 5 },
          },
        ],
      },
      {
        id: 'people',
        when: f => f.users >= 20,
        text: 'They say {users} people use your thing. What do they do with it?',
        choices: [
          {
            say: 'Imagine a notebook that never gets lost.',
            back: 'Ah! That I understand. My group needs that.',
            fx: { trust: 4, users: ['family', 2] },
          },
          { say: 'It is a cloud platform with an AI layer.', back: 'My child, are you eating?', fx: { fun: 4 } },
          {
            say: 'They complain, mostly.',
            back: 'Then you are in business. Complaints are customers.',
            fx: { fun: 6, trust: 2 },
          },
        ],
      },
      {
        id: 'broke',
        when: f => f.cash < 5000,
        text: 'How is your pocket? And do not lie to your mother.',
        choices: [
          {
            say: 'It is empty, Mum.',
            back: 'I will find something small. Do not tell your father.',
            fx: { cash: 4000 },
          },
          { say: 'I will manage.', back: 'That is what your father says too. Before he borrows.', fx: { trust: 3 } },
        ],
      },
      {
        id: 'cousin',
        text: 'Your cousin has a job at the ministry now. With a badge!',
        choices: [
          {
            say: 'Good for him. I am making my own badge.',
            back: 'You and your mouth! Your father almost laughed.',
            fx: { fun: 6, trust: 1 },
          },
          {
            say: 'I can also apply there, if you want.',
            back: 'I want you to be happy. And to have a badge.',
            fx: { trust: 4, fun: -4 },
          },
        ],
      },
      {
        id: 'uncle',
        text: 'Your uncle asks what a startup is. What do I tell him?',
        choices: [
          {
            say: 'A small business that wants to grow fast.',
            back: 'Business. Good. That word he knows.',
            fx: { trust: 3 },
          },
          { say: 'Tell him to wait and see.', back: 'He has been waiting since you were born.', fx: { fun: 5 } },
        ],
      },
      {
        id: 'father',
        text: 'Your father does not say it, but he asks about you every evening.',
        choices: [
          {
            say: 'Tell him that I am trying.',
            back: 'I will. He knows how to pretend that he does not hear.',
            fx: { trust: 5 },
          },
          { say: 'He can call me himself.', back: 'You two have the same head. It is a hard one.', fx: { trust: -2 } },
        ],
      },
      {
        id: 'church',
        text: 'I put your name in the prayers on Sunday. What must we ask for?',
        choices: [
          { say: 'Light. Just light, and good internet.', back: 'For that, even God is in the queue.', fx: { fun: 8 } },
          { say: 'My exams.', back: 'We pray. But you read.', fx: { trust: 4 } },
        ],
      },
    ],
    asks: {
      voice: {
        label: 'I just wanted to hear your voice',
        back: 'You will make me cry in front of the neighbours.',
        fx: { company: 18, trust: 2 },
      },
      money: {
        label: 'Can you send me a little money?',
        days: 9,
        trust: 30,
        back: 'I put {money} on your phone. Your father must not know.',
        fx: { cash: 8000 },
        no: 'After what you did? Ask your father. No, better do not ask him.',
        noFx: { trust: -2 },
      },
      dad: {
        label: 'Please talk to Dad for me',
        days: 6,
        trust: 10,
        back: 'I will do it after he eats. He listens better after he eats.',
        fx: { trust: 8 },
        no: 'This time you will talk to him yourself.',
      },
      share: {
        label: 'Can you show my app to your friends?',
        days: 4,
        app: 1,
        trust: 25,
        back: 'I will show it at the savings meeting. If it shames me, you will hear me.',
        fx: { users: ['family', 3] },
        no: 'Let me first believe in it myself.',
      },
    },
    bye: 'Greet your friends. Eat. And call me before you need something!',
  },
  dad: {
    missed: 'You have my money and no time. Call me when you have paid the school.',
    hello: {
      low: 'Yes. Speak.',
      mid: 'Hello. Is something broken?',
      high: 'Ah. I was going to call you. How is the work?',
    },
    topics: [
      // The first morning. only: they talk about nothing else. hello: how they start.
      { id: 'newFees', when: f => f.newFees, only: 1, ...FEES_CALL },
      {
        id: 'caught',
        when: f => f.caught,
        text: 'You told your mother one thing, and the school told me another thing. Which one is true?',
        choices: [
          {
            say: 'The school. I was wrong, Dad.',
            back: 'Somebody who can say that can still be repaired.',
            fx: { trust: 6 },
          },
          { say: 'It is complicated.', back: 'No. It is simple. You lied.', fx: { trust: -8 } },
        ],
      },
      {
        id: 'out',
        when: f => f.out,
        text: 'I sold my motorbike for that school. Do you know that?',
        choices: [
          {
            say: 'I will pay you back. All of it.',
            back: 'I do not want it back. I want you to finish something.',
            fx: { trust: 6 },
          },
          { say: 'I did not ask you to do that.', back: '...', fx: { trust: -12, company: -10 } },
        ],
      },
      {
        id: 'marks',
        when: f => f.school && f.grade < 10,
        text: 'Give me the average. Only the number.',
        choices: [
          { say: '{grade}, Dad.', back: 'I have heard worse. From your uncle. Fix it.', fx: { trust: 3 } },
          { say: 'It will be good at the end.', back: 'That is not a number.', fx: { trust: -4 } },
          { say: 'Above ten.', back: 'Good. Then I sleep tonight.', fx: { trust: 6 }, lie: 1 },
        ],
      },
      {
        id: 'passing',
        when: f => f.school && f.grade >= 11,
        text: 'I saw your marks. I put the paper on the wall.',
        choices: [
          { say: 'Thank you for paying for it.', back: 'Hmm. It is my work. You do yours.', fx: { trust: 5 } },
          {
            say: 'So now can I do my startup?',
            back: 'I did not say that. But I did not say no.',
            fx: { trust: 2, fun: 8 },
          },
        ],
      },
      {
        id: 'users',
        when: f => f.users >= 50,
        text: 'A man at my work uses your thing. He did not know that you are my child.',
        choices: [
          {
            say: 'And what did you tell him?',
            back: 'That it is mine. The child, not the thing.',
            fx: { trust: 6, fun: 8 },
          },
          { say: 'Did he pay?', back: 'Ha! Now you talk business.', fx: { trust: 4 } },
        ],
      },
      {
        id: 'work',
        text: 'I started to work at sixteen. Nobody gave me a computer.',
        choices: [
          {
            say: 'What was your first job?',
            back: 'I carried cement. Then I counted cement. Counting is better. Remember that.',
            fx: { trust: 5, company: 8 },
          },
          { say: 'The world has changed, Dad.', back: 'Cement has not changed.', fx: { trust: -2, fun: 4 } },
        ],
      },
      {
        id: 'plan',
        text: 'If this business dies, what is your plan?',
        choices: [
          { say: 'My diploma. That is why I go to class.', back: 'Now you are talking.', fx: { trust: 6 } },
          { say: 'It will not die.', back: 'Everything can die. A plan is not a curse.', fx: { trust: -2 } },
        ],
      },
    ],
    asks: {
      sorry: {
        label: 'I am sorry for the worry, Dad',
        days: 5,
        back: 'It is all right. Finish what you started.',
        fx: { trust: 5 },
      },
      loan: {
        label: 'Can you put money in my startup?',
        days: 14,
        trust: 70,
        back: 'I spoke to your mother. {money}. It is not a gift. It is a test.',
        fx: { cash: 25000 },
        no: 'My money already works. It pays your room.',
        noFx: { trust: -3 },
      },
      numbers: {
        label: 'Let me read you my numbers',
        days: 6,
        app: 1,
        back: '{users} people? Read it again, slowly. Hmm. Good.',
        fx: { trust: 8 },
      },
    },
    bye: 'All right. Do not waste your credit.',
  },
};
