// 박스오피스 차트 그리기 함수. 브라우저(about:blank 탭) 안에서 실행한다.
// 사용: const out = await tab.evaluate(`(${fnSource})(${JSON.stringify(DATA)}, "table")`); // dataURL(PNG) -> fs.writeFile(Buffer.from(out.split(',')[1],'base64'))
// which: 'table'(주간 TOP10 성적표) | 'daily'(일별 관객수 추이) | 'rank'(일별 박스오피스 TOP10)
// DATA = {
//   rows:[{rank,name,short,open,aud,prev,cum,daily[7],kind:'old'|'new'|'re'} x10],   // short: 표/그래프용 짧은 이름
//   byDay:[[{n:영화명,s:짧은이름(rank 표용, 9자 안팎),a:관객,k:'old'|'new'|'re'} x10] x7],
//   dayTot:[7], days:['수 12/2',...], weekend:[2,4] /* 금~일 index */, range:'2026.12.02(수) ~ 12.08(화)', tot:{w:이번주합,p:전주합},
//   hlColors:{영화명:색} /* 1위와 신작 강조색 */, lineColors:{영화명:색} /* TOP10 전체 선 색 */,
//   peaks:[{name,i,text,dx?,dy?,a?}] /* 일별 그래프 강조 라벨(선택) */
// }
// kind: new=이번 주 개봉 신작, re=재개봉(원 개봉 1년 이상 전 또는 특별판), old=기존작. 신작/재개봉은 전주 대비를 표시하지 않는다.
module.exports = (D, which)=>{
  const FONT='"Malgun Gothic","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  const C={ink:'#212529',mute:'#868e96',line:'#e9ecef',neg:'#e03131',pos:'#2f9e44'};
  const LC=D.lineColors, HC=D.hlColors; // LC: 영화명->선 색(모든 TOP10), HC: 강조 영화명->색(1위/신작)
  const colOf=r=>HC[r.name]||(r.kind==='re'?'#ced4da':'#adb5bd');
  const f=n=>n.toLocaleString('ko-KR');
  function mk(w,h){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textBaseline='middle';return {c,x,w,h};}
  function T(x,s,px,py,o={}){x.font=(o.b?'700':'400')+' '+(o.s||13)+'px '+FONT;x.fillStyle=o.c||C.ink;x.textAlign=o.a||'left';x.fillText(s,px,py);}
  function rr(x,px,py,w,h,r,fill,stroke){x.beginPath();x.roundRect(px,py,w,h,r);if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.stroke();}}
  function badge(x,txt,px,py,col){x.font='700 11px '+FONT;const w=x.measureText(txt).width+12;rr(x,px,py-9,w,18,9,col);T(x,txt,px+6,py+0.5,{s:11,b:1,c:'#fff'});return w;}
  function fit(x,s,maxw,px,b){px=px||13;x.font=(b?'700':'400')+' '+px+'px '+FONT;if(x.measureText(s).width<=maxw)return s;while(s.length>1&&x.measureText(s+'…').width>maxw)s=s.slice(0,-1);return s+'…';}
  function head(x,title,sub){T(x,title,32,34,{s:22,b:1});T(x,sub,32,62,{s:13,c:C.mute});}
  function foot(x,h){T(x,'출처: 영화진흥위원회 KOBIS 일별 박스오피스 (수~화 7일 합산)',32,h-18,{s:11,c:C.mute});}
  const R=D.rows, wk=D.weekend; // wk=[시작idx,끝idx] 금~일
  function nice(v){const p=Math.pow(10,Math.floor(Math.log10(v)));const m=v/p;const n=m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10;return n*p;}
  if(which==='daily'){
    const W=1000,H=840,{c,x}=mk(W,H);head(x,'일별 관객수 추이 · 수~화','상단: 1~5위 / 하단: 6~10위 (축 단위가 다릅니다) · 회색 띠는 금~일 주말');
    const L=64,Rt=W-230;
    function panel(y0,h,items,ttl){
      const mx=Math.max(...items.flatMap(r=>r.daily));const step=nice(mx/4);const ymax=Math.ceil(mx*1.08/step)*step;const ticks=[];for(let t=0;t<=ymax+1;t+=step)ticks.push(t);
      const px=i=>L+(Rt-L)*i/6, py=v=>y0+h-(v/ymax)*h;
      T(x,ttl,32,y0-18,{s:13,b:1,c:C.mute});
      x.fillStyle='#f8f9fa';x.fillRect(px(wk[0])-24,y0,px(wk[1])-px(wk[0])+48,h);
      ticks.forEach(t=>{x.strokeStyle=C.line;x.lineWidth=1;x.beginPath();x.moveTo(L-8,py(t));x.lineTo(Rt+8,py(t));x.stroke();T(x,f(t),L-14,py(t),{s:11,c:C.mute,a:'right'});});
      D.days.forEach((d,i)=>T(x,d,px(i),y0+h+18,{s:12,c:C.mute,a:'center'}));
      items.slice().reverse().forEach(r=>{const hi=r.kind==='new'||r.rank===1;const col=LC[r.name];x.strokeStyle=col;x.lineWidth=hi?3.4:2;x.lineJoin='round';x.beginPath();r.daily.forEach((v,i)=>{i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v));});x.stroke();
        r.daily.forEach((v,i)=>{x.fillStyle='#fff';x.beginPath();x.arc(px(i),py(v),hi?3.8:2.8,0,7);x.fill();x.strokeStyle=col;x.lineWidth=1.6;x.stroke();});});
      const labels=items.map(r=>({r,y:py(r.daily[6])})).sort((a,b)=>a.y-b.y);
      for(let i=1;i<labels.length;i++)if(labels[i].y-labels[i-1].y<16)labels[i].y=labels[i-1].y+16;
      const lim=y0+h-2;if(labels[labels.length-1].y>lim){labels[labels.length-1].y=lim;for(let i=labels.length-2;i>=0;i--)if(labels[i+1].y-labels[i].y<16)labels[i].y=labels[i+1].y-16;}
      labels.forEach(l=>{const r=l.r;x.strokeStyle=LC[r.name];x.lineWidth=2;x.beginPath();x.moveTo(Rt+14,l.y);x.lineTo(Rt+26,l.y);x.stroke();T(x,fit(x,r.short,170,12,true),Rt+32,l.y,{s:12,b:1,c:r.kind==='new'||r.rank===1?LC[r.name]:'#495057'});});
      return {px,py};
    }
    const A=R.slice(0,5),B=R.slice(5);
    const pa=panel(110,300,A,'1~5위 관객수(명)');
    const pb=panel(500,250,B,'6~10위 관객수(명)');
    (D.peaks||[]).forEach(p=>{const r=R.find(a=>a.name===p.name);const pn=R.indexOf(r)<5?pa:pb;const v=r.daily[p.i];T(x,p.text||f(v),pn.px(p.i)+(p.dx||0),pn.py(v)+(p.dy===undefined?-15:p.dy),{s:11,b:1,c:LC[r.name],a:p.a||'center'});});
    foot(x,H);return c.toDataURL('image/png');
  }
  if(which==='rank'){
    const W=1000,H=700,{c,x}=mk(W,H);head(x,'일별 박스오피스 TOP10 · 수~화','KOBIS 일별 관객수 기준 순위 · 색 칸은 이번 주 개봉 신작, "재"는 재개봉작');
    const L=48,cw=(W-L-24)/7,y0=96,rh=48;
    D.days.forEach((d,i)=>{const cx=L+cw*i;x.fillStyle=i>=wk[0]&&i<=wk[1]?'#f1f3f5':'#f8f9fa';x.fillRect(cx+2,y0,cw-4,46);T(x,d,cx+cw/2,y0+14,{s:13,b:1,a:'center'});T(x,'전체 '+f(D.dayTot[i]),cx+cw/2,y0+33,{s:11,c:C.mute,a:'center'});});
    for(let k=0;k<10;k++){const y=y0+54+k*rh;T(x,String(k+1),L-14,y+rh/2-3,{s:15,b:1,c:k<3?C.ink:C.mute,a:'center'});
      D.byDay.forEach((day,i)=>{const e=day[k],cx=L+cw*i;const col=HC[e.n];
        const isNew=e.k==='new',isRe=e.k==='re';
        rr(x,cx+3,y+2,cw-6,rh-6,7,isNew?(col+'22'):(col?(col+'16'):'#fff'),isNew?col:C.line);
        T(x,fit(x,e.s,cw-14,12,true),cx+9,y+17,{s:12,b:1,c:col||C.ink});
        T(x,f(e.a)+'명'+(isRe?'  재':''),cx+9,y+34,{s:11,c:C.mute});});}
    foot(x,H);return c.toDataURL('image/png');
  }
  if(which==='table'){
    const W=1000,H=640,{c,x}=mk(W,H);head(x,'주간 TOP10 성적표',D.range+' · 전체 관객 '+f(D.tot.w)+'명 (전주 대비 '+((D.tot.w/D.tot.p-1)*100>=0?'+':'')+((D.tot.w/D.tot.p-1)*100).toFixed(1)+'%)');
    const cols=[['순위',44,'c'],['영화',290,'l'],['개봉일',130,'c'],['주간 관객',140,'r'],['전주 대비',130,'r'],['누적 관객',140,'r']];
    let cx=32;const xs=cols.map(cc=>{const v=cx;cx+=cc[1]+10;return v;});
    x.fillStyle='#f8f9fa';x.fillRect(24,84,W-48,34);
    cols.forEach((cc,i)=>{const px=cc[2]==='r'?xs[i]+cc[1]:cc[2]==='c'?xs[i]+cc[1]/2:xs[i];T(x,cc[0],px,101,{s:12,b:1,c:C.mute,a:cc[2]==='r'?'right':cc[2]==='c'?'center':'left'});});
    R.forEach((r,i)=>{const y=142+i*45;x.strokeStyle=C.line;x.beginPath();x.moveTo(24,y+22);x.lineTo(W-24,y+22);x.stroke();
      if(r.kind==='new'){x.fillStyle=(colOf(r))+'14';x.fillRect(24,y-22,W-48,44);}
      T(x,String(r.rank),xs[0]+22,y,{s:15,b:1,a:'center'});
      const nm=fit(x,r.short,r.kind==='old'?290:230,14,true);T(x,nm,xs[1],y,{s:14,b:1});x.font='700 14px '+FONT;const tw=x.measureText(nm).width;
      if(r.kind==='new')badge(x,'NEW',xs[1]+tw+8,y,'#e8590c');if(r.kind==='re')badge(x,'재개봉',xs[1]+tw+8,y,'#868e96');
      T(x,r.open,xs[2]+65,y,{s:12,c:C.mute,a:'center'});T(x,f(r.aud),xs[3]+140,y,{s:14,b:1,a:'right'});
      let wow='',col=C.mute;if(r.kind==='old'){const p=(r.aud/r.prev-1)*100;wow=(p>=0?'+':'')+p.toFixed(1)+'%';col=p>=0?C.pos:C.neg;}else{wow=r.kind==='new'?'신작':'재개봉';}
      T(x,wow,xs[4]+130,y,{s:14,b:1,c:col,a:'right'});T(x,f(r.cum),xs[5]+140,y,{s:14,a:'right'});});
    foot(x,H);return c.toDataURL('image/png');
  }
};
