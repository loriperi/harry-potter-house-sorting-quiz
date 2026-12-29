/* Everything the Hat can ask.
   Each answer is [what it says, how the Hat repeats it back, what it shows, a remark].
   In a 'both' question the fourth is how the Hat repeats it back when it was the one turned down.
   What it shows is never a house. It is up to three of eight threads, positive or negative:
     n nerve   p principle   c constancy   f fellowship   q curiosity   d own mind   a ambition   g craft
   of:   want, do or fear, the three readings the Hat keeps apart
   type: pick (one), both (most and least), share (six coins), tug (between two)          open: may come first */
const QUESTIONS = [

  /* ---------------- what you want ---------------- */
  { id: 'bells', of: 'want', open: 1, q: `Four bells hang in an empty tower. Each can be rung once, ever, and you may ring one.`, a: [
    [`The bell heard only by whoever needs me most`, `you'd ring the bell that only the person who needs you can hear`, { f: 2, c: 2 }],
    [`The bell heard by everyone who ever doubted me`, `you'd ring the bell for everyone who ever doubted you`, { a: 3, n: 1 }, `You had the list ready, I noticed.`],
    [`The bell that is always answered, though nobody can say by what`, `you'd ring the bell that something always answers`, { q: 2, d: 1, n: 1 }, `You might have asked what became of the last person.`],
    [`The bell that ends a war and leaves me deaf`, `you'd ring the bell that ends a war, and go deaf for it`, { n: 2, p: 2 }]] },

  { id: 'year', of: 'want', q: `You're offered one year. Afterwards you go back to your own life, no older, as if you'd never left. Every year on offer has a catch.`, a: [
    [`In a library of every lost book, with nobody to tell`, `you'd spend a year alone with every lost book`, { q: 3, d: 1 }],
    [`In the house I grew up in, everyone still there, and none of them knowing me`, `you'd go back to the house you grew up in, even as a stranger`, { c: 2, f: 2 }],
    [`At the right hand of someone powerful whom I don't admire`, `you'd spend a year beside someone powerful you don't admire`, { a: 2, g: 2 }],
    [`On a lifeboat, in the worst winter it ever has`, `you'd spend a year on a lifeboat in its worst winter`, { n: 2, f: 1, p: 1 }]] },

  { id: 'praise', of: 'want', type: 'both', q: `Five things somebody might say to you.`, most: `Which would you keep for life?`, least: `And which could you do without?`, a: [
    [`“I knew you'd come.”`, `you'd keep “I knew you'd come” for life`, { c: 2, f: 2 }, `you could do without “I knew you'd come”`],
    [`“I'd never have thought of that.”`, `you'd keep “I'd never have thought of that” for life`, { d: 2, q: 2 }, `you could do without “I'd never have thought of that”`],
    [`“Nobody else would have dared.”`, `you'd keep “Nobody else would have dared” for life`, { n: 3, a: 1 }, `you could do without “Nobody else would have dared”`],
    [`“I never even saw you do it.”`, `you'd keep “I never even saw you do it” for life`, { g: 3 }, `you could do without “I never even saw you do it”`],
    [`“You were right, and it cost you.”`, `you'd keep “You were right, and it cost you” for life`, { p: 3, n: 1 }, `you could do without “You were right, and it cost you”`]] },

  { id: 'portrait', of: 'want', open: 1, q: `A portrait at the end of a corridor will answer one question truthfully, and then never speak again. What do you ask it?`, a: [
    [`“What is everyone too polite to tell me?”`, `you'd ask what everyone is too polite to tell you`, { n: 2, q: 2 }],
    [`“Who needs me, and hasn't said so?”`, `you'd ask who needs you and hasn't said so`, { f: 3, c: 1 }],
    [`“What should I have asked?”`, `you'd ask the portrait what you should have asked`, { q: 3, d: 1 }, `They all hate that one.`],
    [`Nothing. While it's still waiting, it's mine.`, `you'd ask nothing, because while the portrait is waiting it's yours`, { g: 2, d: 2 }]] },

  { id: 'legacy', of: 'want', type: 'share', q: `Six coins will buy what you leave behind you. There are four things for sale, so it won't come out even.`, a: [
    [`A house where people were always let in`, `you'd spend coins on a house where people were always let in`, { f: 2, c: 2 }],
    [`An idea that lasts longer than my name`, `you'd spend coins on an idea that lasts longer than your name`, { q: 2, d: 2 }],
    [`A name that lasts longer than I do`, `you'd spend coins on a name that lasts longer than you do`, { a: 3 }],
    [`One wrong thing, stopped for good`, `you'd spend coins on one wrong thing, stopped for good`, { p: 2, n: 2 }]] },

  { id: 'silence', of: 'want', open: 1, q: `There's more than one kind of silence. Which do you like best?`, a: [
    [`The one just after I've said what nobody else would`, `you like the silence after you've said what nobody else would`, { n: 2, p: 2 }],
    [`The one in a kitchen when everybody's been fed`, `you like the silence in a kitchen when everybody's been fed`, { f: 2, c: 2 }],
    [`The one at the bottom of a hard problem`, `you like the silence at the bottom of a hard problem`, { q: 2, d: 2 }],
    [`The one when I walk in and they stop talking`, `you like the silence when you walk in and they stop talking`, { a: 2, g: 2 }, `Most people tell me that one frightens them.`]] },

  { id: 'door', of: 'want', open: 1, q: `You may have one extra door put into your house. Where does it open?`, a: [
    [`At the back of any room I've just left`, `you'd have a door that opens at the back of any room you've just left`, { g: 3, q: 1 }, `They do say interesting things, don't they.`],
    [`At the bedside of anyone I love who can't sleep`, `you'd have a door to the bedside of anyone you love who can't sleep`, { f: 2, c: 2 }],
    [`Wherever the trouble is`, `you'd have a door that opens wherever the trouble is`, { n: 3, p: 1 }],
    [`Somewhere different every time`, `you'd have a door that opens somewhere different every time`, { q: 2, d: 1, n: 1 }]] },

  { id: 'gifts', of: 'want', q: `An old witch has four gifts left on her stall. Each of them takes something from you, and she's honest about what.`, a: [
    [`You'll never be lied to. You'll have fewer friends.`, `you'd give up friends so as never to be lied to`, { q: 2, d: 1, p: 1 }],
    [`You'll always know what people want. You'll never be surprised.`, `you'd give up surprises to know what people want`, { g: 3, a: 1 }],
    [`You'll never be too frightened to move. You'll collect scars.`, `you'd take the scars so as never to be too frightened to move`, { n: 3, a: 1 }],
    [`Whoever eats at your table leaves it better. You'll always be tired.`, `you'd be tired for life if it left people better`, { f: 2, c: 2 }, `You're tired now. I can tell from in here.`]] },

  { id: 'dinner', of: 'want', type: 'both', q: `A long dinner, and five strangers.`, most: `Whom do you want to sit beside?`, least: `And whom would you pay to be moved away from?`, a: [
    [`Someone who walked out of a whole life and never explained`, `you'd sit beside the one who walked out of a whole life and never explained`, { d: 3, q: 1 }, `you'd pay not to sit by the one who walked out of a whole life`],
    [`Someone who's been ruined twice and is rich again`, `you'd sit beside the one who's been ruined twice and is rich again`, { a: 2, g: 2 }, `you'd pay not to sit by the one who's been ruined twice and is rich again`],
    [`Someone who's looked after the same stretch of river for forty years`, `you'd sit beside the one who's looked after a river for forty years`, { c: 3, f: 1 }, `you'd pay not to sit by the one who's looked after a river for forty years`],
    [`Someone who went to prison for a thing they'd do again`, `you'd sit beside the one who went to prison and would do it again`, { n: 2, p: 2 }, `you'd pay not to sit by the one who went to prison and would do it again`],
    [`Someone who can't stop asking questions`, `you'd sit beside the one who can't stop asking questions`, { q: 2, f: 1 }, `you'd pay not to sit by the one who can't stop asking questions`]] },

  { id: 'shop', of: 'want', q: `In a back street there's a shop that sells only things people have lost. One shelf is yours. What do you hope is on it?`, a: [
    [`How certain I was at nineteen`, `you'd like back how certain you were at nineteen`, { n: 2, p: 2 }],
    [`A friend's handwriting`, `you'd like back a friend's handwriting`, { c: 2, f: 2 }],
    [`The end of a thought I was interrupted in`, `you'd like back the end of a thought you were interrupted in`, { q: 2, d: 2 }, `So would I. I had a verse going once.`],
    [`The chance I let someone else take`, `you'd like back the chance you let someone else take`, { a: 3 }]] },

  { id: 'school', of: 'want', q: `You're founding a school. You get one rule that can never be changed.`, a: [
    [`Nobody eats alone.`, `your one rule for a school is that nobody eats alone`, { f: 3, c: 1 }],
    [`Anyone may ask why, even about this rule.`, `your one rule for a school is that anyone may ask why`, { q: 3, d: 1 }],
    [`Whatever you can get away with, you've learned.`, `your one rule for a school is that whatever you get away with, you've learned`, { g: 3, a: 1, p: -1 }],
    [`Nobody stands by and watches.`, `your one rule for a school is that nobody stands by and watches`, { n: 2, p: 2 }]] },

  { id: 'idle', of: 'want', type: 'share', q: `When nobody's asking anything of it, where does your mind go? You have six coins to spend on the answer.`, a: [
    [`How other people are`, `left alone, your mind goes to how other people are`, { f: 3, c: 1 }],
    [`How things work`, `left alone, your mind goes to how things work`, { q: 3, d: 1 }],
    [`What isn't right`, `left alone, your mind goes to what isn't right`, { p: 3, n: 1 }],
    [`What's next for me`, `left alone, your mind goes to what's next for you`, { a: 3, g: 1 }]] },

  { id: 'word', of: 'want', q: `There's a clearing in the forest where you can say one word and have it heard by one person, anywhere, living or dead. What do you say?`, a: [
    [`“Sorry.”`, `your one word would be “Sorry”`, { p: 2, f: 1, c: 1 }],
    [`“Why?”`, `your one word would be “Why?”`, { q: 3, d: 1 }],
    [`“Watch.”`, `your one word would be “Watch”`, { a: 3, n: 1 }],
    [`“Enough.”`, `your one word would be “Enough”`, { n: 2, p: 2 }],
    [`“Stay.”`, `your one word would be “Stay”`, { f: 3, c: 1 }]] },

  { id: 'taught', of: 'want', q: `You're very old. Somebody tells you that you once taught them a thing, and they've lived by it ever since. What do you hope it was?`, a: [
    [`To ask for more`, `you'd like to have taught someone to ask for more`, { a: 3, n: 1 }],
    [`To make room`, `you'd like to have taught someone to make room`, { f: 3, p: 1 }],
    [`To look again`, `you'd like to have taught someone to look again`, { q: 3, d: 1 }],
    [`To speak up`, `you'd like to have taught someone to speak up`, { n: 2, p: 2 }]] },

  { id: 'dull', of: 'want', type: 'tug', q: `Two people speak at your funeral. One says you were never dull. The other says you were never unkind. Only one of them is right. Which do you hope?`, a: [
    [`Never dull`, `you'd rather have been never dull than never unkind`, { d: 2, q: 1, a: 1 }],
    [`Never unkind`, `you'd rather have been never unkind than never dull`, { f: 3, c: 1 }]] },

  { id: 'enemy', of: 'want', type: 'tug', q: `Somebody has worked against you for years. You may have one of two things.`, a: [
    [`To beat them`, `you'd rather beat an enemy than understand one`, { n: 2, a: 2 }],
    [`To understand them`, `you'd rather understand an enemy than beat one`, { q: 2, d: 1, f: 1 }]] },

  { id: 'trust', of: 'want', type: 'tug', q: `Something you love is hanging by a single thread. Which would you rather it was?`, a: [
    [`A good plan`, `you'd hang what you love on a good plan before a good promise`, { g: 2, q: 2 }],
    [`A good promise`, `you'd hang what you love on a good promise before a good plan`, { c: 2, p: 2 }]] },


  /* ---------------- what you do ---------------- */
  { id: 'wedding', of: 'do', q: `Your oldest friend is marrying someone who'll make them unhappy. You're fairly sure of it. The wedding is in nine days, and nobody has asked what you think.`, a: [
    [`Tell them, once, plainly. Then dance at the wedding.`, `you'd tell a friend the truth nine days before the wedding, then dance at it`, { n: 2, p: 2 }],
    [`Say nothing, and be the one they can ring when it goes wrong.`, `you'd say nothing, and be the one they could ring afterwards`, { c: 2, f: 2 }],
    [`Ask careful questions until they hear their own answers.`, `you'd ask careful questions until they heard their own answers`, { g: 2, q: 2 }],
    [`Wonder what they can see that I can't.`, `you'd wonder what your friend could see that you couldn't`, { q: 2, d: 2 }]] },

  { id: 'rival', of: 'do', q: `There are two of you up for a post you badly want. The other one is good. By accident, you find the mistake that would sink them.`, a: [
    [`Leave it where I found it. I'll win without it, or I won't.`, `you'd leave a rival's mistake where you found it`, { p: 3, n: 1 }],
    [`Show them, so that they can put it right first.`, `you'd warn a rival so that they could put their mistake right`, { f: 2, p: 2 }],
    [`Say nothing to anyone yet. It's as well to know what I'm holding.`, `you'd find a rival's mistake and hold on to it`, { g: 3, a: 1 }],
    [`Give it to the panel. They should choose with the facts in front of them.`, `you'd give the panel the facts, whoever they hurt`, { d: 2, a: 1, p: 1 }]] },

  { id: 'love', of: 'do', q: `Someone you love has done something wrong, and not a small thing. You're asked about it, directly, by a person with a right to know.`, a: [
    [`Tell the truth, and sit beside them while it lands.`, `you'd tell the truth about someone you love and sit beside them while it landed`, { p: 2, c: 1, n: 1 }],
    [`Lie. Once, and well.`, `you'd lie for someone you love, once, and well`, { g: 2, c: 2, p: -1 }],
    [`Say that I won't answer, and let them make of that what they like.`, `you'd refuse to answer, and let them make of it what they liked`, { d: 2, n: 2 }],
    [`Ask for a day, so that the one who did it can own up.`, `you'd ask for a day so that they could own up themselves`, { f: 2, c: 1, g: 1 }]] },

  { id: 'meeting', of: 'do', q: `It's late, everyone's tired, and the meeting is about to agree to something foolish. If you all say yes, you can go home.`, a: [
    [`Say no. I can be unpopular until Thursday.`, `you'd say no, and be unpopular until Thursday`, { n: 2, p: 2 }],
    [`Say yes, and quietly undo it over the week.`, `you'd say yes in the meeting and quietly undo it over the week`, { g: 3, a: 1 }, `I've sat in on a few of those meetings, on one head or another.`],
    [`Ask the one question that makes it impossible to decide tonight.`, `you'd ask the one question that stopped them deciding`, { q: 2, g: 2 }],
    [`Notice who hasn't said anything, and ask them.`, `you'd notice who hadn't spoken, and ask them`, { f: 3, c: 1 }]] },

  { id: 'diary', of: 'do', q: `In the attic you find your grandmother's diary, locked. On the cover, in her writing: “Please burn this.” She's been dead for twenty years.`, a: [
    [`Burn it. She asked.`, `you'd burn the diary unread, because she asked`, { c: 2, p: 2 }],
    [`Read it. Then burn it.`, `you'd read the diary, and then burn it`, { q: 3, g: 1 }],
    [`Keep it, locked. You can't un-burn a thing.`, `you'd keep the diary locked, because you can't un-burn a thing`, { d: 2, g: 1, c: 1 }],
    [`Ring the family. It isn't mine to decide alone.`, `you'd ring the family, because it wasn't yours to decide alone`, { f: 3, c: 1 }]] },

  { id: 'seventh', of: 'do', q: `You're leading seven people on a hard job. Six are quick. The seventh is slow, kind, and holding up the rest.`, a: [
    [`Go at the seventh's pace.`, `you'd lead seven people at the pace of the slowest`, { f: 2, c: 2 }],
    [`Find what the seventh does better than the other six.`, `you'd find what the slowest one did better than anybody`, { q: 2, f: 1, g: 1 }],
    [`Tell the seventh the truth, and let them decide.`, `you'd tell the slowest one the truth and let them decide`, { p: 2, n: 2 }],
    [`Finish with six. Make it up to the seventh afterwards.`, `you'd finish the job with six and make it up to the seventh afterwards`, { a: 3, g: 1 }]] },

  { id: 'wrong', of: 'do', q: `You've been wrong, loudly, in front of everybody whose opinion you care about. It's just come out.`, a: [
    [`Say so, just as loudly, to the same people.`, `you'd own up as loudly as you'd been wrong`, { n: 3, p: 1 }],
    [`Find the one I was hardest on, and start there.`, `you'd go first to the one you'd been hardest on`, { f: 2, c: 1, p: 1 }],
    [`Want to know exactly where my reasoning went off.`, `you'd want to know exactly where your reasoning went off`, { q: 3, d: 1 }],
    [`Make the joke before anybody else can.`, `you'd make the joke before anybody else could`, { g: 2, n: 1, a: 1 }]] },

  { id: 'train', of: 'do', q: `On the last train, somebody across the aisle is crying. Nobody else in the carriage will look.`, a: [
    [`Cross over and ask.`, `you'd cross the aisle and ask a stranger why they were crying`, { n: 2, f: 2 }],
    [`Stay on past my stop until they get off. They needn't know.`, `you'd stay on past your stop for a stranger, and never say so`, { c: 3, f: 1 }],
    [`Work out what's happened. It's usually in their hands.`, `you'd work out why a stranger was crying from what was in their hands`, { q: 2, g: 2 }],
    [`Leave them be. I'd hate to be watched.`, `you'd leave a stranger to cry in peace, because you'd hate to be watched`, { d: 3, f: -1 }]] },

  { id: 'potion', of: 'do', q: `Somebody has put truth potion in the jug at a family dinner. Only you have noticed, and nobody has drunk any yet.`, a: [
    [`Knock the jug over.`, `you'd knock over the jug of truth potion`, { f: 2, c: 1, n: 1 }],
    [`Pass the jug on, and drink water.`, `you'd pass the truth potion on and drink water`, { g: 3, a: 1, f: -1 }, `I'd have wanted to see their faces too.`],
    [`Tell them what's in it, and see who still drinks.`, `you'd tell them there was truth potion in the jug, and see who still drank`, { q: 2, p: 1, d: 1 }],
    [`Drink it. There's something I've been trying to say for years.`, `you'd drink truth potion to say what you've been trying to say for years`, { n: 3, p: 1 }]] },

  { id: 'rule', of: 'do', q: `The rule is stupid. It's still the rule, and if it's broken somebody junior will get the blame.`, a: [
    [`Break it, and sign my name to it.`, `you'd break the rule and sign your name to it`, { n: 3, p: 1 }],
    [`Keep it, and start the long, dull work of getting it changed.`, `you'd do the long, dull work of getting a rule changed`, { c: 3, p: 1 }],
    [`Read it closely. There's usually a way through that keeps to every word.`, `you'd find the way through that kept to every word of the rule`, { g: 3, q: 1 }],
    [`Find out who wrote it, and why, before I call it stupid.`, `you'd find out why a rule was written before you called it stupid`, { q: 3, d: 1 }]] },

  { id: 'wand', of: 'do', q: `You pick up somebody else's wand by mistake, and it works better for you than your own ever has. They haven't missed it yet.`, a: [
    [`Hand it back tonight, and tell them what happened.`, `you'd hand the better wand back the same night`, { p: 2, f: 1, n: 1 }],
    [`Hand it back, and start saving for one like it.`, `you'd hand the wand back and start saving for one like it`, { a: 2, c: 2 }],
    [`Keep it one more day. I have to know why.`, `you'd keep somebody's wand one more day, to know why it liked you`, { q: 3, d: 1 }],
    [`Find out what they'd swap it for.`, `you'd find out what they'd swap the wand for`, { g: 3, a: 1 }]] },

  { id: 'news', of: 'do', type: 'tug', q: `You have bad news for somebody. How do they hear it?`, a: [
    [`In my first sentence. Anything else is for my own comfort.`, `you'd give bad news in your first sentence`, { n: 2, p: 2 }],
    [`Once I've found out how much they can bear.`, `you'd find out how much somebody could bear before you told them`, { f: 2, g: 1, c: 1 }]] },

  { id: 'broken', of: 'do', type: 'tug', q: `You've broken something you were lent. Nobody saw.`, a: [
    [`I own up before I've picked up the pieces.`, `you'd own up to a breakage before you'd picked up the pieces`, { p: 2, n: 1, f: 1 }],
    [`I mend it. Then I see whether there's anything to say.`, `you'd mend what you broke, and then see whether there was anything to say`, { g: 2, q: 1, d: 1 }]] },

  { id: 'night', of: 'do', type: 'share', coin: `hour`, q: `There are six hours until morning, and four things that want them.`, a: [
    [`The friend who says nothing's the matter`, `you'd lose sleep over the friend who says nothing's the matter`, { f: 2, c: 2 }],
    [`The work that will have my name on it`, `you'd lose sleep over the work with your name on it`, { a: 3, c: 1 }],
    [`The thing I nearly understand`, `you'd lose sleep over the thing you nearly understand`, { q: 3, d: 1 }],
    [`The quarrel I ought to go and finish`, `you'd lose sleep to finish a quarrel`, { n: 2, p: 2 }]] },

  { id: 'crisis', of: 'do', type: 'both', q: `Something has gone badly wrong, and it's happening now.`, most: `Which is most like you?`, least: `And which is least?`, a: [
    [`I'm moving before I've decided to.`, `in a crisis you're moving before you've decided to`, { n: 3 }, `in a crisis the last thing you do is move before you've decided to`],
    [`I go quiet and count the doors.`, `in a crisis you go quiet and count the doors`, { g: 3, d: 1 }, `in a crisis the last thing you do is go quiet and count the doors`],
    [`I look for whoever's been forgotten.`, `in a crisis you look for whoever's been forgotten`, { f: 3, c: 1 }, `in a crisis the last thing you do is look for whoever's been forgotten`],
    [`I'm strangely calm, as if I were reading about it.`, `in a crisis you're as calm as if you were reading about it`, { d: 3, q: 1 }, `in a crisis the last thing you are is calm`]] },

  { id: 'credit', of: 'do', q: `You did most of the work. Somebody else is being thanked for it, warmly and in public, and isn't correcting anyone.`, a: [
    [`Correct it. Lightly, but there and then.`, `you'd say whose work it was, lightly, but there and then`, { n: 2, a: 1, p: 1 }],
    [`Clap. I know, and so do they.`, `you'd clap for the person who took your credit, and leave it there`, { c: 2, f: 2 }],
    [`Clap. And remember.`, `you'd clap for the person who took your credit, and remember`, { g: 2, a: 2 }, `So shall I.`],
    [`Watch their face. I'd like to see how they get out of it.`, `you'd watch whoever took your credit, to see how they got out of it`, { q: 2, d: 2 }]] },

  { id: 'winner', of: 'do', q: `It was a long, bitter fight, and you've won. The person you beat is still in the room.`, a: [
    [`Leave them a way out. People without one are dangerous.`, `you'd leave a beaten enemy a way out, because people without one are dangerous`, { g: 3, q: 1 }],
    [`I want to hear them say it was fair.`, `you'd want to hear the loser say it was fair`, { p: 3, n: 1 }],
    [`Go and see if they're all right. I'm less pleased than I expected.`, `you'd win, and go and see if the loser was all right`, { f: 3, c: 1 }],
    [`I'm already going back over how close it was.`, `you'd win, and start going back over how close it was`, { q: 2, a: 1, d: 1 }]] },

  { id: 'finding', of: 'do', q: `You've worked out something nobody else has. It isn't dangerous, but it's worth a great deal, and nobody knows that you know.`, a: [
    [`Tell everyone. It was never really mine.`, `you'd give a discovery away because it was never really yours`, { f: 2, p: 2 }],
    [`Tell the two people who'd understand it.`, `you'd tell a discovery only to the two people who'd understand it`, { q: 2, d: 2 }],
    [`Work out what it's worth, and to whom.`, `you'd work out what a discovery was worth, and to whom`, { g: 2, a: 2 }],
    [`Use it tonight, before anyone can tell me not to.`, `you'd use a discovery the same night, before anyone could tell you not to`, { n: 3, a: 1 }]] },

  { id: 'party', of: 'do', open: 1, q: `It's the end of a long party. Where would I find you?`, a: [
    [`In the kitchen, with my sleeves rolled up`, `at the end of a party you're in the kitchen with your sleeves rolled up`, { c: 2, f: 2 }],
    [`On the stairs with one other person, an hour into it`, `at the end of a party you're on the stairs with one other person, an hour into it`, { q: 2, d: 1, f: 1 }],
    [`Making everybody sing it one more time`, `at the end of a party you're making everybody sing it one more time`, { n: 2, f: 2 }, `I do like a singer.`],
    [`At home. I left while it was still good, and nobody noticed.`, `you leave a party while it's still good, and nobody notices`, { g: 2, d: 2 }]] },

  { id: 'floor', of: 'do', q: `Someone you admire is speaking to four hundred people. Halfway through, they say something you're certain is wrong. Then they ask for questions.`, a: [
    [`Hand up.`, `you'd put your hand up in front of four hundred people`, { n: 3, p: 1 }],
    [`Write to them afterwards. Three pages, with sources.`, `you'd write to the speaker afterwards, three pages, with sources`, { q: 2, c: 1, d: 1 }],
    [`Let somebody else ask it, and watch how they take it.`, `you'd let somebody else tell the speaker they were wrong, and watch how it was taken`, { g: 3, q: 1 }],
    [`Catch them on the way out. No need to do it in front of people.`, `you'd catch the speaker on the way out, not in front of people`, { f: 2, g: 1, c: 1 }]] },

  { id: 'loan', of: 'do', q: `An old friend asks to borrow more than they can ever pay back. You both know it.`, a: [
    [`Call it a gift, and never mention it again.`, `you'd call the loan a gift and never mention it again`, { f: 3, c: 1 }],
    [`Lend it. It does no harm to be owed.`, `you'd lend an old friend the money, since it does no harm to be owed`, { g: 3, a: 1 }, `An honest answer. Those are the expensive ones.`],
    [`Say no, and say why.`, `you'd say no to an old friend, and say why`, { p: 2, n: 1, d: 1 }],
    [`Ask what it's for. There may be a better way to mend that.`, `you'd ask what the money was for, in case there was a better way`, { q: 2, f: 1, g: 1 }]] },

  { id: 'light', of: 'do', open: 1, q: `You have to cross the castle grounds on a night with no moon. You may take one light.`, a: [
    [`A torch that can be seen from every window`, `you'd cross the grounds with a torch that everyone could see`, { n: 3, p: 1 }],
    [`A lantern that only I can see by`, `you'd carry a lantern that only you could see by`, { g: 3, d: 1 }],
    [`A candle, if somebody will walk with me`, `you'd take a candle and somebody to walk with`, { f: 3, c: 1 }],
    [`None. My eyes will get used to it, and there'll be stars.`, `you'd take no light, and wait for your eyes to get used to the dark`, { d: 2, q: 1, n: 1 }]] },

  { id: 'letter', of: 'do', q: `An owl brings a letter to the wrong window: yours. It's come open. You can see one line of it, and it's about you.`, a: [
    [`Read all of it. I'd rather know.`, `you'd read a letter that wasn't yours, because you'd rather know`, { q: 3, a: 1 }],
    [`Take it round myself, and look them in the eye.`, `you'd deliver the letter yourself and look them in the eye`, { n: 2, p: 2 }],
    [`Seal it, send it on, and see who behaves oddly.`, `you'd send the letter on and see who behaved oddly`, { g: 3, q: 1 }],
    [`Send it on, and do my best to forget the line.`, `you'd send the letter on and do your best to forget it`, { c: 2, f: 1, p: 1 }, `You won't forget it. But you'd try, and I've noted that.`]] },

  { id: 'row', of: 'do', type: 'both', q: `You're in the middle of an argument.`, most: `Which is most like you?`, least: `And which is least?`, a: [
    [`I'm louder than I meant to be.`, `in an argument you're louder than you meant to be`, { n: 3, g: -1 }, `it isn't like you to be louder than you meant to be`],
    [`I start to see their side, and lose my place.`, `in an argument you start to see the other side, and lose your place`, { f: 2, q: 2 }, `it isn't like you to see the other side and lose your place`],
    [`I let them talk. They'll hand me what I need.`, `in an argument you let them talk until they hand you what you need`, { g: 3, a: 1 }, `it isn't like you to let somebody talk until they hand you what you need`],
    [`I come back two days later with notes.`, `you come back to an argument two days later with notes`, { q: 2, c: 1, d: 1 }, `it isn't like you to come back to an argument two days later with notes`]] },

  { id: 'stairs', of: 'do', open: 1, q: `A staircase swings round with you on it, and leaves you at a door nobody has ever mentioned. It's open an inch. Downstairs, people are waiting for you.`, a: [
    [`In. I'll apologise afterwards.`, `you'd go through the door and apologise afterwards`, { n: 2, q: 2 }],
    [`Down. They're waiting, and the door will keep.`, `you'd leave the door, because people were waiting`, { c: 2, f: 2 }],
    [`Close it, remember exactly where it is, and tell nobody.`, `you'd close the door, remember where it was, and tell nobody`, { g: 3, a: 1 }],
    [`Stand there working out why it's open, and be late anyway.`, `you'd stand working out why the door was open, and be late`, { q: 2, d: 2 }]] },


  /* ---------------- what you fear, or would rather hide ---------------- */
  { id: 'obituary', of: 'fear', q: `Your obituary gets one thing wrong. Which line would you climb out of the coffin to correct?`, a: [
    [`“Never one to take sides.”`, `you couldn't bear to be remembered as someone who never took sides`, { n: 2, p: 2 }],
    [`“Kept themselves to themselves.”`, `you couldn't bear to be remembered as someone who kept apart`, { f: 3, c: 1 }],
    [`“A person of settled opinions.”`, `you couldn't bear to be remembered as a person of settled opinions`, { q: 2, d: 2 }],
    [`“Never wanted very much.”`, `you couldn't bear to be remembered as someone who never wanted much`, { a: 3, n: 1 }]] },

  { id: 'hour', of: 'fear', q: `One hour of your life can be lived again, differently. Nobody else will remember the first version.`, a: [
    [`The hour I walked away from a row I ought to have had`, `you'd go back to the row you walked away from`, { n: 2, p: 2 }],
    [`The last ordinary hour with someone who's gone. I'd change nothing.`, `you'd go back to an ordinary hour with someone who's gone, and change nothing`, { c: 2, f: 2 }],
    [`An hour I still don't understand. I'd only watch.`, `you'd go back to an hour you still don't understand, only to watch`, { q: 3, d: 1 }],
    [`The hour I was made to feel small. This time I'd be ready.`, `you'd go back to the hour you were made to feel small, and be ready`, { a: 2, g: 1, n: 1 }]] },

  { id: 'four', of: 'fear', q: `It's four in the morning and you're awake. You know the hour I mean. What has come to sit on the end of the bed?`, a: [
    [`Someone I let down, who has never mentioned it`, `what wakes you is someone you let down, who has never mentioned it`, { c: 2, f: 2 }],
    [`Something I ought to have stopped`, `what wakes you is something you ought to have stopped`, { n: 2, p: 2 }],
    [`How little of it I've done yet`, `what wakes you is how little you've done yet`, { a: 3, d: 1 }],
    [`Something I said that was wrong. Not unkind. Wrong.`, `what wakes you is something you said that was wrong`, { q: 2, p: 1, d: 1 }]] },

  { id: 'mistake', of: 'fear', open: 1, q: `People who don't know you well all make the same mistake about you. What is it?`, a: [
    [`They think I'm not afraid.`, `people think you're not afraid, and they're mistaken`, { n: 3 }],
    [`They think I don't mind.`, `people think you don't mind, and you do`, { c: 2, f: 2 }],
    [`They think I'm cold.`, `people think you're cold, and you aren't`, { d: 2, q: 1, f: 1 }],
    [`They think I haven't noticed.`, `people think you haven't noticed, and you have`, { g: 3, q: 1 }]] },

  { id: 'forgive', of: 'fear', type: 'both', q: `Five things you may one day have to forgive yourself for.`, most: `Which would be the hardest?`, least: `And which would be the easiest?`, a: [
    [`Staying quiet`, `you'd find it hardest to forgive yourself for staying quiet`, { n: 2, p: 2 }, `you'd find it easiest to forgive yourself for staying quiet`],
    [`Not coming when I was needed`, `you'd find it hardest to forgive yourself for not coming when you were needed`, { c: 2, f: 2 }, `you'd find it easiest to forgive yourself for not coming when you were needed`],
    [`Being taken in`, `you'd find it hardest to forgive yourself for being taken in`, { g: 2, q: 1, a: 1 }, `you'd find it easiest to forgive yourself for being taken in`],
    [`Settling for less`, `you'd find it hardest to forgive yourself for settling for less`, { a: 3, n: 1 }, `you'd find it easiest to forgive yourself for settling for less`],
    [`Not wanting to know`, `you'd find it hardest to forgive yourself for not wanting to know`, { q: 3, p: 1 }, `you'd find it easiest to forgive yourself for not wanting to know`]] },

  { id: 'small', of: 'fear', q: `A Boggart does the grand terrors. This is its little cousin, and it only does the small ones. What does it turn into for you?`, a: [
    [`A room that goes on talking when I walk in`, `your small dread is a room that goes on talking when you walk in`, { a: 3 }],
    [`A simple question I can't answer, asked by a child`, `your small dread is a child's simple question that you can't answer`, { q: 3, d: 1 }],
    [`A birthday I've forgotten`, `your small dread is a birthday you've forgotten`, { c: 2, f: 2 }],
    [`Myself, laughing along at something I should have stopped`, `your small dread is yourself, laughing along at something you should have stopped`, { n: 2, p: 2 }]] },

  { id: 'grudge', of: 'fear', q: `Be honest with me. What do you do with a grudge?`, a: [
    [`Have it out the same day. I can't carry one.`, `you have a grudge out the same day`, { n: 3, p: 1 }],
    [`Keep it warm. It's been good company.`, `you keep a grudge warm, for the company`, { a: 2, g: 1, c: 1 }, `Don't sit too near it.`],
    [`Say it's forgotten. Find out later that it isn't.`, `you say a grudge is forgotten, and find out later that it isn't`, { c: 2, f: 2 }],
    [`Take it apart until it's only interesting.`, `you take a grudge apart until it's only interesting`, { q: 2, d: 2 }]] },

  { id: 'spared', of: 'fear', q: `You can be spared one thing for the rest of your life.`, a: [
    [`Being pitied`, `you'd ask to be spared pity`, { a: 2, d: 1, n: 1 }],
    [`Being bored`, `you'd ask to be spared boredom`, { q: 2, d: 1, n: 1 }],
    [`Being left`, `you'd ask to be spared being left`, { f: 3, c: 1 }],
    [`Having to stand and watch`, `you'd ask to be spared having to stand and watch`, { n: 3, p: 1 }]] },

  { id: 'pity', of: 'fear', type: 'tug', q: `You find out how people have really felt about you. Which would sting more?`, a: [
    [`That they've been sorry for me`, `it would sting you more to be pitied than feared`, { a: 2, n: 1, g: 1 }],
    [`That they've been a little afraid of me`, `it would sting you more to be feared than pitied`, { f: 3, c: 1 }]] },

  { id: 'unheard', of: 'fear', type: 'tug', q: `Near the very end, you learn one of two things. Which is worse?`, a: [
    [`I was wrong about something that mattered, and nobody told me.`, `it would be worse to have been wrong and never told`, { q: 3, p: 1 }],
    [`I was right about something that mattered, and nobody listened.`, `it would be worse to have been right and never heard`, { a: 2, n: 2 }]] },

  { id: 'undone', of: 'fear', type: 'tug', q: `Somebody was hurt, and you had a part in it. Which would be harder to live with?`, a: [
    [`Something I did`, `you'd find it harder to live with something you did than something you didn't`, { f: 2, c: 1, d: 1 }],
    [`Something I didn't do`, `you'd find it harder to live with something you didn't do than something you did`, { n: 3, p: 1 }]] },

  { id: 'secret', of: 'fear', q: `You have a secret you've never told anyone. I'm not asking what it is. I'm asking why you've kept it.`, a: [
    [`It isn't only mine.`, `you've kept a secret because it isn't only yours`, { c: 3, f: 1 }],
    [`It's worth more kept.`, `you've kept a secret because it's worth more kept`, { g: 3, a: 1 }],
    [`Nobody has ever asked the right question.`, `you've kept a secret because nobody ever asked the right question`, { d: 3, f: 1 }],
    [`If I said it, I'd have to do something about it.`, `you've kept a secret because saying it would mean doing something about it`, { n: 2, p: 2 }, `Hm. That one cost you something.`]] },

  { id: 'tempt', of: 'fear', q: `If I were a worse sort of hat, I'd know exactly how to ruin you. What would I offer?`, a: [
    [`To find out how it all really works`, `you could be ruined by an offer to find out how it all really works`, { q: 3, d: 1 }],
    [`Never to have to ask anyone for anything again`, `you could be ruined by never having to ask anyone for anything again`, { a: 2, d: 2 }],
    [`To be the one who saved everybody`, `you could be ruined by the chance to be the one who saved everybody`, { n: 3, a: 1 }],
    [`To keep everyone I love exactly as they are`, `you could be ruined by the chance to keep everyone you love exactly as they are`, { c: 2, f: 2 }]] },

  { id: 'worry', of: 'fear', type: 'share', q: `You've six coins' worth of worrying to do. What do you spend it on?`, a: [
    [`Whether I've hurt somebody`, `you worry about whether you've hurt somebody`, { f: 3, c: 1 }],
    [`Whether I've got it right`, `you worry about whether you've got it right`, { q: 2, p: 1, d: 1 }],
    [`Whether I'm falling behind`, `you worry about whether you're falling behind`, { a: 3, g: 1 }],
    [`Whether I'd be up to it, if it came to it`, `you worry about whether you'd be up to it, if it came to it`, { n: 3, p: 1 }]] },

  { id: 'badday', of: 'fear', type: 'both', q: `This is about you on a bad day.`, most: `Which is most true?`, least: `And which is least?`, a: [
    [`I pick a fight.`, `on a bad day you pick a fight`, { n: 3, g: -1 }, `even on a bad day you don't pick a fight`],
    [`I vanish.`, `on a bad day you vanish`, { d: 3, q: 1 }, `even on a bad day you don't vanish`],
    [`I say I'm fine.`, `on a bad day you say you're fine`, { c: 3, f: 1 }, `even on a bad day you don't say you're fine`],
    [`I keep score.`, `on a bad day you keep score`, { g: 2, a: 2 }, `even on a bad day you don't keep score`]] },

  { id: 'confess', of: 'fear', q: `There's a small door that opens only if you tell it something true that you've never said aloud. Which is nearest to yours?`, a: [
    [`“I knew, and I said nothing.”`, `the truth you'd tell the door is that you knew, and said nothing`, { n: 2, p: 2 }, `The door would have opened.`],
    [`“I wanted them to fail.”`, `the truth you'd tell the door is that you wanted them to fail`, { a: 2, g: 2 }, `The door would have opened.`],
    [`“I was relieved when they left.”`, `the truth you'd tell the door is that you were relieved when they left`, { d: 3 }, `The door would have opened.`],
    [`“I said I didn't mind, and I did.”`, `the truth you'd tell the door is that you minded, and said you didn't`, { c: 2, f: 2 }, `The door would have opened.`]] },

  { id: 'overhear', of: 'fear', q: `You overhear two friends talking about you. They're being fair, which is the trouble. What are they saying?`, a: [
    [`“You can't tell them anything.”`, `your friends would say that nobody can tell you anything`, { n: 2, d: 2 }],
    [`“They'd never say if something was wrong.”`, `your friends would say you never let on when something's wrong`, { c: 2, g: 1, f: 1 }],
    [`“You never quite know what they're after.”`, `your friends would say they never quite know what you're after`, { g: 3, a: 1 }],
    [`“They were somewhere else all evening.”`, `your friends would say you were somewhere else all evening`, { d: 3, q: 1 }]] },
];
