// Where everything stands (metres from the start), and what gets said. Lines come from the approved scripts unless marked new.
export const END=72;
// the recorded voices: 0 is off, 1 plays the recordings in assets/voices/. Stays 0 until the voices and the lines are approved
export const VOICES=1;
// 1 only in the private version: a button on the start screen that goes straight to the last fight. Must be 0 on the website
export const PREVIEW=0;
// shown on the start screen while PREVIEW is 1, to tell one test version from the next
export const BUILT='Dec 31, 6:02 PM';
// when Ryan's recordings play: 0 from the last fight on, 1 in the close-ups too, 2 always. The rest of the time he only has the bubble
export const RYAN_TALKS=2;
// 0: Brad has no voice, only a few bubbles where a joke needs his line. 1: his recordings play
export const BRAD_TALKS=0;
// how long a line stays, in seconds. s is the text, o its notes, at and vo when his recording started and how long it is, next the line after it.
// Scenes play like a video: the next line comes as soon as this one is said, or read. Things to look at get a moment, and so does a line that starts with a pause
export const beat=(s,o={},at=0,vo=0,next='',spoken=0)=>{const two=typeof s!=='string',tx=two?s[1]:s||'',see=o.g||o.do||o.look,n=typeof next==='string'?next:next?.[0]||'',gap=.08+(n[0]==='…'?.4:0);
  if(!tx)return o.t||1;/* somebody cuts him off */if(o.cut)return o.cut+(spoken?0:.3);if(vo)return Math.max(at+vo+gap+(o.jig?.75:0),two?tx.length/22+.8:0,see?Math.min(o.t||0,2.2):0);
  /* between two spoken lines, one without a recording is only glanced at */const read=spoken?Math.max(1.05,tx.length/24+.55):Math.max(1.05,tx.length/21+.8);return(see?Math.max(read,(o.t||0)*.8):Math.min(o.t||9,read))+gap-.08};
// the three versions of him
export const BRADS={26:{name:'2026 Brad',say:'Brad',f:'brad'},27:{name:'2027 Brad',say:'Brad',f:'brad27',wide:1.15},28:{name:'2028 Big Sexy',say:'Big Sexy',f:'brad28'}};
// the order he meets them. go: what he does once you've checked in
export const CREW=[{n:'ant',x:8.6,h:1.84,sub:'Team Blue',back:'main'},{n:'lac',x:17.8,h:1.84,sub:'Team Blue'},{n:'rei',x:27.6,h:1.86,sub:'Team White'},{n:'ban',x:40.6,h:1.76,sub:'Park resident',go:'hop'},{n:'dou',x:49.2,h:1.84,sub:'Team Blue'},{n:'tre',x:59.4,h:1.90,top:1.58,sub:'Three-point king'},{n:'tri',x:END,h:1.80,sub:'Team White',go:'run'}];
export const NAME={dou:'Doug',lac:'Lachie',ban:'Banjo Guy',tri:'Tripp',ant:'Anthony',tre:'Trevor',vid:'Videographer',rei:'Rei'};
export const LEVEL={
  solid:[[14.4,0],[23.0,1],[31.4,2],[34.0,3],[36.6,4],[45.0,0],[54.2,1],[56.5,0],[66.6,1]],            // 0 blue cooler, 1 red cooler, 2 to 4 bleachers one to three steps high
  slips:[[11.6,'b'],[19.9,'w'],[25.0,'b'],[43.4,'b',1.7],[47.0,'w'],[52.6,'b',2.0],[57.4,'n'],[62.6,'b'],[64.2,'w'],[69.0,'b',2.0]],   // b baseball, w wooden bat, n blue bat; a third number makes it roll at you
  arcs:[[3.4,3,.9],[11.6,3,.95,.55,.6],[14.4,5,1.05,.75],[19.9,3,.95,.55,.6],[22.7,4,1.05,.7],[31.4,2,1.35,0,.8],[34.0,2,1.77,0,.8],[36.6,3,2.2,0,.75],[45.0,5,1.05,.75],[47.0,3,.95,.55,.6],[55.3,6,1.2,.8],[57.4,3,.95,.55,.6],[63.7,5,.95,.6,.6],[66.6,5,1.05,.75]],
  trees:[[-3.4,0],[10.6,1],[21.4,0],[33.0,1],[44.2,0],[52.4,1],[63.2,0],[85,1]],leaves:[1.5,16,30,47,58,66],benches:[4.6,15.2,30.4,46.8,59.4,66.8],piles:[1.2,64.8],bases:[5.2,36.2,65.2],glove:41.9};
// who speaks: b Brad, o the guy, v the camera man. Two texts means Spanish with subtitles.
// The guys do the talking. Brad only gets a line when it sets something up.
// Anthony and his pint, in the middle of his talk so nobody misses it. Then lunch
export const PINT=[['o','Watch this. I’m gonna split the G.',{do:'pint'}],['o','',{do:'sip',t:3.5}],['o','The G has been absolutely sliced in half.',{do:'show',t:2.6}],['b','That’s the top of the G.',{g:'gee',t:2.6}],['b','',{g:'gee',t:2.9}],['o','',{do:'huh',t:3.2}],['o','Twelve? Out of ten?',{do:'huh',how:'twelve',t:2.2}],['o','The foam settled. I promise.',{do:'huh',how:'still',t:2.4}]];
export const LUNCH=[['o','All that beer made me hungry. I need a sandwich.',{do:'grab',t:3.4}],['o','Look at that. Perfectly cut.',{g:'lunch',t:2.8}],['o','',{do:'lunch',t:1.7}],['o','That’s the last time I’ll ever be vulnerable about my achievements with you guys.',{do:'keep',t:3.9}]];
// Extras: look (change outfit), t (seconds), g (cut to a whole-body shot), do (hair, socks)
export const TALK={
  // one line to send you off, then his joke while you are already walking. Rei answers it later
  vid:[['v','Go say hey to everybody. Act natural.',{t:1.9}],['v','What’s the difference between Mexicans and Puerto Ricans?',{t:2.4}],['b','I don’t know.',{t:1.1}],['v','Me either.',{t:1.8}]],
  ant:[['v','Is this the Mexican one? Do it in Spanish.'],['o','I’m Italian.',{t:2.2}],['o','I moved from San Francisco to Amsterdam and got jacked.'],['o','In San Francisco I was up till four AM playing Rocket League.'],['o','Rocket League is out. My Rocket Man is in.',{t:3.2}],...PINT,...LUNCH,['o','I did all this for my son, Remy. Best thing I ever made.'],['o','The arms are a close second.',{t:2.6}],['o','I’m handsome in real life. But as a cartoon? Pretty sexy. Wanna see?',{t:4.2,tease:'You’re still thinking about the cartoon.'}]],
  lac:[['o','Just ran a marathon, mate. Forty-two fucking kilometres.',{t:3.2}],['b','How was it?',{t:1.6}],['o','Horrible. My legs are still cooked.',{t:2.8}],['o','We need to talk about your performance last pub day.',{t:2.8}],['b','I’m the worst here at pubbing.',{t:2.1}],['o','Expected pints per hour is two and a half, mate.',{t:3}],['o','You had one Guinness Zero and a nap.',{t:2.5}],['o','If you can’t perform on game day, we will replace you.',{t:3.4}],['o','Anyway. Avengers: Doomsday. You, me, large popcorn.',{t:3.2}],['b','Or we could go to Soho tomorrow.',{t:2.4}],['o','Last time you trapped me. Four hours. I was holding your bags, cunt.',{t:3.8}],['b','You really helped, though.',{t:2}],['o','Someone had to. You need trousers, dude.',{t:3.2}],['o','And yeah, alright. Everybody looks at the package.'],['b','I wasn’t looking.',{t:1.9}],['o','The box, dickhead.',{t:2.6,g:'box'}],['o','…Eyes up here, Brad.',{t:2.6}]],
  rei:[['o',['Hoy, Giancarlo Stanton. Punto.','Today, Giancarlo Stanton. Period.'],{t:2.8}],['v','He doesn’t look Mexican.'],['o','I’m from Puerto Rico.',{t:2.4}],['v','Finally. So what’s the difference?'],['o','About two thousand miles, bro.',{t:2.8}],['o',['Juan Pa ha estado preguntando por ti, bro.','“Juan Pa” has been asking about you, bro.']],['o',['Pero ustedes dos juntos en un mismo cuarto son demasiado poderosos.','But y’all are too powerful together in one room.']],['o',['Tengo que mantenerte lejos de mis amigos puertorriqueños.','I have to gatekeep you from my Puerto Rican friends.']],['o',['La última vez cantaste Bad Bunny tres horas.','Last time you sang Bad Bunny for three hours.'],{t:3}],['o',['Una sola canción.','One song.'],{t:2.2}],['b','You know Kid Rock did a halftime show too?',{t:2.8}],['o','',{do:'stare',t:2.3}],['o',['Este año casi lo teníamos, mano. Casi.','We almost had it this year, man. Almost.'],{t:3}],['o',['Pero Stanton va a volver. Más grueso que nunca.','But Stanton will be back. Thicker than ever.'],{t:3.2}],['o','Those ass cheeks are even bigger than Anthony’s.',{t:2.8}],['o','But at least Stanton can split the G.',{t:2.8}],['b','You know this is softball, right?'],['o',['…¿No es fútbol?','…It’s not soccer?'],{t:2.4}],['o','Still, second best day of my life. First is TKE Polar Beach Party, 2012.'],['o',['Brutal, mano. Brutal.','Amazing, man. Amazing.'],{t:2.4}]],
  ban:[['b','Can you play us something?'],['o','Happy or sad?'],['v','Can we get a shot of the shoes?'],['o','Yeah bro, the lemon pepper steppers.',{g:'shoes',t:3}],['o','You mind taking yours off? I live here.',{do:'socks',t:2.8}],['o','Third tree past the boathouse. The one that hums.'],['o','There were four of us in the band.',{t:2.8}],['b','What happened to them?'],['o','…Happy or sad, bro?',{t:2.8}]],
  dou:[['o','Hang on. The hair’s doing something today.',{do:'hair',t:3}],['b','I thought you were bringing a six-',{cut:1.5}],['o','Shh. Don’t move.',{do:'bino',t:2.8}],['o','Red-tailed hawk. Female. She’s looking right at my hair.',{do:'bino',t:3.8}],['b','You brought binoculars to softball?'],['o','I brought softball to bird watching.',{t:3.2}],['o','I’ve got a whole evening look, too. Turtleneck. Wanna see?',{do:'hair',t:3.6,tease:'Two people asked for my number in that. One was my dentist.'}],['b','Okay. But did you bring an actual six-pack?'],['o','I did.',{g:'absB',t:3}],['o','Runs in the family. Me and my brothers, we all played college baseball.'],['b','You played college baseball?',{t:2.2}],['o','My brothers did. So, yeah.',{do:'hair',t:3.2}],['o','And we all ran the same triathlon. So it’s even.'],['o','Anyway. How are the pots and pans?'],['b','Great. I’ve got a whole set now.'],['o','Anyway. You’ve got one pan, Brad, and it’s got a sticker on it.'],['o','A man needs stainless. I’m taking you.']],
  tre:[['o','I just had a kid. That’s why my 3 ball was so good today.',{t:4}],['o','Father of the Year.',{t:2}],['b','You gonna teach Poppy to say “Pale Anaconda”?'],['o','Nah, same thing the Blue Team calls me.'],['o','Daddy.',{t:2.8,g:'baby'}],['o','I quit Google to play pro football in Cabo.'],['b','Had you played before?'],['o','No.',{t:1.7}],['o','The league folded. I’m told it’s unrelated.'],['o','I also started a company. What’s your token spend per month?'],['b','Is that a real snake?'],['o','That’s Human Resources.',{t:2.4}],['o','We should start one together. Ready?',{t:2.6}],['o','Uber, but you drive.',{t:2.8}],['b','That’s just driving.',{t:2.2}],['o','See? You already get it.',{t:2.6}],['o','Okay. Shared parachutes.',{t:2.4}],['b','Shared how?',{t:1.8}],['o','Two people. One parachute.',{t:2.4}],['o','I’m still working on it.',{t:2.2}],['o','My wife says I need to lose ten pounds.'],['o','But I don’t bring sand to the beach.',{t:3}],['o','Hang on. Sand, delivered to the beach.',{t:2.8}],['o','Write that down.',{t:2}]],
  tri:[['b','Yo, toss me one, Tripp!'],['o','Can’t. It’s my wedding day.',{t:2.2}],['o','I have to go get married now.',{t:2.4}]]};
// Tripp has no recordings, and that is the joke. Only when the others can be heard; otherwise he has the lines above
export const UNHEARD=[['b','Yo, toss me one, Tripp!'],['o','Can’t. It’s my wedding day.',{t:2.2}],['v','Why can’t I hear you?',{t:2.2}],['o','You didn’t film me enough.',{t:2.6}],['o','I left to get married.',{t:2.4}],['o','Worth it.',{t:2}]];
// the other outfit is a bonus: the game asks you to try it, and this is what happens
// The button is there from the first line for both of them. The line marked tease is his own offer; once you have seen the look, he says the words in tease instead.
// bye: closing lines to leave out if he still has things to say
export const LOOK={
  ant:{n:'a',ask:'Alternate skin',bye:1,l:[['o','Same guy. They just rounded up.',{t:2.8,jig:.95}],['b','Can I ask you something?'],['o','',{look:'b',g:'antB',t:3,jig:.6}],['b','I was gonna offer you an orange.'],['o','I know what you’re thinking. It’s real and it’s powerful.',{g:'antB',t:4.6,jig:1}],['o','Love you, buddy. Go say hey to the boys.',{t:3}]]},
  dou:{n:'alt',ask:'Alternate skin',l:[['o','There he is. The evening version.',{do:'hair'}],['o','This is the winter six-pack.',{g:'abs',t:3.4}],['o','You got a beer, though?',{do:'hair'}],['b','I thought you weren’t drinking.'],['o','I’m not.',{t:1.6}],['o','It’s for my butt.',{t:2.4}],['o','Just a sip, bro. Tilt it.',{g:'flip',t:3.8}],['b','Doug. There are families here.',{t:2.4}],['o','Is it hot in here or is it the turtleneck? It’s the turtleneck.',{do:'hair'}]]},
  // helmet: a cut to the eye black, close enough to read
  tre:{n:'m',ask:'Alternate skin',l:[['o','Cabo Marlins. Number ten.',{t:2.8}],['b','What position did you play?'],['o','They never told me.',{g:'treH',t:2.6}],['o','There’s a movie about it. Salta.'],['o','I miss the helmet. It was so quiet in there.',{g:'treH'}],['o','',{g:'treH',t:1.6}]]}};
// keep talking and there is always more. Each entry is its own little ramble; they come up in a random order until all of them have been heard
export const MORE={
  ant:[[['o','The poster calls me “Tiny Tony.”'],['o','That was before the move.',{t:2.6}]],
    [['o','I’m the original fan of Elderly Boy Studios.'],['o','Put that in the credits.',{t:2.4}]],
    [['o','I’m Italian. I talk with my hands.'],['o','Since the gym, people duck.',{t:2.6}]],
    [['o','You brought me oranges?'],['b','They’re for everybody.',{t:2}],['o','In my family, that’s a proposal.',{t:2.8}]],
    [['o','I don’t flirt. I’m Italian.'],['o','This is how I ask for directions.',{t:2.8}]],
    [['o','You look great, Brad.'],['b','Really?',{t:1.6}],['o','I say that to the pasta, too.',{t:2.6}]],
    [['o','My nonna saw my arms.'],['o','She cried. Then she sent lasagna.',{t:2.8}]],
    [['o','A guy in Amsterdam put pineapple on a pizza.'],['o','I held his hand until he understood.',{t:3}]],
    [['o','I’ll try anything once.'],['o','Not a cappuccino after lunch. I’m a father.',{t:3}]],
    [['o','I say “mamma mia” to the mirror.'],['o','It’s never been sarcastic.',{t:2.6}]],
    [['o','I greet everybody with two kisses.'],['o','Lachie asked for a third.',{t:2.6}]],
    [['o','I’m forty percent Gouda now.'],['o','The rest is ricotta.',{t:2.4}]],
    [['o','This jersey fit me in San Francisco.'],['o','Same jersey.',{t:2.2}]],
    [['o','My gym asked me to leave.'],['b','What did you do?',{t:1.8}],['o','I was spotting strangers. I believe in them.',{t:3}]],
    [['o','I gave up the controller.'],['o','Now I just control the room.',{t:2.6}]],
    [['o','San Francisco has fog.'],['o','Nobody could see how good I looked.',{t:2.8}]],
    [['o','I winked at the umpire.'],['b','We don’t have an umpire.',{t:2}],['o','Then somebody’s husband had a great day.',{t:3}]],
    [['o','I’ve never driven a Ferrari.'],['o','In that shirt, nobody asks.',{t:2.6}]],
    [['o','I sent you forty-one emails about today.'],['o','You wrote back “who is this.”',{t:2.8}]],
    [['o','I used to drive a little car in Rocket League.'],['o','Now I’m the car.',{t:2.4}]],
    [['o','My rent in San Francisco was huge.'],['o','That’s how I got into lifting.',{t:2.8}]],
    [['b','What’s the workout?',{t:1.8}],['o','I live on the fourth floor.'],['b','That’s it?',{t:1.6}],['o','Dutch stairs, Brad.',{t:2.4}]],
    [['b','How much do you bench?',{t:1.9}],['o','No idea. It’s in kilos.',{t:2.6}]],
    [['o','Customs asked if I had anything to declare.'],['o','I took off my jacket.',{t:2.6}]],
    [['o','In San Francisco everybody asked what I was building.'],['o','Shoulders.',{t:2.2}]],
    [['o','I interviewed Doug for three hours.'],['o','We got as far as the hair.',{t:2.6}]],
    [['o','I ordered a coffee in Dutch.'],['o','I got a bike.',{t:2.2}]],
    [['o','People ask me my secret.'],['b','What is it?',{t:1.8}],['o','I wave at boats.',{t:2.6}]],
    [['o','I was going to give a speech.'],['o','Now it’s a hug.',{t:2.4}]],
    [['o','I made a spreadsheet for the hugs.'],['o','You’re at two. Lachie’s at zero. He knows why.',{t:3.2}]],
    [['o','I’m on my third bike.'],['o','The canal has the other two.',{t:2.6}]],
    [['o','I can’t whistle.'],['b','Really?',{t:1.6}],['o','No. But I could tell you needed that.',{t:3}]],
    [['o','I interviewed Banjo Guy for two hours.'],['o','He answered one question.'],['o','It was “Is this on?”',{t:2.6}]],
    [['o','I got mad once, in 2019.'],['o','I apologized to the table.',{t:2.6}]],
    [['o','You gave the best interview.'],['b','Really?',{t:1.6}],['o','I tell everybody that. I mean it every time.',{t:3.2}]],
    [['o','I’m just really glad you’re here.'],['b','How are you this nice?'],['o','I’m just really glad you’re here.',{t:2.8}]],
    [['o','Remy asked me what softball is.'],['o','I said it’s everybody you love, standing in a field.',{t:3.4}],['b','I’m holding oranges. I can’t cry.',{t:2.8}]],
    [['o','There’s a Dutch word. Gezellig.'],['o','It means this.',{t:2.4}]],
    [['o','I put two stroopwafels in your bag.'],['o','Don’t thank me. Chew.',{t:2.6}]],
    [['o','One day I’ll show Remy all of this.'],['o','Not the Doug part.',{t:2.6}]]],
  lac:[[['b','What’s in the box?'],['o','Trousers, mate.',{t:2,g:'box'}],['o','They’re for you.',{t:2.4}]],
    [['o','Best Avenger. Spider-Man.',{t:2.4}],['o','Say Hawkeye and we’re done here.',{t:3}]],
    [['o','I’ve seen Doomsday twice.'],['b','Don’t spoil it.',{t:1.7}],['o','It’s got Avengers in it.',{t:2.8}]],
    [['o','You pay for a marathon, and at the end you get a banana.'],['o','Two-hundred-dollar banana.',{t:2.8}]],
    [['o','A bloke dressed as a hot dog beat me in the marathon.'],['o','I still think about him.',{t:2.8}]],
    [['b','Are you limping?',{t:1.7}],['o','It’s called a victory lap, mate.',{t:2.8}]],
    [['o','Spider-Man fought Thanos in his pajamas.'],['o','I ran a marathon in shorts. Same thing.',{t:3}]],
    [['o','I grew up with spiders bigger than Spider-Man.'],['o','Ours was called Greg.',{t:2.4}]],
    [['o','I learned this game this morning.'],['o','It’s cricket for blokes with somewhere to be.',{t:3.2}]],
    [['o','My mum’s gonna play this.'],['o','Hi, Mum. Yes, I’m eating.',{t:3}]],
    [['o','Back home, “You right, mate?” means “I love you.”'],['b','Aw. Thanks, man.',{t:1.9}],['o','No. Are you right? You look cooked.',{t:3}]],
    [['o','Ryan wants one clean take.'],['o','I just ran forty-two K, mate. Nothing’s clean.',{t:3.2}]],
    [['o','That squirrel said good morning to me.'],['o','Back home he’d have my wallet.',{t:3}]],
    [['o','Did I tell you about basketball in Corsica? All those spicy mamacitas in Spain and I just kept it all in.'],['o','Team performance? C minus.',{t:2.4}],['o','Personal performance? Ten out of ten.']],
    [['o','Thor’s Australian, you know.'],['o','I’ve seen him at the shops.',{t:2.8}]],
    [['o','Spider-Man’d catch everything.'],['o','Couldn’t throw it, but. Ball’s still stuck to him.',{t:3.2}]],
    [['o','Endgame. Three hours. Didn’t piss once.'],['o','Harder than the marathon.',{t:2.8}]],
    [['b','They have a sale on Prince Street.'],['o','No.',{t:1.5}],['o','Nine singlets, Brad. You tried on nine.',{t:3}]],
    [['o','Alright, it’s shin pads.',{t:2.4,g:'box'}],['o','Rei told me it was bloody soccer.',{t:2.8,g:'box'}]],
    [['o','With great power comes great responsibility.'],['o','With a great mustache comes free beers, mate.',{t:3}]],
    [['o','Nothing in New York’s tried to bite me.'],['o','Except that goose. He knows what he did.',{t:2.8}]]],
  rei:[[['o',['Bad Bunny es mi primo.','Bad Bunny is my cousin.']],['b','Wait, really?',{t:1.7}],['o',['En Puerto Rico todos somos primos de Bad Bunny.','In Puerto Rico, everybody is Bad Bunny’s cousin.']]],
    [['o',['Stanton debería salir a batear con Bad Bunny.','Stanton should walk up to Bad Bunny.']],['o',['Yo lloraría. El pitcher lloraría.','I’d cry. The pitcher would cry.']]],
    [['b','What’s Juan Pa up to?',{t:1.9}],['o',['¿Ves? Por esto no te digo nada.','See? This is why I don’t tell you anything.']]],
    [['o','At Polar Beach Party there was sand inside and snow outside.'],['o','I still get sand out of my shoes.']],
    [['o',['Esta pelota es muy pequeña.','This ball is very small.'],{t:2.4}],['o',['Y de soft no tiene nada.','And there’s nothing soft about it.'],{t:2.6}]],
    [['b','Why are you wearing a Mets hat?'],['o',['¿Cuál gorra?','What hat?'],{t:1.8}],['o',['…Brad. ¿Qué hiciste?','…Brad. What did you do?'],{t:3.2,g:'hat'}]],
    [['o',['Me enamoré cuando vi correr a Stanton.','I fell in love when I saw Stanton run.'],{t:3}],['o',['Bueno. Caminar.','Well. Walk.'],{t:2}]],
    [['o',['Judge es muy alto. Stanton es muy ancho.','Judge is very tall. Stanton is very wide.']],['o',['Juntos son una puerta.','Together they’re a door.']]],
    [['o',['A Judge lo necesito en la portería.','Judge, I need in goal.'],{t:2.6}],['o',['Y arriba, Stanton. Con ese culazo.','And Stanton up front. With that juicy booty.'],{t:3.2}]],
    [['b','You speak English, right?'],['o','Of course. I just don’t like where this conversation is going.',{t:3.2}]],
    [['o',['En 2012 un tipo vestido de pingüino me dio un consejo.','In 2012 a guy dressed as a penguin gave me some advice.']],['o',['“Hidrátate.” Me salvó la vida.','“Hydrate.” It saved my life.']]],
    [['o',['Llevo cuatrocientos toques.','That’s four hundred touches.'],{t:2.4}],['o',['Nadie los cuenta. Yo sí.','Nobody’s counting. I am.'],{t:2.6}]],
    [['o',['El año que viene ganamos.','Next year we win it.'],{t:2.4}],['o',['Lo digo todos los años.','I say that every year.'],{t:2.4}]],
    [['b','What position do you play?'],['o',['Delantero centro.','Striker.'],{t:2}],['o',['Dije lo que dije.','I said what I said.']]],
    [['o','I can’t say who was at Polar Beach Party.'],['o','There’s an agreement.',{t:2.4}]],
    [['o','Warehouse party in Williamsburg. Doors at two a.m.'],['o','There are no doors.',{t:2.4}]],
    [['o','One time it was just a warehouse, bro.'],['o','I moved boxes till six. Great night.',{t:3}]],
    [['o','I left my jacket at a warehouse in Williamsburg.'],['o','It pays rent there now.',{t:2.6}]],
    [['o','That DJ played one song for four hours.'],['o','I cried twice.',{t:2.2}]],
    [['o','In Williamsburg nobody dances. They nod.'],['o','I nodded till sunrise.',{t:2.6}]],
    [['o','The bouncer asked who I know.'],['o','I said I’m Bad Bunny’s cousin. So was he.',{t:3.2}]],
    [['o','TKE Polar Beach Party, 2012.'],['o','My phone still connects to the Wi-Fi.',{t:2.8}]],
    [['o','Polar Beach dress code. Swim trunks and a parka.'],['o','That’s black tie, bro.',{t:2.6}]],
    [['o','I learned to juggle at Polar Beach.'],['o','It was a snowball.',{t:2.4}]]],
  ban:[[['o','We were called Long Meadow.'],['o','We never played indoors.',{t:2.6}]],
    [['o','The wristband’s from our last show.'],['o','It hasn’t ended.',{t:2.8}]],
    [['o','These loafers were our bass player’s.',{t:3,g:'shoes'}],['b','Where’s he now?'],['o','Barefoot, I guess.',{t:2.6}]],
    [['o','Our bass player left a note in my case in 2014.'],['o','It said, “Where are my loafers?”',{t:3}]],
    [['o','Rent’s good out here.'],['o','The geese run things after eleven.',{t:2.8}]],
    [['o','We said if we split up, we’d meet here.'],['b','How long ago was that?'],['o','What year have you got?',{t:2.8}]],
    [['o','We had one hit.'],['o','You thought it was the wind.',{t:2.8}]],
    [['o','That camera guy. I’ve seen him before.'],['o','He had a different face.',{t:2.8}]],
    [['o','Our drummer had a key to the carousel.'],['b','What for?'],['o','…Happy or sad?',{t:2.6}]],
    [['b','Are you okay, man?'],['o','I’m in G.']],
    [['o','I was in a movie once.'],['o','In the background of everything.',{t:2.6}]],
    [['o','One of us got out. He sells mattresses in Tampa.'],['o','He still hears it, though.',{t:2.6}]]],
  dou:[[['o','Oh my God.',{do:'bino',t:2.4}],['b','What is it?',{t:1.8}],['o','Pigeon.',{do:'bino',t:2.2}],['o','But a good one.',{t:2.2}]],
    [['o','Blue jay. Two o’clock.',{do:'bino',t:2.8}],['b','It’s one thirty.'],['o','Then we’ve got time.',{do:'bino',t:2.6}]],
    [['b','I had eggs this morning.'],['o','Keep your voice down.',{t:2.2}],['o','They can hear you.',{do:'bino',t:2.8}]],
    [['o','Warbler. Behind the guy with the snake.',{do:'bino',t:3.2}],['o','She seems nervous.',{do:'bino',t:2.4}]],
    [['o','I know what you’re thinking. How does a guy who looks like this get into birds?'],['b','I wasn’t.',{t:1.7}],['o','They came to me, bro.',{do:'hair',t:3.2}]],
    [['o','A cardinal works on his feathers all morning.'],['o','Nobody asks him how often he touches them.',{do:'hair',t:3.6}]],
    [['o','I don’t use an app. I do the call.'],['o','Hoo. Hoo.',{do:'bino',t:2.6}],['b','What answers that?',{t:2}],['o','Women, mostly.',{t:2.4}]],
    [['o','I had a heron. The camera guy scared him off.',{do:'bino',t:3.2}],['o','Kick him for me.',{t:2.4}]],
    [['o','My brothers say bird watching’s soft.'],['o','Then a goose came at us. Guess who they stood behind.',{t:3.4}]],
    [['o','You want a look? Sorry. They’re set to my face.',{do:'bino',t:3.4}]],
    [['o','What’s your main pan right now?'],['b','The big one.'],['o','That’s a lid, bro.']],
    [['o','You scrape it with a fork, don’t you.'],['o','It was nonstick. Now it’s just stick.',{do:'hair'}]],
    [['b','How often do you touch your hair?'],['o','What do you mean?',{do:'hair',t:3}]],
    [['o','I found you a carbon steel. Ten inch.'],['o','It’s everything, Brad.',{do:'hair'}]],
    [['o','People ask about the ab routine. I think about your kitchen and I laugh. Three sets of ten.',{g:'absB',t:4}]],
    [['b','What position did you play?'],['o','Which brother?',{t:2}],['b','You.',{t:1.4}],['o','…How are the pans, though?',{do:'hair',t:3}]],
    [['b','So you never played.'],['o','I had the body for it. Ask anybody.',{g:'absB',t:3.2}],['o','I’m not salty. Do I look salty?',{t:3}]],
    [['o','They all have varsity jackets. I have this hair.',{do:'hair',t:3.4}],['o','It’s basically the same thing.',{t:2.4}]],
    [['o','It’s the same DNA, bro. If they played, I played.'],['b','That’s not how it works.'],['o','That’s what the coach said.',{t:2.8}]],
    [['b','Who won the triathlon?'],['o','We crossed the line holding hands. Like men.'],['o','My hand was first.',{t:2.4}]],
    [['b','Which brother’s the toughest?'],['o','We don’t rank it.',{t:2.2}],['o','It’s me.',{t:1.8}]],
    [['o','My brothers and I don’t say “I love you.” We just help each other move.'],['o','I’ve moved nine times. I live in the same apartment.']],
    [['o','Family dinner, nobody sits. We stand around the grill and nod.'],['b','What do you talk about?'],['o','The grill.',{t:2}]],
    [['o','That pot you lent me? I gave it a funeral.'],['o','My brothers carried it.',{t:2.4}]],
    [['b','I made eggs this morning.'],['o','In what?'],['b','…A bowl.'],['o','Get in the car.']],
    [['o','Copper bottom, stainless body, stay-cool handle.'],['o','I’m always talking about pans.',{do:'hair'}]]],
  alt:[[['o','There’s an owl that comes out around now.'],['o','I dress for her.',{do:'hair',t:3.2}]],
    [['o','If you find that beer, you know where I’ll be. Upside down.',{g:'flip',t:3.4}]],
    [['o','The doctor said I can’t drink. He was not specific.',{t:3.2}]],
    [['o','Everybody keeps telling me I look hot in this. It’s wool. I’m dying.',{do:'hair'}]],
    [['o','Three sets of ten, then I put the pants on. Then three more.',{g:'abs',t:3.6}]]],
  tre:[[['o','Airbnb for benches.',{t:2.4}],['o','I’m sitting on inventory right now.',{t:2.8}]],
    [['o','An AI that gets mad at your texts for you.'],['b','I can do that myself.'],['o','Not at scale.',{t:2.2}]],
    [['o','A baby monitor, but it monitors you.'],['o','Poppy’s the CEO.',{t:3,g:'baby'}]],
    [['o','Subscription oranges.',{t:2.2}],['b','I give them away for free.'],['o','That’s called traction.',{t:2.6}]],
    [['o','We don’t have a product.'],['o','That’s why there are no complaints.',{t:2.8}]],
    [['o','You’re fifty-fifty with me.'],['b','Sounds fair.',{t:1.8}],['o','I’m the first fifty.',{t:2.4}]],
    [['o','Tinder for snakes.',{t:2.2}],['b','How many users?',{t:1.9}],['o','One. No matches yet.',{t:2.6}]],
    [['o','Diapers, but for busy adults.'],['b','Those exist.',{t:1.8}],['o','So there’s a market.',{t:2.4}]],
    [['o','A gym where you watch other people work out.'],['b','That’s just sports.'],['o','Okay, so we’ll need a lawyer.',{t:2.8}]],
    [['o','An app that naps for you.'],['o','I’ve been testing it. I’m exhausted.',{t:3}]],
    [['o','Shirts, but the sleeves are sold separately.'],['b','I’d buy that.',{t:1.8}],['o','You’re the whole pitch deck, Brad.',{t:2.8}]],
    [['o','LinkedIn, but quiet.'],['o','We all just sit there.',{t:2.4}]],
    [['o','What do you bring to the company?'],['b','I have oranges.',{t:1.9}],['o','I’ll put you down for operations.',{t:2.8}]],
    [['o','We pivoted this morning.'],['b','From what?',{t:1.7}],['o','I don’t know. I was asleep.',{t:2.6}]],
    [['o','You can get in early for ten bucks.'],['b','I gave you ten bucks last week.'],['o','And look how far we’ve come.',{t:2.8}]],
    [['o','Dog walking, but for snakes.'],['b','They don’t walk.',{t:1.8}],['o','Right. Low overhead.',{t:2.4}]],
    [['o','For cardio I used to chase my rebounds.'],['o','Been a while.',{t:2.2}]],
    [['o','The company? AI for snakes.'],['b','What does the snake need AI for?'],['o','That’s what the snake said.']],
    [['o','We raised a seed round.'],['o','Poppy ate it. It was Cheerios.',{t:3,g:'baby'}]],
    [['o','I’m asleep right now.'],['o','This is all muscle memory.',{t:2.6}]],
    [['o','Three in the morning. Lights off. From the chair.'],['o','Nothing but pail.',{t:2.4}]],
    [['o','What’s your burn rate?'],['b','I just bought oranges.'],['o','So, high.']],
    [['o','She naps with the snake.',{t:2.4,g:'baby'}],['o','It’s the only time I get anything done.',{t:2.8,g:'baby'}]],
    [['o','It’s White ninety-nine, Blue nothing.'],['o','Might be over. I’m not getting up to check.',{t:3}]],
    [['o','I have a company, a baby and a snake.'],['o','My wife says that’s a lawsuit.',{t:2.8}]],
    [['o','You ever think about scaling?'],['b','The company?'],['o','The snake.']],
    [['b','Is the baby okay with the noise?'],['o','Shh.',{t:1.4}],['o','No, sorry. Reflex.']],
    [['o','Diapers on the blockchain.'],['b','Why?',{t:1.6}],['o','So nobody can ever change them.',{t:3}]],
    [['o','Google did an exit interview.'],['o','It was one question. “Football?”',{t:3.2}]]]};
// when Lachie has truly run out
// the ones to hear first, by their place in the list above. The rest come in a random order
export const BEST={ant:[7,21,13,31,10],lac:[0,17,10,4,2],rei:[0,5,9,20,13],dou:[0,15,24,6,2],alt:[0,2,3],tre:[0,10,14,17,4]};
export const DRY={lac:[[['o','…Reckon it’ll rain?',{t:2.4}]],[['o','Yeah, nah. Nah, yeah. …Yeah.',{t:3}]],[['b','You out of things to say?'],['o','Mate, I ran out at kilometre thirty.',{t:2.8}]],[['o','You’re a good cunt, Brad.',{t:2.4}]]]};
// what the camera man mutters while he follows. He is always the idiot, nobody else is the joke.
// he tells it to nobody in particular while you walk
export const MUTTER=['I don’t see color. That’s why the footage looks like this.','I’m allowed to say that. I did spring break in San Juan.','I asked Rei which part of Mexico Puerto Rico is in. He walked away.','My barber’s Puerto Rican, so legally I’m fine.','I took a DNA test. There’s two jokes I’m allowed to tell.','Is it still offensive if I’m behind the camera?','People say I’m ignorant. I’ve never even heard of them.','My grandpa had a word for this. Mom made us sell the house.','You can’t cancel me. I’m freelance.','I did an accent in a job interview once. It was for a bank.','My uncle taught me that one. He’s not allowed at Epcot.','I said “no offense” first. That’s how insurance works.','I celebrate every culture that has a snack.','HR told me to stop saying “you people.” There was one guy in the room.','We’ll fix it in the edit. HR said that’s not a thing.','I read half a book about it. The brave half.','I’m one-eighth everything. I rounded up.','It’s not offensive if I whisper it. That’s the law.','That joke killed at my cousin’s wedding. Marriage didn’t make it either.','I’d never say that one on camera. Wait.'];
export const OUCH=['Ow. Still rolling.','Can you do that again? I wasn’t in focus.','Okay. That’s fair.','Not the lens!','That’s going in the documentary.','I have a condition. It’s my personality.','Is this because of the joke?','My lawyer’s also my roommate, so watch it.'];
// when you stand around too long
export const IDLE=['Are you buffering?','This is great. Do nothing. Nobody’s ever done nothing like this.','I can shoot this forever. I brought one battery, though.','Brad. You’re in a frame. Something should happen in it.'];
// if you found the rings in the glove (jump by it)
export const RINGS=[['b','They were in a glove.'],['o','My rings! Okay. It’s happening.',{t:2.4}],['o','I have to go get married now.',{t:2.4}]];
// the last round: just him and the camera man, with everybody watching
export const BOSS={open:[['v','I wanna fight you.'],['v','Why do you keep kicking me?'],['b','You kept telling that dumb joke.']],
  never:[['v','I wanna fight you.'],['v','All day I’m telling that joke and you never kicked me. Not once.'],['b','I was being polite.'],['v','That’s worse.']],
  hurt:['Ow! That’s my filming leg!','I did karate. For a semester.','This is workplace violence!','I don’t even have insurance!'],swing:['Hyah!','I’ve seen movies!','For cinema!','Say cheese!'],
  hit:['Did anybody get that?','I got him! Somebody film this!'],
  win:[['v','…Did we get that?'],['b','You put the camera down.'],['v','Aw, man.']],
  cheer:{ant:['Forza, Brad! Forza!','You’ve got this, buddy!','I love you both!','Violence is wrong! But go on!','Kick him like he put cream in the carbonara!','I’d help, but I just did arms!','Kiss him on both cheeks! Then kick!','My nonna hits harder than Ryan!','Beautiful form! Ciao, Ryan!'],lac:['Get up him, Brad!','Kick him, ya legend!','Kick him in the bloody tripod!','Finish him, you beautiful bastard!','Thor would’ve ended this by now!','He hits like a pavlova!','Mess him up! Respectfully!','Avengers, assemble!'],rei:[['¡Dale, dale, dale!','Go, go, go!'],['¡En el culo!','Right in the ass!'],['¡Patada de Stanton!','Stanton kick!'],['¡Por Puerto Rico! ¡No México!','For Puerto Rico! Not Mexico!'],['¡Juan Pa tiene que ver esto!','Juan Pa needs to see this!'],['¡Esto es mejor que Bad Bunny! Mentira.','This is better than Bad Bunny! I’m lying.'],['¡Pégale como si fuera de Boston!','Hit him like he’s from Boston!']],dou:['Use your core, bro!','That’s how we did it in college ball!','Do it for the pans!','Hair looks great, Brad!','Shh! You’re scaring the warblers!','Attack from above! Like a hawk!','Hit him with the nonstick!','My brothers would’ve won by now!','I’d jump in, but I just did my hair!'],tre:['Get him in the diaper pail!','Finish him! Quietly!','I’ve got ten tokens on Brad!','Win this and you’re a cofounder!','Boxing, but it’s a subscription!','The snake says go left!','Kick softer! Poppy’s down!']}};

// After the fight. The field, the flight, and where they land. The last one in the air is the whole flight.
export const TRIP={
  field:[['b','Okay. Boys trip.'],['rei',['¿De quién es el jet?','Whose jet is this?']],['b','We had some orange money left over.',{t:2.6}]],
  air:[['ban','This is your captain. I live in the park.'],['lac','Is there champagne?',{t:1.9}],['b','There’s oranges.',{t:1.8}],['dou','What’s the bird situation?',{t:2.2}],['tri','My wedding started ten minutes ago.'],['tre','Pitch. Shared parachutes.',{t:2.4}],['lac','Mate, why’s the camera guy taped to the roof?'],['v','I’M THE DRONE SHOT!',{t:2.4}],['ban','We’ve reached cruising altitude. We are now landing.',{t:3.4}]],
  isle:[['rei',['Esto es Staten Island.','This is Staten Island.'],{t:2.6}],['b','It’s an island.',{t:2}],['tre','We took a private jet. From Brooklyn.',{t:2.6}],['b','There was traffic on the bridge.',{t:2.4}],['dou','Gull.',{t:1.9}],['lac','I STARTED here this morning! I ran AWAY from here!'],['ant','My cousin lives here. Nobody tell my cousin.'],['v','Can we land again? I had the lens cap on.'],['b','The ferry home is free.',{t:2.4}]]};
// Small sad things to do on the way: where, the button, what it does. The last one is the end of it. Then: hangs his head, a special effect, how often Watch it presses the button, and whose it is.
export const SPOTS=[
  [4.6,'Stretch',['You pulled something.','You pulled the other one.'],1],
  [43.8,'Check the mail',['A letter for you: “Keens Steakhouse. Tonight, 7 PM. Your table is confirmed.”','“P.S. Ryan is not on the reservation.”'],0,0,1],
  [61.2,['Feel something','Feel something else','Really feel something'],['Nothing happened.','Something happened. It was hunger.',''],1,'feel',3]];
export const POSTURE=['He’s got posture for radio.','Does anyone have a paper bag I can borrow?','I brought you one, bro.'];
// Trevor on his bench, next to that button: what he says when you walk up to it, and when it finally works. On him. Then Doug
export const FEELS=['I just want to feel something, man.','Guys. I’m feeling something. I want to share it with you.','Haha, nah. Not here.'];
// the camera man's super move in the last fight: his joke, and then nothing
export const MIC='Super move: hand him the mic',MINUTE=['What’s the difference between Mexicans and Puerto Ricans?','Me either.'];
// when he goes down
export const FELL=['−3 oranges. −1 dignity.','You fell. The grass was expecting you.','−1 dignity. Balance: 0.','You fell again. This is your process.'];
// what they say when you kick them, in turn. uno: Rei counts, Brad is the ball. zzz: Trevor doesn't wake up
export const KICKED={
  ant:['I catch everything, bello. Feelings, too.','Nice shoe. Terrible kick.','Again? Buy me dinner first.'],
  lac:['Forty-two K today and THIS is how I go?','My legs were already dead, mate!','You kicked a man with no legs left!'],
  rei:[['Eso fue por Juan Pa.','That was for Juan Pa.'],['Pesas más que la bola.','You’re heavier than the ball.'],['Tres. Récord personal.','Three. Personal best.']],uno:['uno','dos','tres'],
  ban:['You picked sad.','That tuned it. Thanks.','I used to be in a band with a guy like you.'],
  dou:['Stainless.','Lifetime warranty.','Your foot’s nonstick now.'],
  tre:['That was HR.','She’s also legal.','Put it in an email.'],zzz:'Zzz…',
  tri:['You’re out.','Not the face. I’m getting married.','Fred saw that.'],
  ryan:'Oh. So it’s not just me.'};
