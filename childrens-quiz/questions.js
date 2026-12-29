/* The question bank. One game is one day at magic school: the hat asks one question from each part of the day.
   Every part has three questions, so three whole games go by before a question comes back.
   To add one, copy a line. Answers are always written in this order: brave, kind, clever, big dreams.
   The quiz mixes them up on screen. Each answer is ['the words', 'a picture from pictures.js']. */
const DAY = [
  { part: 'Morning', ask: [
    { q: 'Wake up! It is your first day at magic school. What do you do?', a: [['Jump up and run outside', 'runout'], ['Wake my friends up softly', 'wake'], ['Ask lots of questions', 'ask'], ['Put on my very best hat', 'besthat']] },
    { q: 'You walk into the big school. What do you do first?', a: [['Climb the tallest tower', 'tower'], ['Say hi to someone shy', 'shy'], ['Look at all the books', 'books'], ['Pick the best seat', 'seat']] },
    { q: 'You find a tiny door in the wall! What do you do?', a: [['Open it and go in', 'goin'], ['Knock and say hello', 'knock'], ['Peek in the keyhole', 'peek'], ['Look for the key', 'key']] }
  ] },
  { part: 'Lessons', ask: [
    { q: 'Your broom will not fly! What do you do?', a: [['Hop on and hold tight', 'hopon'], ['Give it a soft pat', 'pat'], ['Find out what is wrong', 'checkit'], ['Try ten more times', 'tenmore']] },
    { q: 'You get a magic pen. The things you draw come to life! What do you draw?', a: [['A dinosaur to ride', 'dino'], ['Toys for all my friends', 'toys'], ['A robot that can talk', 'robot'], ['A castle just for me', 'castle']] },
    { q: 'You get magic boots! What do they do?', a: [['Jump over a house', 'overhouse'], ['Dance with my friends', 'dance'], ['Walk under the sea', 'undersea'], ['Win every race', 'winrace']] }
  ] },
  { part: 'Lunch', ask: [
    { q: 'Cake time! Which cake do you pick?', a: [['The one that goes fizz and pop', 'popcake'], ['The big one we can share', 'bigcake'], ['The one with a surprise inside', 'hidden'], ['The tallest one of all', 'tallcake']] },
    { q: 'You get an ice cream! What do you want on top?', a: [['Something very, very spicy', 'spicy'], ['Two spoons, so we can share', 'spoons'], ['A mix no one has tried', 'oddmix'], ['One of everything!', 'everything']] },
    { q: 'You can make one thing grow very, very big! What do you pick?', a: [['A slide', 'slide'], ['A pizza for everyone', 'pizza'], ['A bug, so I can look at it', 'bug'], ['Me!', 'bigme']] }
  ] },
  { part: 'Outside', ask: [
    { q: 'It is snowing! What do you do?', a: [['Zoom down the big hill', 'sledge'], ['Make a snowman with friends', 'snowman'], ['Look at one tiny snowflake', 'flake'], ['Build the best snow fort', 'snowfort']] },
    { q: 'It is raining! What do you do?', a: [['Jump in the biggest puddle', 'splash'], ['Share my umbrella', 'brolly'], ['Make a boat that floats', 'paperboat'], ['Win a board game', 'boardgame']] },
    { q: 'There is a river in your way! How do you get across?', a: [['Swing on a rope', 'rope'], ['Hold hands and hop across', 'stones'], ['Build a bridge', 'bridge'], ['Swap my snack for a boat ride', 'swap']] }
  ] },
  { part: 'Surprises', ask: [
    { q: 'You can talk to animals for one day! Who do you talk to?', a: [['A shark', 'shark'], ['A shy little mouse', 'mouse'], ['A very old turtle', 'turtle'], ['The queen bee', 'queenbee']] },
    { q: 'A giant is asleep in your way! What do you do?', a: [['Climb over his tummy', 'overtummy'], ['Put a blanket on him', 'tuckin'], ['Measure his big toe', 'bigtoe'], ['Ask for a ride when he wakes up', 'shoulder']] },
    { q: 'You find an egg. It is warm! What do you do?', a: [['Climb up to find its nest', 'nest'], ['Keep it snug and warm', 'keepwarm'], ['Guess what is inside', 'guess'], ['Hide it in a safe place', 'safebox']] }
  ] },
  { part: 'Friends', ask: [
    { q: 'Your friend is sad. What do you do?', a: [['Go on an adventure together', 'trip'], ['Give a big hug', 'hug'], ['Tell a very funny joke', 'joke'], ['Make a plan to fix it', 'plan']] },
    { q: 'You lose a game. What do you do?', a: [['Say, “Let’s play again!”', 'again'], ['Say, “Well done!”', 'welldone'], ['Think of a new way to play', 'idea'], ['Keep going until I win', 'cup']] },
    { q: 'Oh no! You spill the paint. What do you do?', a: [['Go and tell the teacher', 'tell'], ['Say sorry and mop it up', 'mop'], ['Turn it into a picture', 'splat'], ['Fix it super fast', 'quickfix']] }
  ] },
  { part: 'Bedtime', ask: [
    { q: 'Time for bed! Which bed do you pick?', a: [['The top bunk, up high', 'bunk'], ['The one next to my friend', 'twobeds'], ['The one by the window', 'windowbed'], ['The biggest one', 'bigbed']] },
    { q: 'Story time! What is your story about?', a: [['A big adventure', 'ship'], ['Two best friends', 'pals'], ['A tricky puzzle', 'jigsaw'], ['A sneaky fox', 'fox']] },
    { q: 'Your bed can fly! Where do you go?', a: [['A wild jungle', 'jungle'], ['To see someone I love', 'someone'], ['The moon', 'moon'], ['A big gold palace', 'palace']] }
  ] }
];

/* The four houses, in the same order as the answers. */
const HOUSES = [
  { key: 'gryffindor', name: 'Gryffindor', animal: 'lion', trait: 'Brave', yes: 'You are brave!', wears: 'red and gold',
    about: 'You try new things, even when your tummy feels wobbly. You stand up for your friends.', act: 'do a big lion roar!' },
  { key: 'hufflepuff', name: 'Hufflepuff', animal: 'badger', trait: 'Kind', yes: 'You are kind!', wears: 'yellow and black',
    about: 'You share and you play fair. You are a very good friend.', act: 'wiggle your badger paws!' },
  { key: 'ravenclaw', name: 'Ravenclaw', animal: 'eagle', trait: 'Clever', yes: 'You are clever!', wears: 'blue and bronze',
    about: 'You ask lots of questions. You love to find things out.', act: 'flap your eagle wings!' },
  { key: 'slytherin', name: 'Slytherin', animal: 'snake', trait: 'Big dreams', yes: 'You have big dreams!', wears: 'green and silver',
    about: 'You make good plans. You keep going and you do not give up.', act: 'do a soft, slow hiss!' }
];
