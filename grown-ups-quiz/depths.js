/* What the Hat asks once it has taken you down the stairs: why you'd do it, whether that's true, and what's underneath.

   A reason is never a house. There are six, and each one is shared by exactly two houses, so nobody can be sorted by
   what they do or by why they do it. It takes both.
     right  to be able to live with yourself     Gryffindor, Hufflepuff
     mark   to count for something               Gryffindor, Slytherin
     free   to belong to nobody but yourself     Gryffindor, Ravenclaw
     kin    to have people, and to keep them     Hufflepuff, Slytherin
     well   to do a thing properly               Hufflepuff, Ravenclaw
     sure   never to be caught out               Ravenclaw, Slytherin */

/* ---------------- why: by thread, when there's plenty of it (0) or it's missing (1) ----------------
   does: what the Hat has noticed.   ask: what it wants to know about it.   Then one answer for each of the six reasons */
const WHY = {
  n: [
    { does: `you go first`, ask: `You go first. What happens to you if you don't?`,
      right: `I have to go on knowing that I didn't.`, mark: `Somebody else gets to have been the one.`, free: `I end up waiting to be told, and I can't bear that.`,
      kin: `Somebody I'm fond of goes instead.`, well: `It's done badly, or it isn't done.`, sure: `I'd have time to be frightened, and somebody might see.` },
    { does: `you hang back`, ask: `You hang back. What are you waiting for?`,
      right: `To be sure I won't make it worse. I have before.`, mark: `To be certain I'd be good at it. I don't like to be seen trying.`, free: `To choose for myself. It's generally somebody else's fight.`,
      kin: `To see who it would cost me.`, well: `To do it once, and properly.`, sure: `To see what happens to the first one through the door.` }],
  p: [
    { does: `you won't win it the wrong way`, ask: `You'd rather lose than win it the wrong way. Who would you be letting down?`,
      right: `Me. I'm the one I have to live with.`, mark: `Everybody who thinks well of me.`, free: `Nobody. But somebody would have something to hold over me.`,
      kin: `The people who brought me up. They'd know, somehow.`, well: `The thing itself. If you cheat, you never find out whether you were any good.`, sure: `It's simpler than that. People who cut corners get caught.` },
    { does: `you don't much mind how it's done`, ask: `You don't much mind how it's done, as long as it's done. What do you say to the ones who do mind?`,
      right: `That I've watched people keep their own hands clean while somebody else got hurt.`, mark: `That nobody remembers who came second, nicely.`, free: `That it was somebody else's rule, and I wasn't asked.`,
      kin: `That they've never had to do it for somebody they love.`, well: `That it works. They can come and look at it.`, sure: `That the other side had already thought of it.` }],
  c: [
    { does: `you stay`, ask: `You stay. What would it say about you if you left?`,
      right: `That my word was worth nothing.`, mark: `That I couldn't manage it.`, free: `Nothing. Nobody's keeping me here. That's why it counts.`,
      kin: `That I'd do to somebody what was once done to me.`, well: `That I'd never know how good it could have been.`, sure: `I'd rather not find out. At least here I know where I am.` },
    { does: `you know how to leave`, ask: `You know how to leave. What can't you do, if you stay?`,
      right: `Mean it. It's no kindness to stay once you've stopped meaning it.`, mark: `Get on. There's only so much time.`, free: `Breathe, sometimes. I like to know the door isn't locked.`,
      kin: `Be sure of them. I'd sooner go than be left.`, well: `Learn anything. When it's finished, it's finished.`, sure: `Go on pretending I can't see what's coming.` }],
  f: [
    { does: `you put people first`, ask: `You put people first. What do you get out of it? There's always something, and I shan't tell.`,
      right: `It's the one thing I've never had to wonder about. It's right.`, mark: `I like to be the one they come to.`, free: `Nobody told me to. That's what I like about it.`,
      kin: `I know what it's like when nobody does.`, well: `I'm good at it, and I like doing what I'm good at.`, sure: `While I'm looking after them, nobody's looking at me.` },
    { does: `you keep a little way off`, ask: `You keep a little way off from people. What would they find, if they came closer?`,
      right: `Somebody less nice than they'd been hoping for.`, mark: `Somebody who hasn't done as much as they've let people think.`, free: `Somebody who'd very much like them to go home.`,
      kin: `Somebody who'd mind too much when they left.`, well: `Somebody in the middle of something.`, sure: `Everything. That's why I don't let them.` }],
  q: [
    { does: `you have to know`, ask: `You have to know. What's the worst that could happen if you didn't?`,
      right: `I'd hurt somebody, all because I hadn't bothered to look.`, mark: `Somebody else would find it first.`, free: `I'd have to take somebody's word for it.`,
      kin: `I'd lose somebody, and never see why.`, well: `Nothing whatever. I'd still want to.`, sure: `It would be the one thing I didn't know that got me.` },
    { does: `you leave some things unasked`, ask: `There are things you could find out, and you leave them be. Why?`,
      right: `They aren't mine to know.`, mark: `It wouldn't get me anywhere.`, free: `Once I know a thing, I'm stuck with it.`,
      kin: `I'd rather trust people than check up on them.`, well: `I've enough to be getting on with, and I'd like to do it properly.`, sure: `If I asked, they'd see that I didn't know.` }],
  d: [
    { does: `you make up your mind alone`, ask: `You make up your mind alone, and tell people afterwards. What would go wrong if you asked them first?`,
      right: `Nothing. But I'm the one who has to answer for it.`, mark: `If it came off, it wouldn't have been mine.`, free: `They'd tell me what to think, and then I'd have to think something else.`,
      kin: `They'd worry.`, well: `It would be settled by whoever was loudest, and it'd come out worse.`, sure: `They'd find out that I wasn't certain.` },
    { does: `you'd sooner decide things with somebody`, ask: `You'd sooner decide things with somebody. What happens when you have to do it alone?`,
      right: `I worry about who I've forgotten to ask.`, mark: `If it goes well, there's nobody there to see it.`, free: `I can't tell what I think until I've somebody to disagree with.`,
      kin: `It's lonely. I can do it. I just don't like it.`, well: `It comes out worse. Two people see more than one.`, sure: `If it goes wrong, it was only me.` }],
  a: [
    { does: `you mean to get somewhere`, ask: `You mean to get somewhere. What do you think will be there when you do?`,
      right: `The feeling that I didn't waste what I was given.`, mark: `My name. I'd like it to have mattered that I was here.`, free: `Nobody left who can tell me what to do.`,
      kin: `Enough for everyone who's depending on me.`, well: `I'll have found out how good I could be.`, sure: `A better view. You can't see what's coming from the bottom.` },
    { does: `you let the prize go by`, ask: `You keep letting the prize go by. What would you have to admit, if you reached for it?`,
      right: `That somebody else would have to go without it.`, mark: `That I wanted it. And then everyone would know if I didn't get it.`, free: `That once you have a thing, it has you.`,
      kin: `That what I've got isn't enough. And it is. They're in the next room.`, well: `Nothing. I like the doing. I've never cared who gave out the cups.`, sure: `That I'd be out in front, and it's the ones in front who get hit.` }],
  g: [
    { does: `you see more than you say`, ask: `You see a good deal more than you say. Who are you keeping it from?`,
      right: `Somebody it would hurt. I've said too much before, and they were the one who paid for it.`, mark: `Everybody, until it comes off. I like to see their faces.`, free: `Anyone who'd try to interfere.`,
      kin: `The person I'm doing it for. They'd only tell me I shouldn't have.`, well: `Nobody in particular. It's more satisfying when it all fits at the end.`, sure: `Everybody. I've been surprised before, and I didn't enjoy it.` },
    { does: `you do it all in the open`, ask: `You do it all in the open. What would happen if you kept something back?`,
      right: `I'd know. If I have to hide it, I probably shouldn't be doing it.`, mark: `Nobody would see. I like to be seen. Is that so bad?`, free: `Somebody would find out, and then they'd own a piece of me.`,
      kin: `I'd have told them by supper. I can't keep things from people I'm fond of.`, well: `It'd take twice as long, and I'd drop something.`, sure: `Somebody else would say it first, and they'd say it worse.` }],
};

/* what the Hat mutters after somebody has told it why */
const HEARD = { right: `Hm. That's a heavy thing to carry about. You carry it well.`, mark: `Thank you. People usually dress that one up.`, free: `Yes. I thought I could feel a draught.`,
  kin: `I see. I'll be careful with that.`, well: `I like that. It's the least complicated thing you've said.`, sure: `There it is. I wondered when we'd get to that.` };
const HEARDAGAIN = `That's the same answer as before, underneath. I'm only pointing at it.`;

/* ---------------- “I left something out” ----------------
   A question from earlier, with something the person hadn't been told. Every one of the old answers still has to make sense */
const TWIST = {
  bells: [`Whatever comes of it, you won't live to see it.`, `Would you still ring that one?`],
  year: [`You'll come home remembering all of it, and you'll never be able to tell a soul.`, `Is it still that year?`],
  portrait: [`It's a portrait of you. It was painted a good many years from now.`, `Is that still what you'd ask it?`],
  door: [`It opens from both sides.`, `Is it still that door?`],
  gifts: [`She took one of them herself, years ago. It was the one you picked. She won't say whether she's sorry.`, `Do you still want it?`],
  shop: [`If you take it down, somebody else loses the same thing.`, `Is it still the one you want?`],
  school: [`The first child to break it is yours.`, `Is it still your rule?`],
  word: [`They'll have one word to say back.`, `Is it still the same word?`],
  taught: [`You never managed to live by it yourself.`, `Do you still hope that was it?`],
  wedding: [`They know. They've known for months, and they've been waiting to see which of their friends would say something.`],
  rival: [`A month ago they found a mistake of yours. They never said a word about it.`],
  love: [`The one you love is standing outside the door, and can hear every word.`],
  meeting: [`The foolish idea belongs to somebody who has never dared to suggest anything before. They've gone quite pink.`],
  diary: [`An aunt tells you that your grandmother wrote that on a good many things, near the end, and was always glad when nobody took any notice.`],
  seventh: [`The seventh is the only one who volunteered.`],
  wrong: [`You've just realised that you were half right after all. Nobody else has noticed.`],
  train: [`They look up. You know them. You didn't part on good terms.`],
  potion: [`It was put there by the youngest person at the table, who's been trying to ask something all evening.`],
  rule: [`The rule was made the week after somebody died.`],
  wand: [`It has never once worked for them. They think that's their own fault.`],
  credit: [`They're losing their job on Friday. They don't know it yet, and you do.`],
  winner: [`They let you win.`],
  finding: [`Somebody else got nearly as far, and died before they could prove it. They had a daughter.`],
  party: [`It was your party.`, `Is that still where I'd find you?`],
  floor: [`You catch their eye, and you see that they know it's wrong as well.`],
  loan: [`It isn't for them. They're too proud to tell you whose trouble it is, and you've guessed.`],
  letter: [`The line you saw had been folded so that you'd see it.`],
  stairs: [`Downstairs they've started without you. You can hear them laughing.`],
  light: [`Somebody else is out there, and they haven't got one.`, `Is it still that light?`],
  hour: [`Somebody else has asked for the same hour. They'd like to change it as well.`, `Is it still that hour?`],
  obituary: [`It was written by somebody who loved you.`, `Is it still that line?`],
  spared: [`Somebody you love will get your share of it.`, `Is it still that one?`],
  grudge: [`They think you've forgiven them. They tell people how good you were about it.`, `Is it still true?`],
  overhear: [`They know that you're there.`, `Is that still what they're saying?`],
};

/* ---------------- a second opinion ---------------- */
const FACES = [`They nod.`, `They say, “Yes. That's just the trouble.”`, `They laugh.`, `They say, “Since when?”`];

/* ---------------- when two answers are both true ---------------- [what it says, how the Hat repeats it, what it shows, a remark] */
const WHEN = [
  [`The first is me. The second is who I'm trying to be.`, `the first of two answers was you, and the second was who you're trying to be`, {}, `Then I'll sort the first and put in a word for the second.`],
  [`The second is me. The first is who I'm trying to be.`, `the second of two answers was you, and the first was who you're trying to be`, {}, `Then I'll sort the second and put in a word for the first.`],
  [`It depends who it's for. My own people get the better one.`, `it depends whether it's for one of your own people`, { kin: 2 }, `And they'd never know there was another one. Hm.`],
  [`It depends who's looking.`, `it depends who's looking`, { mark: 1, sure: 1 }, `I'm looking. I thought I'd mention it.`],
  [`It depends what I think is right that day.`, `it depends what you think is right that day`, { free: 1, right: 1 }, `You don't care for being predictable. I'd gathered.`]];

/* ---------------- three things the Hat says, one of which it doesn't believe ---------------- */
const SAYINGS = [
  [`You'd rather be hurt than be in the wrong.`, { right: 2 }],
  [`You say sorry for things that weren't your fault, and you half hope somebody will point that out.`, { right: 1, kin: 1, f: 1 }],
  [`You say you don't mind who gets the credit. You could tell me exactly who got it.`, { mark: 2 }],
  [`You'd like to be asked. You'd rather nobody knew that you'd like to be asked.`, { mark: 1, kin: 1 }],
  [`You've walked away from something good because somebody had begun to count on you.`, { free: 2, c: -1 }],
  [`When somebody says “we”, you look for the door.`, { free: 2, f: -1 }],
  [`You know who'd come if you rang. You've never rung, to see.`, { kin: 2 }],
  [`You've stayed somewhere too long because you couldn't face telling them.`, { kin: 2, c: 1 }],
  [`You've kept people waiting for something that was already good enough.`, { well: 2 }],
  [`You notice other people's bad workmanship, and you think about it on the way home.`, { well: 2 }],
  [`You rehearse conversations. You give the other person quite good lines.`, { sure: 2 }],
  [`When somebody's nice to you for no reason, you look for the reason.`, { sure: 2, g: 1 }],
  [`You've started an argument because the quiet was worse.`, { n: 2 }],
  [`You've let a friendship go over a matter of principle, and you'd do it again.`, { p: 2, n: 1 }],
  [`You've told a lie that did some good, and you'd tell it again.`, { p: -2, g: 1 }],
  [`You finish books that you don't like.`, { c: 2 }],
  [`You've gone without something, and been rather proud of it, and rather cross that nobody saw.`, { c: 1, kin: 1, right: 1 }],
  [`You notice who's been left out before you notice who's there.`, { f: 2 }],
  [`You've stood outside a room full of people you like, and gone home.`, { f: -2, d: 1 }],
  [`You've spoiled a good story by asking whether it was true.`, { q: 2 }],
  [`If everybody agreed with you, you'd think again.`, { d: 2 }],
  [`You know how everyone you were at school with has got on.`, { a: 2, mark: 1 }],
  [`You've let somebody believe that an idea was theirs, because it was the quickest way to get it done.`, { g: 2, a: 1 }],
  [`People always know what you're thinking. You've no idea how.`, { g: -2, n: 1 }]];

/* ---------------- in front of the mirror ---------------- written as in questions.js */
QUESTIONS.push(...[
  { id: 'glass', of: 'do', q: `Look up. It isn't the famous mirror. That one shows you what you want. This one only shows you what you're like when you think nobody's keeping count. What are you doing?`, a: [
    [`Something for somebody else, and muttering`, `when nobody's counting you're doing something for somebody else, and muttering`, { right: 1, kin: 1, c: 1 }, `The muttering is how I knew it was you.`],
    [`The same small thing again, until it's right`, `when nobody's counting you're doing the same small thing again, until it's right`, { well: 2 }, `And is it right? Of course it isn't. Go on, then.`],
    [`Going over what I should have said`, `when nobody's counting you're going over what you should have said`, { sure: 2 }, `It was better than you remember. The thing you did say, I mean.`],
    [`Working out how soon I can leave`, `when nobody's counting you're working out how soon you can leave`, { free: 2, d: 1 }, `Nearly there. I promise.`],
    [`Looking to see whether anybody noticed`, `when nobody's counting you're looking to see whether anybody noticed`, { mark: 2 }, `I did.`]] },

  { id: 'found', of: 'fear', q: `Suppose you were found out tomorrow. Never mind by whom. What have they found?`, a: [
    [`That I'm making it up as I go`, `what you'd hate to have found out is that you're making it up as you go`, { sure: 2, g: 1 }, `So is everyone. I've sat on a great many heads, and I've yet to meet the one with the instructions.`],
    [`That I mind far more than I let on`, `what you'd hate to have found out is how much you mind`, { kin: 2, f: 1 }, `I'd noticed. It isn't a fault, you know.`],
    [`That I'm not as good as they think. Not clever. Good.`, `what you'd hate to have found out is that you're not as good as people think`, { right: 2, p: 1 }, `The ones who really aren't have never once said that to me.`],
    [`That I wanted it more than was decent`, `what you'd hate to have found out is how badly you wanted it`, { mark: 2, a: 1 }, `Decent according to whom?`],
    [`That I stopped wanting it years ago, and didn't say`, `what you'd hate to have found out is that you stopped wanting it years ago`, { free: 2, d: 1 }, `You could still say. Start with a small “no” and work up.`]] },

  { id: 'cope', of: 'do', q: `What are you very good at that you wish you'd never had to learn?`, a: [
    [`Telling what mood a room's in before I'm through the door`, `you wish you'd never had to learn to read a room from the doorway`, { sure: 2, g: 1 }, `I'm sorry. It's useful, and I'm still sorry.`],
    [`Carrying on`, `you wish you'd never had to learn to carry on`, { right: 1, well: 1, c: 1 }, `You can put it down for a minute. There's only me here.`],
    [`Doing without`, `you wish you'd never had to learn to do without`, { free: 2, d: 1 }, `It makes you very hard to give things to. People would like to.`],
    [`Making people like me`, `you wish you'd never had to learn to make people like you`, { kin: 2, f: 1 }, `I'd have liked you anyway, for whatever a hat's opinion is worth.`],
    [`Winning the argument`, `you wish you'd never had to learn to win the argument`, { mark: 2, n: 1 }, `There was somebody you had to win against, then. You needn't say who.`]] },

  { id: 'compliment', of: 'fear', q: `Somebody pays you a compliment, and you can't quite believe it. What did they say?`, a: [
    [`“You make it look so easy.”`, `the compliment you can't believe is “You make it look so easy”`, { well: 2 }, `It wasn't easy. I can see all the crossings-out from here.`],
    [`“You're a good person.”`, `the compliment you can't believe is “You're a good person”`, { right: 2 }, `There's a very strict judge in here. I've just met them.`],
    [`“They'd be lost without you.”`, `the compliment you can't believe is “They'd be lost without you”`, { kin: 2, f: 1 }, `Would it be so bad if it were true?`],
    [`“You don't care what anybody thinks, do you?”`, `the compliment you can't believe is “You don't care what anybody thinks”`, { free: 2, d: 1 }, `You care what about four people think. I won't name them.`],
    [`“You'll be running this place one day.”`, `the compliment you can't believe is “You'll be running this place one day”`, { mark: 2, a: 1 }, `You did like it, though.`]] },

  { id: 'reason', of: 'do', q: `Think of something kind you once did for the wrong reason. I don't want to know what it was. I want the reason.`, a: [
    [`So that I could stop feeling guilty`, `you've been kind so that you could stop feeling guilty`, { right: 2 }, `It was still kind. They still got the soup.`],
    [`So that they'd think well of me`, `you've been kind so that they'd think well of you`, { mark: 2 }, `And did you check that they had?`],
    [`So that they'd stay`, `you've been kind so that they'd stay`, { kin: 2 }, `That's the least wrong of all the wrong reasons.`],
    [`So that they'd go home happy, and soon`, `you've been kind so that they'd go home`, { free: 2 }, `That's half of good manners.`],
    [`So that they'd owe me one`, `you've been kind so that they'd owe you one`, { sure: 2, g: 1 }, `You said that without blinking. Good.`]] },

  { id: 'story', of: 'fear', q: `There's a story about yourself that you tell well. People laugh in the right places. What does it leave out?`, a: [
    [`Who got hurt`, `the story you tell well leaves out who got hurt`, { right: 2 }, `But you've never forgotten it, and that counts for something.`],
    [`Who helped`, `the story you tell well leaves out who helped`, { mark: 2 }, `It might be a better story with them in it.`],
    [`That I'd planned the whole thing`, `the story you tell well leaves out that you'd planned it`, { sure: 2, g: 1 }, `I did think the timing was rather good.`],
    [`How much I miss those people`, `the story you tell well leaves out how much you miss the people in it`, { kin: 2, c: 1 }, `Tell it to one of them. They'd know where to laugh.`],
    [`That I couldn't wait to get away`, `the story you tell well leaves out that you couldn't wait to get away`, { free: 2, d: 1 }, `And you did get away. I'd put that in.`]] },

  { id: 'audience', of: 'want', q: `You're quite alone, and you've just done something well. Who are you showing it to, in your head?`, a: [
    [`Somebody who said I couldn't`, `in your head you're still showing it to somebody who said you couldn't`, { mark: 2, n: 1 }],
    [`Somebody who always said I could`, `in your head you're showing it to somebody who always said you could`, { kin: 2, c: 1 }, `Good. Keep them there.`],
    [`Myself, at about fifteen`, `in your head you're showing it to yourself at fifteen`, { free: 2 }, `They'd be astonished, and they'd rather die than say so.`],
    [`Nobody. I'm looking at the join.`, `when you've done something well you're not showing it to anyone, you're looking at the join`, { well: 2, q: 1 }, `Is it straight? It's straight.`],
    [`Everybody, in case there's something wrong with it`, `in your head you're showing it to everybody, in case there's something wrong with it`, { sure: 2 }, `There's always something wrong with it. They hardly ever see.`]] },

  { id: 'unasked', of: 'want', q: `What do you need that you've never once asked for?`, a: [
    [`To be told I can stop`, `you need to be told that you can stop`, { right: 1, well: 1, c: 1 }, `You can stop. There. Somebody's said it.`],
    [`To be asked twice`, `you need to be asked twice`, { kin: 2, f: 1 }, `How are you? No. How are you?`],
    [`To be left alone, and not have to explain`, `you need to be left alone and not have to explain`, { free: 2, d: 1 }, `Say no more. I mean that.`],
    [`To be picked first`, `you need to be picked first`, { mark: 2, a: 1 }, `That isn't childish. It's just been waiting a long time.`],
    [`To be told what's really going on`, `you need to be told what's really going on`, { sure: 2, q: 1 }, `I'm making up my mind about you, and I haven't yet. That's all of it. I'm keeping nothing back.`]] },

  { id: 'worst', of: 'fear', q: `Think of yourself at your worst. I don't need to hear about it. What were you guarding?`, a: [
    [`My good opinion of myself`, `at your worst you were guarding your good opinion of yourself`, { right: 2 }, `It's worth guarding. There may be cheaper ways.`],
    [`Other people's good opinion of me`, `at your worst you were guarding other people's good opinion of you`, { mark: 2 }, `I've seen a good deal worse done for a good deal less.`],
    [`Somebody I thought I was going to lose`, `at your worst you were guarding somebody you thought you'd lose`, { kin: 2 }, `Yes. That'll do it to anyone.`],
    [`My way out`, `at your worst you were guarding your way out`, { free: 2 }, `And did you need it, in the end? No, don't tell me.`],
    [`The fact that I'd no idea what to do`, `at your worst you were guarding the fact that you'd no idea what to do`, { sure: 2 }, `Nobody ever does, at their worst. It's more or less what makes it the worst.`]] },

  { id: 'teeth', of: 'do', q: `There's a kind of person who sets your teeth on edge as soon as they open their mouth. What is it they do?`, a: [
    [`They ask for things. Just like that.`, `people who simply ask for things set your teeth on edge`, { kin: 1, right: 1, c: 1 }, `And when did you last ask for something?`],
    [`They say it's good enough, and it isn't.`, `people who say it's good enough set your teeth on edge`, { well: 2, p: 1 }, `You might borrow a little of that. Only a little.`],
    [`They tell everybody everything.`, `people who tell everybody everything set your teeth on edge`, { sure: 2, g: 1 }, `You'd never. You've wondered what it would be like, though.`],
    [`They do as they're told, and they're proud of it.`, `people who are proud of doing as they're told set your teeth on edge`, { free: 2, n: 1 }, `It's often the ones who remind us of somebody we nearly were.`],
    [`They're so very pleased with themselves.`, `people who are pleased with themselves set your teeth on edge`, { mark: 2 }, `It's often a thing we don't let ourselves do. I only mention it.`]] },

  { id: 'caught', of: 'do', q: `What did you catch from the people who brought you up, like a cold, and never quite shake off?`, a: [
    [`Saying sorry when I've done nothing`, `you got your habit of saying sorry from the people who brought you up`, { right: 2, f: 1 }, `You nearly said it to me just now.`],
    [`Checking. Doors, ovens, faces.`, `you got your habit of checking everything from the people who brought you up`, { sure: 2, q: 1 }, `The oven's off. The faces are all right as well.`],
    [`Not sitting down until it's done`, `you got your habit of never sitting down until it's done from the people who brought you up`, { well: 2, c: 1 }, `You're sitting down now. How is it?`],
    [`Having to be best in the room at something`, `you got your habit of having to be best at something from the people who brought you up`, { mark: 2, a: 1 }, `It's a small room, just you and me. I'll let you have it.`],
    [`Slipping off before anyone can ask`, `you got your habit of slipping off early from the people who brought you up`, { free: 2, d: 1 }, `You're still here. I notice that sort of thing.`]] },

  { id: 'turning', of: 'fear', q: `Somewhere there's another you, who took the other turning. You're shown round their house. What do you see that makes you wince?`, a: [
    [`Their name on things`, `the other you has their name on things, and it made you wince`, { mark: 2, a: 1 }],
    [`An empty diary`, `the other you has an empty diary, and it made you wince`, { free: 2, d: 1 }, `They looked rested, didn't they.`],
    [`Eight chairs round the table`, `the other you has eight chairs round the table, and it made you wince`, { kin: 2, f: 1 }],
    [`One thing they've got really good at`, `the other you has got really good at one thing, and it made you wince`, { well: 2, c: 1 }, `It isn't too late for that one. It hardly ever is.`],
    [`How well they sleep`, `the other you sleeps well, and it made you wince`, { right: 2, p: 1 }, `They've their own things to wince at. They wanted to see your house.`]] },

  { id: 'useless', of: 'fear', q: `Suppose you were no use to anybody for a month. What would frighten you most?`, a: [
    [`Nobody would ring.`, `a month of being no use frightens you because nobody would ring`, { kin: 2, f: 1 }, `One of them would. You know which.`],
    [`They'd manage perfectly well.`, `a month of being no use frightens you because they'd manage perfectly well`, { mark: 2 }],
    [`Somebody would be let down.`, `a month of being no use frightens you because somebody would be let down`, { right: 2, c: 1 }, `They'd forgive you by the Tuesday. You'd need until about March.`],
    [`They'd do it all wrong.`, `a month of being no use frightens you because they'd do it all wrong`, { well: 2 }, `They would. And it would more or less hold together. That's the awful part.`],
    [`I'd like it, and I mightn't go back.`, `a month of being no use frightens you because you'd like it, and mightn't go back`, { free: 2, d: 1 }, `Now that's worth knowing about yourself.`]] },

  { id: 'owed', of: 'do', q: `You're owed an apology, and it isn't coming. What have you done with the space where it should be?`, a: [
    [`Written it for them, in my head. It's very good.`, `you've written the apology you're owed yourself, in your head`, { well: 2, q: 1 }, `Far better than they'd have managed.`],
    [`Made sure I'll never need one from them again`, `you've made sure you'll never need an apology from them again`, { sure: 2, d: 1 }, `That's one way to close a door. It's a cold one.`],
    [`Done so well that it ought to sting`, `you've done so well that whoever owes you an apology ought to feel it`, { mark: 2, a: 1 }],
    [`Left the door open, in case`, `you've left the door open, in case the apology comes`, { kin: 2, c: 1 }, `You're letting the heat out. I think no less of you for it.`],
    [`Wondered what I did`, `you've wondered what you did, when it was you who was owed the apology`, { right: 2, f: 1 }, `Sometimes the answer is “nothing”. Do consider it.`]] },

  { id: 'envy', of: 'want', q: `Whom do you envy? I mean the one you'd be embarrassed to admit to.`, a: [
    [`Somebody worse than me who's done better`, `you envy somebody worse than you who's done better`, { mark: 2, a: 1 }, `Everyone has one of those. Yours has very good shoes.`],
    [`Somebody who says no, and leaves it at that`, `you envy somebody who can say no and leave it at that`, { free: 2, n: 1 }],
    [`Somebody who's known since they were six what they were for`, `you envy somebody who's always known what they were for`, { well: 2, c: 1 }, `They envy the rest of you the choice. I've been in there too.`],
    [`Somebody who's never had anything to hide`, `you envy somebody who's never had anything to hide`, { right: 2, g: -1 }, `I've met everyone, and I haven't met them.`],
    [`Somebody who walks into a room and is simply loved`, `you envy somebody who walks into a room and is simply loved`, { kin: 2, f: 1 }, `They're usually the last to know it. I'd bear that in mind.`]] },

  { id: 'lie', of: 'do', q: `Which lie do you tell most often? The small ones count.`, a: [
    [`“It was nothing.”`, `the lie you tell most often is “It was nothing”`, { mark: 2 }, `It was quite a lot. I'd have liked to hear about it.`],
    [`“No, I love it.”`, `the lie you tell most often is “No, I love it”`, { kin: 2, f: 1 }],
    [`“Yes, I've read it.”`, `the lie you tell most often is “Yes, I've read it”`, { sure: 2 }, `You've read the back.`],
    [`“I can't, that day.”`, `the lie you tell most often is “I can't, that day”`, { free: 2, d: 1 }, `You could, that day. You'll be at home, delighted.`],
    [`“It's nearly finished.”`, `the lie you tell most often is “It's nearly finished”`, { well: 2 }, `It's been nearly finished for some time.`],
    [`“I was just about to.”`, `the lie you tell most often is “I was just about to”`, { right: 2 }, `And then you go and do it at once, don't you. I know.`]] },

  { id: 'dread', of: 'fear', q: `What do you hope nobody asks you this year?`, a: [
    [`“And what is it you do, exactly?”`, `you hope nobody asks what it is you do, exactly`, { mark: 2, a: 1 }, `You could ask them first. They're dreading it as well.`],
    [`“When did you last see them?”`, `you hope nobody asks when you last saw them`, { kin: 2, c: 1 }],
    [`“Is it finished yet?”`, `you hope nobody asks if it's finished yet`, { well: 2 }, `I wasn't going to. I can see that it isn't.`],
    [`“How did you know that?”`, `you hope nobody asks how you knew that`, { sure: 2, g: 1 }, `I know how you knew. I'll keep it under my hat.`],
    [`“Why are you still there?”`, `you hope nobody asks why you're still there`, { free: 2 }, `Then I won't. But you did think of it before I did.`]] },

  { id: 'sting', of: 'do', q: `Somebody hurts you. There are two seconds before you do anything sensible. What goes on in them?`, a: [
    [`I work out what I did to deserve it.`, `when you're hurt, you first work out what you did to deserve it`, { right: 2, f: 1 }, `Try it the other way round once. Only to see.`],
    [`I make sure it doesn't show.`, `when you're hurt, you first make sure it doesn't show`, { sure: 2, g: 1 }, `It showed a little. Only to somebody sitting on your head.`],
    [`I decide that I never needed them.`, `when you're hurt, you first decide that you never needed them`, { free: 2, d: 1 }],
    [`I think how sorry they'll be, one day.`, `when you're hurt, you first think how sorry they'll be, one day`, { mark: 2, a: 1 }, `And then you go on and become rather good at something. I've seen it work.`],
    [`I'm already thinking how to mend it.`, `when you're hurt, you're already thinking how to mend it`, { kin: 2, c: 1 }, `You might let them do some of the mending.`]] },

  { id: 'once', of: 'want', q: `Finish this for me. “I'll be all right once …”`, a: [
    [`“… everybody's home.”`, `you'll be all right once everybody's home`, { kin: 2, f: 1 }, `You've been listening for the door this whole time, haven't you.`],
    [`“… I've finished this.”`, `you'll be all right once you've finished this`, { well: 2, c: 1 }, `There'll be another one after it. You do know that.`],
    [`“… they've seen what I can do.”`, `you'll be all right once they've seen what you can do`, { mark: 2, a: 1 }, `I've seen it. I realise I'm not who you meant.`],
    [`“… I know where I stand.”`, `you'll be all right once you know where you stand`, { sure: 2, q: 1 }, `On a stone floor, in the dark, with a hat on. The rest can wait.`],
    [`“… I'm out of here.”`, `you'll be all right once you're out of here`, { free: 2, d: 1 }, `I'll be as quick as I can.`],
    [`“… I've put it right.”`, `you'll be all right once you've put it right`, { right: 2, p: 1 }, `You might be all right before that. People have managed it.`]] },

  { id: 'coat', of: 'fear', q: `One of your virtues is really a fear in a good coat. Which is it?`, a: [
    [`I'm always there for people.`, `your always being there for people is a fear in a good coat`, { kin: 2, f: 1 }],
    [`I don't need looking after.`, `your not needing to be looked after is a fear in a good coat`, { free: 2, d: 1 }, `It's a very good coat. You must get warm in it.`],
    [`I have high standards.`, `your high standards are a fear in a good coat`, { well: 2 }, `I like the coat. I'm only asking who's in it.`],
    [`I'm a good listener.`, `your being a good listener is a fear in a good coat`, { sure: 2, g: 1 }, `Nobody ever asks you anything back. That was the idea, I think.`],
    [`I never give up.`, `your never giving up is a fear in a good coat`, { mark: 2, c: 1 }, `You're allowed to put things down. I won't tell the others.`]] },

  { id: 'ten', of: 'fear', q: `Somebody has come in. It's you, at ten years old. They look you up and down. What are they disappointed about?`, a: [
    [`How careful I've got`, `the ten-year-old you would be disappointed by how careful you've got`, { free: 2, n: 1 }],
    [`That nobody's heard of me`, `the ten-year-old you would be disappointed that nobody's heard of you`, { mark: 2, a: 1 }],
    [`That there's somebody I don't see any more`, `the ten-year-old you would be disappointed that there's somebody you don't see any more`, { kin: 2, c: 1 }],
    [`What I put up with`, `the ten-year-old you would be disappointed by what you put up with`, { right: 2, n: 1 }],
    [`That I stopped making things`, `the ten-year-old you would be disappointed that you stopped making things`, { well: 2, q: 1 }]] },

  { id: 'price', of: 'want', type: 'tug', q: `I can promise you one of two things, for life.`, a: [
    [`To be loved, and never once admired`, `you'd rather be loved and never admired`, { kin: 2, f: 1 }],
    [`To be admired, and never quite loved`, `you'd rather be admired and never quite loved`, { mark: 2, a: 1 }]] },

  { id: 'exact', of: 'want', type: 'tug', q: `You've made something, and you may choose what becomes of it.`, a: [
    [`Everybody sees it, and only I know what's wrong with it`, `you'd rather it were seen by everybody than exactly right`, { mark: 2 }],
    [`It's exactly right, and it stays in a drawer`, `you'd rather it were exactly right, and in a drawer`, { well: 2 }]] },

  { id: 'fool', of: 'fear', type: 'tug', q: `You're going to be a fool now and then. Everybody is. Which sort would you rather be?`, a: [
    [`The sort who trusts people, and is sometimes taken in`, `you'd rather be the fool who trusts people`, { right: 2, f: 1 }],
    [`The sort who's never taken in, and is sometimes wrong about people`, `you'd rather be the fool who's never taken in`, { sure: 2, g: 1 }]] },

  { id: 'tie', of: 'fear', type: 'tug', q: `It's a long time from now, and two people are talking about you. Which would be worse to overhear?`, a: [
    [`“They never really needed anybody.”`, `it would be worse to hear that you never needed anybody`, { kin: 2, f: 1 }],
    [`“They never once did as they liked.”`, `it would be worse to hear that you never did as you liked`, { free: 2, d: 1 }]] },
].map(q => ({ ...q, deep: 1 })));

/* push backs for the questions above, written as in pushes.js */
const PLEASED = [`And what are they pleased about? They're trying not to let it show.`,
  [`That I'm still cross about the right things`, `the ten-year-old you would be pleased that you're still cross about the right things`, { p: 1, n: 1, right: 1 }],
  [`That I can stay up as late as I like`, `the ten-year-old you would be pleased that you can stay up as late as you like`, { free: 1, d: 1 }, `It really is the best of it.`],
  [`That somebody still makes me laugh like that`, `the ten-year-old you would be pleased that somebody still makes you laugh like that`, { kin: 1, f: 1 }],
  [`That I know how it all works now`, `the ten-year-old you would be pleased that you know how it all works now`, { q: 1, sure: 1 }, `You don't, of course. Don't tell them.`]];
Object.assign(PUSHES, {
  ten: { 0: PLEASED, 1: PLEASED, 2: PLEASED, 3: PLEASED, 4: PLEASED },
  useless: { 1: [`Would that be good news, or bad?`,
    [`Bad. I'd want there to be a gap where I was.`, `you'd want there to be a gap where you were`, { mark: 2 }],
    [`Good, I suppose. I'd have to find out who else I was.`, `you'd have to find out who else you were`, { free: 1, q: 1 }, `I should like to be there for that.`]] },
  audience: { 0: [`What would it take, for you to stop showing them?`,
    [`They'd have to say so. Out loud.`, `you'd need them to say out loud that they were wrong about you`, { mark: 2 }],
    [`I think I'm nearly finished with them.`, `you're nearly finished with the one who said you couldn't`, { free: 2 }, `So do I. I think you've been nearly finished for a while.`]] },
  sting: { 2: [`And had you?`,
    [`Yes.`, `you had needed them, after all`, { kin: 2 }, `Thank you. That was the hard way to answer it.`],
    [`I can't remember. That's how good at it I am.`, `you're so good at not needing people that you can't remember`, { free: 1, sure: 1 }]] },
  coat: { 0: [`And what's the fear?`,
    [`That they'd find they could manage`, `you're afraid they'd find they could manage without you`, { mark: 2 }],
    [`That there'd be nobody there for me`, `you're afraid there'd be nobody there for you`, { kin: 2 }, `Have you ever let them try?`]] },
  lie: { 1: [`What would happen if you said that you didn't?`,
    [`They'd be hurt.`, `you say you love it because they'd be hurt`, { right: 1, kin: 1 }],
    [`We'd have to talk about it.`, `you say you love it because otherwise you'd have to talk about it`, { free: 1, sure: 1 }, `Dreadful thought.`]] },
  turning: { 0: [`What did you get instead?`,
      [`Something better than that, on the good days`, `on the good days you got something better than your name on things`, { well: 1, right: 1 }],
      [`I'm still waiting to find out.`, `you're still waiting to find out what you got instead`, { mark: 1, sure: 1 }]],
    2: [`What did you get instead?`,
      [`A quiet house, and I like it more than I say`, `you got a quiet house, and you like it more than you say`, { free: 2 }],
      [`I'm still waiting to find out.`, `you're still waiting to find out what you got instead of eight chairs`, { kin: 1, sure: 1 }]] },
  owed: { 2: [`Do they know how well you've done?`,
    [`I've seen to it that they do.`, `you've seen to it that they know how well you've done`, { mark: 2, g: 1 }],
    [`I don't suppose they've noticed. I still look.`, `you still look to see whether they've noticed`, { kin: 2 }]] },
  dread: { 1: [`What's in the way?`,
    [`It's been so long that I'd have to explain.`, `you haven't been to see them because you'd have to explain why it's been so long`, { sure: 1, right: 1 }, `“It's been too long” does it. It generally gets you a cup of tea.`],
    [`Nothing. That's what I don't like about it.`, `there's nothing in the way of your seeing them, and that's what you don't like about it`, { right: 1, kin: 1 }]] },
  envy: { 1: [`What do you think would happen, if you did?`,
    [`They'd think less of me.`, `you don't say no because they'd think less of you`, { mark: 1, kin: 1 }],
    [`They'd ask me why, and I'd tell them.`, `you don't say no because they'd ask why, and you'd tell them`, { right: 1, g: -1 }, `You don't have to have a reason. I've read all the rules, and it isn't in them.`]] },
});

/* ---------------- what the Hat says in between ---------------- */
const SAY = {
  down: { line: `That's what you do. I've a fair idea of it now, and it would be enough for most people. It isn't why you do it, though. That's kept further down.`, prompt: `Shall we?`, go: `Yes. Show me.`, stay: `I'd rather stay up here.`,
    note: `The questions get more personal from here. You can pass on any of them.`, went: `Mind the stairs. They like to move when you're thinking.`, stayed: `Then we'll stay where it's warm. I've a few more things to ask you, and none of them will hurt.` },
  mirror: `This is as far down as it goes. Don't look so worried. It's only you.`,
  pass: [`Quite right. That one's yours.`, `Then I'll leave it shut.`, `Of course. I'm a guest in here.`, `Say no more.`],
  twist: { leads: [`I left something out.`, `There's something that I didn't tell you.`, `I'm afraid I kept something back.`], prompt: `What do you say now?`, lost: `I don't know any more.`, kept: [`It held. I'll put some weight on that one.`, `The same again. Good.`], moved: [`There. I thought it might move.`, `I like you better for that.`], unsure: `That's a perfectly good answer. I'll go carefully with the first one.` },
  witness: { line: `Somebody who knows you well has come in, and I've read that out to them. What do they do?`, ask: `“Since when?” Oh dear. What did they think you'd say?`, heard: [`Then that's you. I needn't ask twice.`, `I see. So it's true, and it's not always welcome.`, `Affectionately, I hope. I'll take it with a pinch of salt.`, `They would know. I'll believe them, if it's all the same to you.`] },
  near: { line: `You took your time over that one, and I could feel you changing your mind. Which of the others nearly had you?`, none: `None of them. I was only reading.`, some: `I thought so. I'll write that one down as well, in pencil.`, nothing: `Fair enough. Some of them are long.` },
  when: `Both, then. But not both at once, surely. Which is it?`,
  true: { line: `I'm going to say three things about you. I believe two of them.`, marks: [`True`, `Truer than I'd like`, `No`], done: `That's all three`,
    caught: `You turned down the one I'd made up, so you weren't just being polite.`, polite: `One of those I didn't believe for a minute, and you agreed with it. Either I'm wrong about you, or you've very nice manners.`, denied: `You turned down both of the things I believe. I'll be a bit less pleased with myself.` },
  seal: { note: `I've written down what I think you'll say, and sealed it. Answer as you would have anyway.` },
  open: { right: `And there it is. I'd got you.`, knew: `How do you like being known?`, likes: [[`Better than I expected`, `Most people do, once somebody's bothered.`], [`I'd rather have surprised you`, `You have, several times. I've only told you about this one.`]],
    wrong: `I got it wrong.`, why: `Something you told me led me astray. Which of these isn't quite true?`, none: `They're all true. I'm just not that simple.`, shrug: `Good. I was beginning to think that I knew it all. Go on.`, fine: `Go on, then`, thanks: `Thank you. I'll lean on that one less.`, simple: `No. I'm beginning to see that.` },
};
