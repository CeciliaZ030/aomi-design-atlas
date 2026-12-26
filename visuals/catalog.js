// Every element: its family, words, three own sliders, how it starts, and where it fits.
// s holds the start: palette index, mode, [three sliders], then anything that differs from the shared defaults.
const FAMILIES=['Bodies','Lines']
const ELEMENTS=[
{id:'chrome',f:0,name:'Chrome',from:'Atlas, Material',text:'A landscape reduced to a circle and one bright line. The horizon rises and tilts slowly.',fits:'Hero or closing picture.',k:['Horizon','Tilt','Curve'],s:[0,'day',[.60,.5,.5]]},
{id:'pearl',f:0,name:'Pearl',from:'Atlas, Material and Geometry',text:'The original pearl. Its colors drift like oil on water.',fits:'One point of focus. Use it once on a page.',k:['Rings','Distance','Drift'],s:[0,'night',[.5,.42,.4]]},
{id:'planet',f:0,name:'Pearl planet',from:'Atlas cover',text:'The original pearl inside one ring of threads and one row of beads.',fits:'Hero. It leaves the left side quiet for a headline.',k:['Drift','Ground','Threads'],s:[0,'day',[.4,.8,.45]]},
{id:'tidepearl',f:0,name:'Tide pearl',from:'After Sleep',text:'A pearl the size of a sunrise, half in the water that repeats it.',fits:'Closing picture, or intent above and outcome below.',k:['Tide','Drift','Waves'],s:[8,'day',[.42,.4,.3]]},
{id:'drop',f:0,name:'Dewdrop',from:'After Sleep',text:'One drop holds the opposite hour, upside down.',fits:'A whole outcome inside something small.',k:['Length','Clarity','Swing'],s:[4,'day',[.5,.5,.4]]},
{id:'giant',f:0,name:'Ringed world',from:'After Sleep',text:'A banded planet with a wide ring and its own shadow.',fits:'Night hero, or a section about scale.',k:['Tilt','Dust','Lean'],s:[5,'night',[.38,.75,.68]]},
{id:'wave',f:1,name:'Wave',from:'Atlas, Geometry: Thread',text:'One curve repeated with a small shift, between two pearls.',fits:'From intent to result. It can be as wide as the page.',k:['Lines','Swing','Fan'],s:[0,'day',[.42,.46,.42]]},
{id:'infinity',f:1,name:'Infinity',from:'New, from Thread',text:'A woven ribbon closed into a loop. One pearl travels along it.',fits:'Agents that keep running.',k:['Threads','Width','Lean'],s:[0,'day',[.4,.4,.5]]},
{id:'sphere',f:1,name:'Sphere',from:'New, from Veil',text:'One circle, leaned both ways and copied round. It opens into a ring and closes again.',fits:'Limits and protection.',k:['Circles','Opening','Lean'],s:[0,'night',[.5,.5,.5]]},
{id:'turning',f:1,name:'Turning circles',from:'New, from Orbit',text:'Circles inside circles. Each one turns a moment after the one outside it.',fits:'One request moving through many steps.',k:['Circles','Delay','Swing'],s:[0,'day',[.5,.5,.5]]},
{id:'crossed',f:1,name:'Crossed waves',from:'New, from Thread',text:'One wave across and one down. The line closes on itself.',fits:'A wide section, or a large quiet picture.',k:['Lines','Spread','Depth'],s:[0,'night',[.5,.5,.5]]},
{id:'agree',f:1,name:'Agreement',from:'New, from Glass',text:'Every disc drifts on its own path. A pearl shows only where all of them overlap.',fits:'Hero or closing picture. Many parts, one clear result.',k:['Discs','Drift','Size'],s:[0,'night',[.5,.5,.5]]},
{id:'point',f:1,name:'Shared point',from:'New, from Glass',text:'Every circle passes through the same pearl. That rule draws the whole shape.',fits:'Large and alone.',k:['Circles','Place','Size'],s:[0,'day',[.5,.5,.5]]},
{id:'orbit',f:1,name:'Orbit',from:'Atlas, Geometry',text:'Thin rings around a pearl, slowly coming into line.',fits:'Several parts working on one goal.',k:['Rings','Round','Agree'],s:[0,'day',[.34,1,.35]]},
{id:'ripple',f:1,name:'Ripple',from:'Atlas, Geometry',text:'Even rings leave one coral point and fade.',fits:'Sending, or a small moment beside a button.',k:['Rings','Reach','Angle'],s:[0,'night',[.5,.45,.68]]},
{id:'glass',f:1,name:'Glass',from:'Atlas, Material',text:'Clear discs with one fine edge slide over each other. Where they meet, the light grows.',fits:'Behind a card, or a quiet section.',k:['Discs','Slide','Light'],s:[0,'day',[.4,.35,.35]]},
]
const SHARED={size:1,x:0,y:0,speed:1,light:.344,grain:.5,glow:.6}
