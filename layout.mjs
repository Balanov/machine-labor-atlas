// Version hubs stay put when the evidence filter is changed. Points use a
// deterministic sunflower packing, with clearance for labels and hit targets.
export function layout(ids,counts,small){
 const extra=ids.some(x=>x>=10)||ids.length>10;
 const cols=Math.ceil(Math.sqrt(ids.length*(small?1:2))),lines=Math.ceil(ids.length/cols);
 const positions=small?[[92,89],[95,427],[427,430],[424,88],[249,78],[450,260],[88,252],[260,438],[253,251],[361,195]]:[[108,128],[443,317],[710,135],[442,107],[264,97],[702,311],[127,300],[570,251],[289,279],[579,82]];
 const len=ids.length,auto=extra&&len>4,w=auto?cols*185:(small?540:822),h=auto?lines*180:(small?535:402),used=[];
 const scale=len===1?1.87:len===2?1.41:len<=4?(small?1.28:1.1):1;
 const clusters=ids.map((index,i)=>{
  let [x,y]=auto?[(i%cols+.5)*185,(Math.floor(i/cols)+.5)*180]:(positions[index]||[0,0]);
  if(len===1){x=w/2;y=h/2}
  else if(len===2){x=w*(.28+i*.44);y=h*(.43+i*.14)}
  else if(len<=4){x=w*(i%2?.69:.31);y=h*(i<2?.26:.74);if(i===2&&len===3)x=w*.5}
  return {x,y,index,points:[]};
 });
 for(const [i,c] of clusters.entries())for(let j=0;j<counts[i];j++){
  const radius=scale*(32+Math.sqrt((j+.3)/counts[i])*43+6*Math.sin(j*4+c.index));
  for(let turn=0;turn<240;turn++){
   const phi=j*2.39996323+c.index*.805+turn*.4547;
   const d=radius+(turn%9-4)*(turn?2:0)+Math.floor(turn/18)*4;
   const x=Math.round(c.x+Math.cos(phi)*d),y=Math.round(c.y+Math.sin(phi)*d*.92);
   if(x<10||x>w-10||y<10||y>h-10)continue;
   if(clusters.some(g=>Math.abs(g.x-x)<51&&Math.abs(g.y-y)<30))continue;
   if(used.some(([a,b])=>(x-a)**2+(y-b)**2<15**2))continue;
   c.points.push([x,y]);used.push([x,y]);break;
  }
 }
 return {w,h,scale,clusters};
}
