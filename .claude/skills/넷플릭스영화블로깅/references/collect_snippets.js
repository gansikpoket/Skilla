// REPL에서 쓰는 수집 코드 조각 (Tudum 표 + 넷플릭스 코리아 페이지)
// 1) Tudum: 영어권 영화 https://www.netflix.com/tudum/top10 , 비영어권 영화 https://www.netflix.com/tudum/top10/films-non-english
//    전주는 ?week=YYYY-MM-DD (전주 일요일 날짜, 예: ?week=2026-11-29). 집계는 월~일.
const pg = await openTab('https://www.netflix.com/tudum/top10');
async function readT(){ return await pg.evaluate(()=>{ const t=document.querySelector('table');
  return { week: document.querySelector('[data-uia="top10-filters-week-select-selected"]')?.textContent,
    rows:[...t.querySelectorAll('tr')].slice(1).map(r=>[...r.children].map(c=>c.textContent.trim())) }; }); }
// 행 = ['01제목', 누적주, 시청수, 러닝타임, 시청시간]. 첫 칸이 '순위(2자리)+제목'이므로 /^(\d\d)(.*)$/ 로 분리하고 숫자의 쉼표를 제거한다.
// 전주 TOP10에 없으면 NEW(누적 1주) 또는 재진입(누적 2주 이상)으로 표기한다. 증감률은 전주 TOP10에 있던 작품만 계산한다.
// 같은 표 안의 작품 링크(a[href*="/watch/"])에서 title id를 얻는다. 표의 일부 작품은 링크가 없을 수 있다(그 경우 id 없이 진행).

// 2) 넷플릭스 코리아 작품 페이지 (한국 제목, 등급, 자막, 음성, 소개문, 대표 이미지)
const t = await (await fetch('https://www.netflix.com/kr/title/'+id)).text();
// 한국 제목: <h1>, 등급: "certificationValue":"...", 소개문/이미지: og:description, og:image
// 자막/음성: '음성' '자막' 섹션 텍스트. 주의: 섹션 구분이 뒤섞이므로 화면 해설, [원어] 표기까지 읽고 사람이 판단한다.
//   예) 음성 목록에 '한국어'가 있으면 한국어 더빙, 자막 목록에 '한국어'가 있으면 한국어 자막.
// og:image는 16:9 스틸컷(1280x720)이라 그대로 블로그 이미지로 쓴다. 페이지가 없거나 열리지 않는 작품은 imageSearch로 포스터를 구한다.
const img = (t.match(/property="og:image" content="([^"]*)"/)||[])[1]?.replace(/&amp;/g,'&');
const buf = Buffer.from(await (await fetch(img)).arrayBuffer());   // fs.writeFile로 posters/<키>.jpg 저장
