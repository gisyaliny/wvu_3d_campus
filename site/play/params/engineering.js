// Engineering PRT frame (+X campus side, +Z toward Walnut), metres.
// Roof profile from 1,426 englink12 returns. Deck grade and supports estimated.
export const link={
 id:'way_1293330599',z:24.74,top:x=>341.9282+.058119*x,
 start:15.95,end:35.9,width:4.62,deck:x=>339.48+.0235*Math.max(0,x-15.95),
 piers:[18.7,24.6],bank:27.2,landing:339.96
};
const yaw=2.2380081,c=Math.cos(yaw),s=Math.sin(yaw);
const point=(u,v)=>[-1561.203+c*u-s*v,-1309.567+s*u+c*v];
const [x,z]=point(38.1,link.z);
export const campusDoor={x,z,yaw:yaw+Math.PI/2};
const turn=link.z-1.25-10,arc=1.25*Math.PI/2;
export const campusSpan=turn+arc+35.14-9.404;
export function campusWalk(d,reverse=false){
 const t=reverse?campusSpan-d:d;
 const a=Math.max(0,Math.min(Math.PI/2,(t-turn)/1.25));
 const u=8.154+1.25*(1-Math.cos(a))+Math.max(0,t-turn-arc);
 const v=10+Math.min(t,turn)+1.25*Math.sin(a);
 const [x,z]=point(u,v);
 return {x,y:link.deck(u),z,yaw:yaw+Math.PI-a+(reverse?Math.PI:0)};
}
export function fitCampusLink({x0,z0,terrain:{cols,heights}},blocks){
 const rect=(a,b,v,w)=>blocks.push({ring:[[a,v],[b,v],[b,w],[a,w]].map(([u,v])=>point(u,v))});
 for(const u of link.piers)for(const side of [-1,1]){
   const v=link.z+side*1.78;
   rect(u-.24,u+.24,v-.24,v+.24);
 }
 rect(link.bank,link.end,22.49,26.99);
 // The surveyed bank reaches a level landing beyond x=36.
 for(let i=Math.floor((x-x0)/4)-4;i<=Math.ceil((x-x0)/4)+4;i++)
 for(let j=Math.floor((z-z0)/4)-4;j<=Math.ceil((z-z0)/4)+4;j++){
   const dx=x0+4*i-x,dz=z0+4*j-z,u=c*dx+s*dz,v=c*dz-s*dx;
   const f=Math.max(0,Math.min(1,(9-Math.abs(u))/6,(8-Math.abs(v))/5));
   const k=i+j*cols;
   heights[k]+=f*(link.landing-.24*Math.max(0,-u-3)-heights[k]);
 }
}

// Photo-derived counts and proportions. Lighting, recesses and frames estimated.
export const lobbyDetails={
 canopyLights:3,divider:[.312,.71],bandHeight:.46,doorWidth:3.905,
 fixtures:[[-.75,.81],[-.39,.63],[0,.96],[.45,.75],[.79,.55]],
};
export const science={cap:344.25,soffit:343.30,rail:.792,panels:6};
