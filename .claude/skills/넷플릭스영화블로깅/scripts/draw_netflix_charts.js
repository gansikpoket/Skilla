module.exports = (D, which)=>{
  const FONT='"Malgun Gothic","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  const C={ink:'#212529',mute:'#868e96',line:'#e9ecef',neg:'#e03131',pos:'#2f9e44',acc:'#e50914'};
  const f=n=>n.toLocaleString('ko-KR');
  const mm=n=>(n/10000).toLocaleString('ko-KR',{maximumFractionDigits:0})+'만';
  function mk(w,h){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textBaseline='middle';return {c,x,w,h};}
  function T(x,s,px,py,o={}){x.font=(o.b?'700':'400')+' '+(o.s||13)+'px '+FONT;x.fillStyle=o.c||C.ink;x.textAlign=o.a||'left';x.fillText(s,px,py);}
  function rr(x,px,py,w,h,r,fill,stroke){x.beginPath();x.roundRect(px,py,w,h,r);if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.stroke();}}
  function badge(x,txt,px,py,col){x.font='700 11px '+FONT;const w=x.measureText(txt).width+12;rr(x,px,py-9,w,18,9,col);T(x,txt,px+6,py+0.5,{s:11,b:1,c:'#fff'});return w;}
  function fit(x,s,maxw,px,b){px=px||13;x.font=(b?'700':'400')+' '+px+'px '+FONT;if(x.measureText(s).width<=maxw)return s;while(s.length>1&&x.measureText(s+'…').width>maxw)s=s.slice(0,-1);return s+'…';}
  function head(x,title,sub){T(x,title,32,34,{s:22,b:1});T(x,sub,32,62,{s:13,c:C.mute});}
  function foot(x,h){T(x,'출처: Netflix Tudum Top 10 (글로벌, 주간 11/30~12/6, 시청수 = 시청시간 / 러닝타임)',32,h-18,{s:11,c:C.mute});}
  const pct=(a,b)=>((a/b-1)*100);
  if(which==='table'){
    // D.groups: [{title, rows:[{rank,short,kind,weeks,views,prev,hours,runtime}]}] (2 groups)
    const W=1000,rowH=36,gap=34,H=100+D.groups.length*(54+10*rowH+gap)+20;const {c,x}=mk(W,H);head(x,D.title,D.sub);
    let y0=92;
    D.groups.forEach(g=>{
      T(x,g.title,32,y0+8,{s:16,b:1,c:C.acc});
      const cols=[['순위',44,'c'],['작품',330,'l'],['주차',60,'c'],['주간 시청수',130,'r'],['전주 대비',120,'r'],['시청시간(시간)',150,'r']];
      let cx=32;const xs=cols.map(cc=>{const v=cx;cx+=cc[1]+10;return v;});
      const yh=y0+42;x.fillStyle='#f8f9fa';x.fillRect(24,yh-14,W-48,28);
      cols.forEach((cc,i)=>{const px=cc[2]==='r'?xs[i]+cc[1]:cc[2]==='c'?xs[i]+cc[1]/2:xs[i];T(x,cc[0],px,yh,{s:12,b:1,c:C.mute,a:cc[2]==='r'?'right':cc[2]==='c'?'center':'left'});});
      g.rows.forEach((r,i)=>{const y=yh+30+i*rowH;x.strokeStyle=C.line;x.beginPath();x.moveTo(24,y+rowH/2);x.lineTo(W-24,y+rowH/2);x.stroke();
        if(r.kind==='new'){x.fillStyle='#e5091412';x.fillRect(24,y-rowH/2,W-48,rowH);}
        T(x,String(r.rank),xs[0]+22,y,{s:15,b:1,a:'center'});
        const nm=fit(x,r.short,r.kind==='old'?330:250,14,true);T(x,nm,xs[1],y,{s:14,b:1});x.font='700 14px '+FONT;const tw=x.measureText(nm).width;
        if(r.kind==='new')badge(x,'NEW',xs[1]+tw+8,y,'#e8590c');if(r.kind==='re')badge(x,'재진입',xs[1]+tw+8,y,'#868e96');
        T(x,String(r.weeks),xs[2]+30,y,{s:13,c:C.mute,a:'center'});
        T(x,f(r.views),xs[3]+130,y,{s:14,b:1,a:'right'});
        let wow='',col=C.mute;if(r.kind==='old'){const p=pct(r.views,r.prev);wow=(p>=0?'+':'')+p.toFixed(1)+'%';col=p>=0?C.pos:C.neg;}else wow=r.kind==='new'?'신작':'재진입';
        T(x,wow,xs[4]+120,y,{s:14,b:1,c:col,a:'right'});T(x,f(r.hours),xs[5]+150,y,{s:14,a:'right'});});
      y0+=54+10*rowH+gap+6;
    });
    foot(x,H);return c.toDataURL('image/png');
  }
  if(which==='info'){
    // D.rows:[{rank,short,kind,country,genre,runtime,open}]
    const W=1000,rowH=34,H=130+D.rows.length*rowH+60;const {c,x}=mk(W,H);head(x,D.title,D.sub);
    const cols=[['순위',40,'c'],['작품',250,'l'],['국가/언어',170,'l'],['장르',270,'l'],['러닝타임',80,'r'],['공개(넷플릭스)',110,'c']];
    let cx=28;const xs=cols.map(cc=>{const v=cx;cx+=cc[1]+8;return v;});
    x.fillStyle='#f8f9fa';x.fillRect(20,84,W-40,28);
    cols.forEach((cc,i)=>{const px=cc[2]==='r'?xs[i]+cc[1]:cc[2]==='c'?xs[i]+cc[1]/2:xs[i];T(x,cc[0],px,98,{s:12,b:1,c:C.mute,a:cc[2]==='r'?'right':cc[2]==='c'?'center':'left'});});
    D.rows.forEach((r,i)=>{const y=130+i*rowH+8;x.strokeStyle=C.line;x.beginPath();x.moveTo(20,y+rowH/2);x.lineTo(W-20,y+rowH/2);x.stroke();
      if(r.sep){x.fillStyle='#fff5f5';x.fillRect(20,y-rowH/2,W-40,rowH);T(x,r.sep,xs[0],y,{s:13,b:1,c:C.acc});return;}
      T(x,String(r.rank),xs[0]+20,y,{s:14,b:1,a:'center'});
      const nm=fit(x,r.short,r.kind==='new'?190:250,13,true);T(x,nm,xs[1],y,{s:13,b:1});x.font='700 13px '+FONT;const tw=x.measureText(nm).width;
      if(r.kind==='new')badge(x,'NEW',xs[1]+tw+6,y,'#e8590c');
      T(x,fit(x,r.country,cols[2][1],12),xs[2],y,{s:12,c:'#495057'});T(x,fit(x,r.genre,cols[3][1],12),xs[3],y,{s:12,c:'#495057'});
      T(x,r.runtime,xs[4]+80,y,{s:12,a:'right'});T(x,r.open,xs[5]+55,y,{s:12,c:C.mute,a:'center'});});
    T(x,'출처: Netflix Tudum, 넷플릭스 작품 소개 (공개일은 넷플릭스 기준, 일부 지역별로 다를 수 있음)',32,H-18,{s:11,c:C.mute});
    return c.toDataURL('image/png');
  }
  if(which==='bars'){
    // D.panels: 4 lists {title, rows:[{rank,short,views,prev(or null),kind}], total:{w,p}}
    const W=1000,stack=!!D.stack,H=stack?(D.panels.length*580+150):1260,{c,x}=mk(W,H);head(x,D.title,D.sub);
    const pw=stack?(W-64):(W-64-24), ph=540;
    D.panels.forEach((g,pi)=>{
      const ox=stack?32:32+(pi%2)*(pw+24), oy=stack?(92+pi*(ph+40)):(92+Math.floor(pi/2)*(ph+40));
      T(x,g.title,ox,oy,{s:15,b:1,c:C.acc});
      T(x,'TOP10 합계 '+mm(g.total.w)+' (전주 '+mm(g.total.p)+', '+(pct(g.total.w,g.total.p)>=0?'+':'')+pct(g.total.w,g.total.p).toFixed(1)+'%)',ox,oy+20,{s:11,c:C.mute});
      const mx=Math.max(...g.rows.map(r=>Math.max(r.views,r.prev||0)));
      const L=ox+(stack?260:170), R=ox+pw-8, bw=R-L-(stack?140:118), rh=(ph-60)/10;
      g.rows.forEach((r,i)=>{const y=oy+50+i*rh;
        T(x,r.rank+' '+fit(x,r.short,stack?245:160,12,true),ox,y+rh/2-8,{s:12,b:1});
        const bh=11;
        if(r.prev){x.fillStyle='#ced4da';x.fillRect(L,y+rh/2-bh-1,bw*r.prev/mx,bh);T(x,mm(r.prev),L+bw*r.prev/mx+4,y+rh/2-bh/2-1,{s:10,c:C.mute});}
        else {T(x,'전주 TOP10 밖',L+2,y+rh/2-bh/2-1,{s:10,c:'#adb5bd'});}
        x.fillStyle=r.kind==='new'?'#e8590c':(r.rank===1?'#e50914':'#495057');x.fillRect(L,y+rh/2+1,bw*r.views/mx,bh);
        T(x,mm(r.views)+(r.prev?'  ('+(pct(r.views,r.prev)>=0?'+':'')+pct(r.views,r.prev).toFixed(0)+'%)':r.kind==='new'?'  NEW':'  재진입'),L+bw*r.views/mx+4,y+rh/2+bh/2+1,{s:10,b:1,c:r.kind==='new'?'#e8590c':r.prev?(r.views>=r.prev?C.pos:C.neg):C.mute});
      });
    });
    x.fillStyle='#ced4da';x.fillRect(32,H-46,14,10);T(x,'전주',52,H-41,{s:11,c:C.mute});x.fillStyle='#495057';x.fillRect(96,H-46,14,10);T(x,'이번 주',116,H-41,{s:11,c:C.mute});x.fillStyle='#e8590c';x.fillRect(180,H-46,14,10);T(x,'이번 주 신작',200,H-41,{s:11,c:C.mute});
    foot(x,H);return c.toDataURL('image/png');
  }
};
