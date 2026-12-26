// Every element: its family, words, three own sliders, how it starts, and where it fits.
// start: palette index, mode, [three sliders], then anything that differs from the shared defaults.
const FAMILIES=['Sky and sea','Worlds','Instruments','Cloth and pearls','Ground','Film']
const ELEMENTS=[
{id:'horizon',f:0,name:'Horizon',from:'Atlas cover, original picture',text:'The edge of the world from above. Clouds catch coral light where the sun comes up.',fits:'Hero or closing picture. Keep words in the dark sky.',k:['Curve','Cloud','Sunrise'],s:[0,'night',[.42,.62,.72]]},
{id:'seam',f:0,name:'Two skies',from:'After Sleep, the whole world',text:'One horizon with two hours. The sky above has one, and the water keeps the other.',fits:'Before and after, or intent and outcome.',k:['Horizon','Waves','Sun height'],s:[8,'day',[.5,.45,.42]]},
{id:'moonwater',f:0,name:'Moon water',from:'After Sleep at night',text:'A moon, its road on the sea, and glitter that opens and closes.',fits:'Night hero, sign-in or waiting screen.',k:['Waves','Glitter','Moon height'],s:[6,'night',[.35,.6,.6]]},
{id:'haze',f:0,name:'Haze',from:'Atlas cover sky',text:'Color alone, folding slowly with grain in it.',fits:'Behind a statement, a card or a long text.',k:['Bands','Fold','Coral'],s:[1,'day',[.42,.62,.6]]},
{id:'planet',f:1,name:'Pearl planet',from:'Atlas cover',text:'The cover’s planet, with its beaded ring and travelling pearls.',fits:'Hero. It leaves the left side quiet for a headline.',k:['Lustre','Ground','Ring'],s:[0,'day',[.62,.8,.58]]},
{id:'tidepearl',f:1,name:'Tide pearl',from:'The Waiting Room',text:'A pearl the size of a sunrise, half in the water that repeats it.',fits:'Closing picture, or a settled result.',k:['Tide','Lustre','Waves'],s:[8,'day',[.42,.62,.4]]},
{id:'drop',f:1,name:'Dewdrop',from:'The Garden',text:'One drop holds the opposite hour, upside down.',fits:'Simulation: a whole outcome inside something small.',k:['Length','Clarity','Swing'],s:[4,'day',[.5,.5,.4]]},
{id:'giant',f:1,name:'Ringed world',from:'The sky of After Sleep',text:'A banded planet with a wide dust ring and its own shadow.',fits:'Night hero or a section about scale.',k:['Tilt','Dust','Lean'],s:[5,'night',[.38,.75,.68]]},
{id:'gate',f:1,name:'Moon gate',from:'The islands',text:'A round door with another hour inside. Its rim is woven like the edge of a banknote.',fits:'Get started, sign in or open the app.',k:['Sun','Weave','Water'],s:[3,'day',[.4,.4,.35]]},
{id:'dial',f:2,name:'Evening dial',from:'The Observatory',text:'An instrument wide enough to hold a sunset. Every division is exact.',fits:'Checks, limits and policy.',k:['Clouds','Threads','Lean'],s:[3,'day',[.5,.5,.22]]},
{id:'armillary',f:2,name:'Armillary',from:'Orbit',text:'Rings turn on their own, and settle into one plane when they agree.',fits:'Routing, simulation, agents at work.',k:['Rings','Weight','Agree'],s:[1,'night',[.45,.45,.1]]},
{id:'guilloche',f:2,name:'Guilloche',from:'Banknote engraving',text:'The curve that protects a banknote, breathing slowly.',fits:'Security, custody and audits.',k:['Petals','Lines','Wave'],s:[0,'night',[.4,.55,.5]]},
{id:'loom',f:2,name:'Loom',from:'The Exchange',text:'Many threads pass through one ring and open again on the other side.',fits:'Many protocols, one runtime.',k:['Threads','Opening','Twist'],s:[5,'day',[.6,.62,.5]]},
{id:'silk',f:3,name:'Silk',from:'Material',text:'Cloth moving under one light. Blue in the folds, blush on the crest.',fits:'Behind a card, or a quiet band between sections.',k:['Folds','Depth','Direction'],s:[0,'day',[.62,.55,.32]]},
{id:'lace',f:3,name:'Lace',from:'Material',text:'The wreath from the Atlas, with a second edge, picot pearls and a flower inside.',fits:'Small card picture or a section opener.',k:['Petals','Threads','Twist'],s:[0,'night',[.5,.6,.42]]},
{id:'strands',f:3,name:'Pearl strands',from:'The cuffs in the original picture',text:'Strings of pearls hang from above and sway.',fits:'Top edge of a section, over any words.',k:['Strands','Length','Sway'],s:[7,'day',[.45,.5,.4]]},
{id:'veil',f:3,name:'Veil',from:'The Cathedral',text:'Two curtains part, and the result is visible before you agree to it.',fits:'Permission and review.',k:['Open','Cover','Pleats'],s:[7,'day',[.45,.55,.45]]},
{id:'contours',f:4,name:'Contours',from:'The land of After Sleep',text:'Hills drawn by their own height lines. Pulses run along them at night.',fits:'Developers, documentation, long sections.',k:['Height','Lines','Pulse'],s:[0,'night',[.5,.5,.6]]},
{id:'ripple',f:4,name:'Ripple',from:'The Pool',text:'One coral point touches the water, and the answer travels outward.',fits:'Sending, or a small moment beside a button.',k:['Rings','Strength','Angle'],s:[6,'day',[.4,.5,.6]]},
{id:'keys',f:4,name:'Key wave',from:'The Terminal, original picture',text:'The keyboard becomes a sea. One key is coral.',fits:'Hero, or anything about typing an intent.',k:['Keys','Wave','Direction'],s:[1,'day',[.45,.5,.62]]},
{id:'film',f:5,name:'Film',from:'The Archive',text:'Frames of the same sea at different hours, passing like film.',fits:'Gallery band, history or a list of apps.',k:['Rows','Curve','Lean'],s:[2,'night',[.4,.45,.62]]},
{id:'scene',f:5,name:'Game still',from:'After Sleep, eight shores',text:'A still from the game, with day above the seam and night below it. Move the seam to change the hour.',fits:'Any large picture. Pick a shore below.',k:['Night','Color','Tint'],s:[3,'day',[.36,.5,.0]]},
]
const SHORES=['terminal','archive','observatory','garden','exchange','pool','cathedral','waiting-room']
const SHARED={size:1,x:0,y:0,speed:1,light:.36,grain:.5,glow:.6}
