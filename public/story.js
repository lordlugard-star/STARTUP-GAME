// The story: every line people say, what you can build, and who you sell to.
// Only words and small settings live here, so it is safe to change. Prices and other numbers are in balance.json.
// Lines marked PLACEHOLDER were written by Claude and wait for real ones from Lugard.

// PLACEHOLDER: what Dad says when the game opens. Each answer changes how much he trusts you.
export const OPENING = [
  { who: 'Dad', text: 'Count it well. Fifty thousand. It is for your school fees and nothing else.', next: 'Go on' },
  { who: 'Dad', text: 'I borrowed part of it. The school wants it by Friday. Last term your marks were not good, and we are all watching you.', choices: [
    { label: 'Yes, Dad. I will pay it by Friday.', trust: 5, reply: 'Good. Finish school first. The rest can wait.' },
    { label: 'Dad, I also want to start a business.', trust: -5, reply: 'Business? With which money? Your mates are reading their books. Pass your exams, then we can talk.' },
  ] },
];
export const AFTER_OPENING = 'Dad goes home. The fees are in your pocket, mixed with your own small money. Nobody is checking.';

// PLACEHOLDER: what you hear when you call home. It depends on how much Dad trusts you.
export const HOME_CALLS = {
  low: ['Dad: "So you still remember our number."', 'Mum: "Your father does not want to talk today. Have you eaten?"', 'Dad: "Your cousin has a real job now. You, it is computer, computer."'],
  mid: ['Mum: "Is this startup thing a job? Will they give you a payslip?"', 'Dad: "And school? I did not ask about the computer."', 'Mum: "Eat well, and sleep. The computer will still be there tomorrow."'],
  high: ['Dad: "I told your uncle about you. He laughed, but I told him."', 'Mum: "We are praying for you. Do not forget class."', 'Dad: "Hmm. It seems you are serious."'],
};

// Messages that come by themselves in the morning. {grade} and {money} are filled in by the game. PLACEHOLDER lines.
export const NEWS = {
  feesLate: { title: 'The school called Dad', text: 'Dad: "The fees are not paid? So where is my money?" You are out of class until you pay, and there is now a late fine of {fine}.' },
  goodWeek: { title: 'Sunday call from home', text: 'Your average is {grade} out of 20. Mum: "You see? When you want, you can." She sends you {money}.' },
  badWeek: { title: 'Sunday call from home', text: 'Your average is {grade} out of 20, and you need {pass}. Dad: "This is what I am paying for?" No pocket money this week.' },
  cutOff: { title: 'Dad has had enough', text: 'Dad: "Since you are now a big boss, pay your own rent." From today the room costs you {rent} a day, until he trusts you again.' },
};

// What you can build. no = its number in the list of 30. unlock = the actions that let you see the problem.
// build and sell: 1 easy, 3 hard. pays = money you get for each sale, in FCFA. growth = how well it spreads by itself.
// fit = how much each person needs it: 0 not at all, 1 a little, 2 a lot.
export const IDEAS = {
  chat: { no: 30, name: 'Yet another chat app', short: 'a new chat app', buyers: 'Nobody, really', build: 1, sell: 3, pays: 1000, growth: .3, unlock: [], how: '', problem: 'You had this idea in the shower. Everybody already has a chat app.', fit: { solange: 0, talla: 0, junior: 0 } },
  past: { no: 12, name: 'Past questions with an AI tutor', short: 'past exam questions with an AI tutor', buyers: 'Students', build: 1, sell: 1, pays: 3000, growth: 1, unlock: ['class'], how: 'Go to class.', problem: 'The whole class photocopies the same old exam papers, and nobody can explain the answers.', fit: { solange: 1, talla: 0, junior: 2 } },
  pay: { no: 1, name: 'Daily pay tracker for site workers', short: 'a daily pay list for your site', buyers: 'Site bosses', build: 1, sell: 3, pays: 10000, growth: .9, unlock: ['site'], how: 'Work a day at the chantier.', problem: 'On pay day everyone shouts, because no one agrees on who worked which day.', fit: { solange: 0, talla: 2, junior: 0 } },
  invoice: { no: 11, name: 'Invoices and payment reminders', short: 'invoices that remind people to pay', buyers: 'Freelancers', build: 1, sell: 2, pays: 5000, growth: 1, unlock: ['freelance'], how: 'Freelance at your desk.', problem: 'Your client says "tomorrow" every day. You are not the only one waiting to be paid.', fit: { solange: 1, talla: 1, junior: 2 } },
  shop: { no: 18, name: 'Stock and debt book for shops', short: 'a phone book for your stock and debts', buyers: 'Shopkeepers', build: 1, sell: 3, pays: 8000, growth: .9, unlock: ['lunch', 'latte', 'gear'], how: 'Eat at the café or look around the gear shop.', problem: 'The owner writes who owes what in an old notebook. Half the pages are gone.', fit: { solange: 2, talla: 1, junior: 0 } },
  savings: { no: 24, name: 'Savings group manager', short: 'a clear record for your savings group', buyers: 'Savings groups', build: 2, sell: 3, pays: 8000, growth: 1.1, unlock: ['home'], how: 'Call home.', problem: 'Mum says her savings group quarrelled again about who has paid.', fit: { solange: 2, talla: 1, junior: 1 } },
};

// How the person feels today. cue is what you see. Each number makes that way of talking work better or worse.
export const MOODS = {
  rush: { listen: -12, proof: 6, price: 4, joke: -12, push: 4 },
  easy: { listen: 6, proof: 0, price: -2, joke: 8, push: -6 },
  broke: { listen: 4, proof: 2, price: 10, joke: -10, push: -10 },
};
// The people you can sell to. npc = which passer-by they are in town.js. taste = which way of talking they like.
export const CUSTOMERS = {
  solange: {
    npc: 'npc0', name: 'Ma Solange', job: 'Shopkeeper', about: 'Careful with money. Respect first, business after.',
    taste: { listen: 14, proof: 4, price: 12, joke: 4, push: -18 },
    cue: { rush: 'She is carrying two bags and looking down the road for a taxi.', easy: 'She has put her bag down. She smiles and has time for you.', broke: 'She is counting coins, and counting them again.' },
    hello: 'Good day, my child. What is it?',
    doubt: ['And what will I do with that? It is not for me.', 'Maybe it can help. But I have lived without it.', 'My notebook works fine. Why should I change?'],
    good: ['Ah. You, you were well brought up.', 'Hmm! Now you are talking.'], ok: ['Hmm. Go on.', 'I am listening.'], bad: ['Eh! Is that how you talk to people?', 'My child, you are tiring me.'],
    yes: 'All right. Put it on my phone. If it spoils, I know where you live.', no: 'Not today. Greet your mother for me.',
  },
  talla: {
    npc: 'npc1', name: 'Chef Talla', job: 'Site boss', about: 'Runs the chantier. Hates wasted time. Trusts what he can see.',
    taste: { listen: -2, proof: 16, price: 4, joke: -10, push: 2 },
    cue: { rush: 'He checks his watch before you even open your mouth.', easy: 'He is leaning on a wall, watching the road. No hurry.', broke: 'He is frowning at a cement bill.' },
    hello: 'Yes? Be quick.',
    doubt: ['What has that got to do with a building?', 'It could be useful. Could be.', 'I pay my boys from my head. I have never made a mistake. Almost never.'],
    good: ['Now that is clear.', 'Good. I can see it.'], ok: ['And so?', 'Continue.'], bad: ['Do I look like I have time for this?', 'Talk, talk, talk.'],
    yes: 'Fine. We try it on one site. One.', no: 'Come back when it is serious.',
  },
  junior: {
    npc: 'npc2', name: 'Junior', job: 'Student', about: 'Always joking, never has money. Knows everybody on campus.',
    taste: { listen: 4, proof: 2, price: 14, joke: 14, push: -6 },
    cue: { rush: 'He is walking fast with a book half open. A test, surely.', easy: 'He is laughing at something on his phone.', broke: 'He turns out his pockets to show you. Empty.' },
    hello: 'Big boss! What are you selling today?',
    doubt: ['Bro, honestly, who needs this?', 'It is not bad. But I can manage without it.', 'I need this, for real. But you know my pocket.'],
    good: ['Ha! You got me.', 'Okay, okay, I like that.'], ok: ['Mm hm.', 'Okay, and then?'], bad: ['Bro, relax.', 'You sound like an advert.'],
    yes: 'I am in. I will put it in the class group tonight.', no: 'Next time, boss. Next time.',
  },
};
// What you can say, in three steps. {it} is your product, {users} is how many people use it.
export const WORDS = {
  open: {
    listen: ['Good day. How is the work going these days?', 'Good day. You look like you have had a long week. What was the hardest part?'],
    proof: ['I made {it}. Give me one minute and I will show you.', 'Look at my phone for a second. This is {it}.'],
    joke: ['I am selling something, but first tell me I look like a big boss.', 'Good news: I am not here to borrow money.'],
    push: ['You need {it}. Everybody is taking it.', 'Stop everything. I have {it}, and you want it.'],
  },
  doubt: {
    listen: ['I understand. So what gives you the most trouble today?', 'Tell me how you do it now. I want to learn.'],
    proof: ['Let us try it now with one real example of yours.', 'See, here it is working. Touch it yourself.'],
    price: ['It costs less than what you lose in one bad week.', 'You can start with the small price and stop when you like.'],
    joke: ['If it does not help, I will wash your plates for a week.', 'Even my father doubts me, and he still answers when I call.'],
  },
  close: {
    listen: ['Use it this week. I will come back and fix what you do not like.', 'What would it need to do for you to say yes?'],
    proof: ['I set it up here, in front of you, and we test it together.', 'We put in today\'s work now. You will see the result tonight.'],
    price: ['First week free. You pay only if it helps you.', 'Pay half now, and half when you are happy.'],
    push: ['Pay now. Tomorrow the price goes up.', 'Decide now, I have other customers waiting.'],
  },
};
export const STEPS = ['open', 'doubt', 'close'];
