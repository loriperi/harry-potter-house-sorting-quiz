/* What the Hat says when it has made up its mind. */
const HOUSES = {
  G: { name: 'Gryffindor', asks: `It'll ask you to go first.`, essay: [
    `You go first. That isn't because you're not frightened. You're frightened a good deal of the time, and you've never found it a good enough reason.`,
    `It has cost you. You've started things because waiting was worse, and you've been hard on people who needed longer than you did. This house will give you company at the front. It'll also give you two or three people with the sense to hold your coat and ask what exactly the plan is. Listen to those.`] },
  H: { name: 'Hufflepuff', asks: `It'll ask you to stay.`, essay: [
    `You stay. It's the least showy thing a person can do, and everybody else's plans depend on it. Don't let anyone tell you that this is the house for whoever was left over. I've put people here who'd have shone in any of the four, and who knew what shining was worth.`,
    `It has cost you. You're owed a great deal more than you've ever asked for. You say that you don't keep count, and you don't, but you do notice. Send in the bill now and then. They'd be glad to pay it.`] },
  R: { name: 'Ravenclaw', asks: `It'll ask you to look again.`, essay: [
    `You'd rather know. Even when it's no use to anyone, even when it's bad news, even when it means that you can't go on being comfortable. You've spoiled a few pleasant evenings that way, and you'd spoil them again.`,
    `It has cost you. To see a thing properly you stand well back from it, and now and then you're standing so far back that nobody can reach you. Not everything put to you is a question. Sometimes it's somebody asking you to sit down.`] },
  S: { name: 'Slytherin', asks: `It'll ask you to want more.`, essay: [
    `You mean to get somewhere. You worked out early that charm and rules and luck are all being run by somebody, and that it might as well be you. You look after your own. It's a short list, and hardly anyone ever comes off it.`,
    `Never mind the reputation. That was earned by the ones who couldn't tell getting on from getting even. What it has cost you is this: you can see the strings on everything, so when somebody is simply kind to you, you go looking for the catch. Sometimes there isn't one.`] },
};

/* why this house [first letter] and not the one that came second */
const WHYNOT = {
  G: { H: `Hufflepuff made a good case, because you do keep turning up. But when it comes to it, you'd sooner stand in front of people than among them.`,
       R: `Ravenclaw made a good case, because you do want to understand things. You just don't wait until you do.`,
       S: `Slytherin made a good case, and you may not enjoy hearing it. The two houses have the same appetite. The difference is that you'd like it done out loud.` },
  H: { G: `Gryffindor made a good case. You'd walk into the fire. But you'd go in for somebody, and you'd never bring it up afterwards.`,
       R: `Ravenclaw made a good case. You've the head for it. But put the truth on one side and a person on the other, and you look at the person first.`,
       S: `Slytherin made a good case, which will surprise some people. You're fierce about your own. It's only that your list of who counts as your own keeps getting longer.` },
  R: { G: `Gryffindor made a good case. You've the nerve for it. You simply like to know what it's for before you spend it.`,
       H: `Hufflepuff made a good case. You're a good deal kinder than you let on. But you'll leave a warm room to go and finish a thought, and I can't pretend I didn't notice.`,
       S: `Slytherin made a good case. You both watch everything. They watch because it might be useful, and you'd watch if there were no use in it at all.` },
  S: { G: `Gryffindor made a good case. You've the nerve for it. What you haven't got is any wish to waste it.`,
       H: `Hufflepuff made a good case, and I don't say that to many of yours. You'd do anything for your own people. But you do choose them.`,
       R: `Ravenclaw made a good case. You've the head for it. But you can't learn a thing without wondering what it's for.` },
};

const READING = {
  want: { title: `What you want`,
    G: `To be there when it matters, and to have been some use. You'd like it to be true more than you'd like it to be seen. You wouldn't mind if it were seen.`,
    H: `A place at the table, and a say in who else gets one. You want to be somewhere that would notice if you weren't.`,
    R: `To understand it, whatever it is, and whether or not that helps. You'd give up a lot of comfort for one clear view.`,
    S: `To have made something of yourself that nobody gave you, and that nobody can take back.` },
  do: { title: `What you do`,
    G: `You step forward. It's usually before you're asked, and now and then it's before you've thought.`,
    H: `You turn up, and you stay until it's done. Most people only manage the first half.`,
    R: `You stand back and look. People take it for coolness. It's nearer to good manners: you'd like to be right before you're loud.`,
    S: `You wait, and watch, and choose your moment. Afterwards everyone calls it luck, and you let them.` },
  fear: { title: `What you fear`,
    G: `That when it comes to it you'll hesitate, and that you'll have to go on knowing it.`,
    H: `That somebody needed you, and you weren't there, and they were too kind to say so.`,
    R: `That you've been wrong for years about something that mattered, and that everyone was too polite to mention it.`,
    S: `Being at somebody's mercy. Or, which is worse, not being worth anybody's trouble.` },
};

/* the argument between what you want [first letter] and what you do [second] */
const QUARREL = {
  G: { H: `You want to be at the front, and you keep stopping to help somebody with their boots. It's the same courage. It's only slower.`,
       R: `You want to charge, and you stop to read the map. There are one or two things you thought yourself out of, and you still think about them.`,
       S: `You want it to be noble, and you go about it sideways. It works. It bothers you that it works.` },
  H: { G: `You want to belong, and you will keep making a stand. You can do both. You can't often do both quietly.`,
       R: `You want to be among people, and you watch them from the edge of the room with your coat on.`,
       S: `You want everybody to be all right, and you arrange it behind their backs.` },
  R: { G: `You want to understand it, and you've generally done something about it before you do.`,
       H: `You'd like to be left alone to think, and you answer the door every single time.`,
       S: `You say you only want to know. Then you use it.` },
  S: { G: `You want to win, and you can't resist telling them that you're going to.`,
       H: `You want to rise, and you keep going back for people. It'll slow you down. It's also the best thing about you.`,
       R: `You have a plan. You've had it for years. It's extremely well researched.` },
};
const AGREE = { all: `All three point the same way. Either you're cut from one piece of cloth, or you're very good at this.`,
  two: `What you want and what you do get along well enough. It's the fear that belongs to another house, so that's the one to keep an eye on.` };

/* when two answers clash: “One of them …, and the other …”, by thread, with plenty of it or with it missing */
const PULL = {
  n: [`steps forward`, `hangs back`],
  p: [`has to do it right`, `doesn't need to be in the right`],
  c: [`holds on`, `doesn't wait about`],
  f: [`puts people first`, `can do without company`],
  q: [`has to know`, `can live without knowing`],
  d: [`goes its own way`, `would sooner have company`],
  a: [`means to get somewhere`, `can do without winning`],
  g: [`plays a long game`, `does it out in the open`],
};

/* the eight threads: name, when there's a lot of it, when there's little */
const THREAD = {
  n: [`Nerve`, `You go while you're still afraid.`, `You look first. Sometimes you look instead.`],
  p: [`Principle`, `You'd rather lose than win it the wrong way.`, `You care more about what works than how it looks.`],
  c: [`Constancy`, `You stay, you finish, you keep your word.`, `You know how to let a thing go.`],
  f: [`Fellowship`, `You count everybody in.`, `You don't need company to know what you think.`],
  q: [`Curiosity`, `You have to know.`, `You know enough to be getting on with.`],
  d: [`Own mind`, `You make up your mind by yourself.`, `You'd sooner decide it together.`],
  a: [`Ambition`, `You mean to get somewhere.`, `You've very little to prove.`],
  g: [`Craft`, `You notice, you wait, and you don't say.`, `You play with your cards face up.`],
};

/* ---------------- what's underneath ----------------
   Six reasons for doing things. None of them is a house: each is shared by two of the four, and turns up now and then in the others.
   name, how it looks from the inside, what it costs, and a question to take home */
const DRIVE = {
  right: { name: `To be able to live with yourself`, text: `When nobody's looking, somebody still is, and it's you. You're not much troubled by rules. You're troubled by lying awake.`,
    cost: `You've said sorry for the weather. You'd forgive almost anybody else for the things you still hold against yourself.`, home: `If a friend had done it, what would you tell them?` },
  mark: { name: `To count for something`, text: `You'd like it to have made a difference that you were here. That isn't vanity, whatever you were told. Most of the good things in the world were made by somebody who wanted that.`,
    cost: `You can't always tell when it's enough. You finish a thing, look round to see who noticed, and you've begun the next one before they can tell you.`, home: `If nobody ever found out that it was you, which parts of this year would you still have done?` },
  free: { name: `To belong to nobody but yourself`, text: `You can do nearly anything, so long as nobody's making you. Once it's expected, some of the pleasure goes out of it, even if it was your own idea.`,
    cost: `You've left one or two things that you liked, only to be sure that you could. People aren't always certain that you're staying, and they don't always say so.`, home: `What have you stayed for this year without once looking for the door? Do they know?` },
  kin: { name: `To have people, and to keep them`, text: `Underneath most of it there's a short list of names. You'd do things for the people on it that you wouldn't do for yourself, and you'd rather they didn't know how often you count them.`,
    cost: `You've said yes when you meant no, so that nobody would have a reason to go. Some of them would have stayed anyway.`, home: `Who would come if you rang? Ring them, and don't have a reason.` },
  well: { name: `To do a thing properly`, text: `You like the work itself. There's a way that a thing ought to go, and when it goes that way something in you sits down and is quiet.`,
    cost: `It's finished long before you think it is. And you've let people believe that you were cross with them, when you were only cross with the thing.`, home: `What could you hand over this week, just as it is, with the mistake still in it?` },
  sure: { name: `Never to be caught out`, text: `You like to know where the doors are. You've generally an answer ready before anybody's asked, and you can tell what sort of evening it's going to be from the way they put down their keys.`,
    cost: `It's tiring, being ready. And the good surprises come in by the same door as the bad ones, so you've missed a few.`, home: `What was the last thing to go well that you hadn't planned?` },
};

/* the first two reasons, and how they get along. In the order of DRIVE, so that each pair is here once */
const BOTH = {
  right: { mark: `You want to have done the right thing, and you want it to have been you who did it. Nearly everything worth doing was done by somebody with that mixture, so you needn't look so guilty.`,
    free: `You won't be told what's right, and you won't let yourself off either. It's a small court, and you're everybody in it.`,
    kin: `You've had to choose, once or twice, between what was right and what they needed. You remember which you chose, and I don't think you've told them.`,
    well: `You mix up a thing done badly with a thing done wrong. One of those is only a crooked shelf.`,
    sure: `You'd like to be good, and you'd like to be safe, and now and then there's only room for one of them. I expect you know which times I mean.` },
  mark: { free: `You want to be known, and you don't want to be anybody's. So you turn up, do something remarkable, and leave before the speeches.`,
    kin: `You want to get somewhere, and you want them to be there when you do. It might be worth telling them that some of it was for them.`,
    well: `Half of you wants to get it right, and the other half wants it seen. They've agreed that it had better be very good, and that's why you're tired.`,
    sure: `You want to be looked at, and you don't want to be looked into. It does make for a good entrance.` },
  free: { kin: `You want people, and you want to be able to leave. You're standing in the doorway, wondering where the draught is coming from.`,
    well: `You like your own work, in your own time, with the door shut. When somebody knocks you're cross, and then you're rather pleased.`,
    sure: `You say that you like your freedom. You do. You've also counted how many steps it is to the door.` },
  kin: { well: `You show people that you're fond of them by doing things properly for them. Some of them would sooner you sat down.`,
    sure: `You love them, and you keep an eye on them. You generally know who's cross with whom before they do.` },
  well: { sure: `You check it because you like it right. Then you check it again because you don't like to be caught. Only the first of those is any fun.` },
};

/* the same house, for a different reason. “There's more than one sort of Gryffindor. You're the sort who …” */
const SORT = {
  G: { right: `goes because they couldn't live with not having gone`, mark: `would like it to have been them. Good. Somebody has to want to`, free: `goes first so that nobody can send them`, kin: `goes first so that somebody they love won't have to`, well: `goes first because, left to anybody else, it would be done badly`, sure: `goes before there's time to be afraid, and hopes nobody has noticed that it's a trick` },
  H: { right: `stays because they said they would`, mark: `would like somebody to notice, just once, how much of it was them`, free: `can't be made to stay, and stays. There aren't many of you, and I was careful to count it twice`, kin: `stays because of who else is there`, well: `stays until it's right, and then sweeps up`, sure: `has found that if you look after everybody, hardly anybody looks at you` },
  R: { right: `has to know, in case somebody's hurt because they didn't`, mark: `would like to have been the one who found it. Put your name on it. Go on`, free: `won't take anybody's word for it, mine included`, kin: `studies people because they're fond of them, and forgets to tell them the second half`, well: `would go on taking it to pieces if there were nobody left to tell`, sure: `reads ahead, so as never to be the last to know` },
  S: { right: `does what nobody else has the stomach for, and settles up with themselves afterwards, in private`, mark: `means it to say on the door that they were here`, free: `climbs because it's quieter up there, and nobody can give them orders`, kin: `does it all for about four people, who've no idea`, well: `would be ashamed to win with a bad plan`, sure: `always sits facing the door` },
};
/* the reasons in opposite pairs, as the two ends of a line */
const ENDS = { right: `easy with yourself`, sure: `ready for anything`, mark: `known for it`, well: `good at it`, free: `free to go`, kin: `sure of them` };

/* the reason that never came up, though it was on offer */
const UNSAID = {
  right: `Not once did you say that you'd done something because you couldn't have lived with yourself. Either your conscience is very quiet, or the two of you have come to an arrangement.`,
  mark: `Not once did you say that you'd have liked somebody to notice. So I noticed that.`,
  free: `Not once did you say that you wanted to be left alone to choose. You don't seem to mind being held on to. It's rarer than you'd think.`,
  kin: `Not once did you say that you were doing it for somebody, or because of somebody. I don't think that's because there's nobody.`,
  well: `Not once did you say that you just like a thing done properly. With you a thing is always for something, or for someone.`,
  sure: `Not once did you say that you were afraid of being caught out. That's either very brave or very careful, and I'm not going to say which I think.`,
};

/* two answers that wouldn't sit together, and when each of them wins */
const ARGUE = {
  none: `I went looking for two answers that couldn't both be true, and I didn't find any. Either you're all of a piece, or you've had practice.`,
  chose: `That's the one to go by when you've had time to think. I expect the other one still turns up when you haven't.`,
  both: `You said that it's both.`,
  when: [`One of them is you, and the other is who you're trying to be. Most people can't see the gap from where they're standing. You can, and it isn't as wide as it looks.`,
    `One of them is you, and the other is who you're trying to be. Most people can't see the gap from where they're standing. You can, and it isn't as wide as it looks.`,
    `Your own people get the better one. That's lucky for them. It's also why strangers get you wrong, and why you let them.`,
    `It depends who's looking. So I wouldn't ask which of them is really you. I'd ask which of them turns up when nobody is.`,
    `It depends what you think is right that day. People who've known you for years still can't guess, and I don't think you'd like it if they could.`],
};
