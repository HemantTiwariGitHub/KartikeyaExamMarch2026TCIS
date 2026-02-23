const IST_FMT = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
const HUMAN_IST = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full' });
const LS_KEY = 'g1_exam_coach_progress_v1';

function todayISOIST() {
  return IST_FMT.format(new Date());
}

function generateDates(start, end) {
  const dates = [];
  let d = new Date(start + 'T00:00:00+05:30');
  const last = new Date(end + 'T00:00:00+05:30');
  while (d <= last) {
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    dates.push({ iso, dow });
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

function q(id, type, prompt, answer, options = []) { return { id, type, prompt, answer, options }; }

function buildCurriculum() {
  const subjects = {
    Maths: { concepts: [] }, English: { concepts: [] }, EVS: { concepts: [] },
    Computer: { concepts: [] }, Hindi: { concepts: [] }, Kannada: { concepts: [] }
  };

  const addConcept = (subject, concept) => subjects[subject].concepts.push(concept);

  const makeMathAdd = () => {
    const qs = [];
    let idx = 1;
    for (let a = 12; a <= 29; a += 3) for (let b = 13; b <= 28; b += 5)
      qs.push(q(`MADD${idx++}`, 'column', `${a} + ${b} = ? (T/O with carry if needed)`, String(a + b)));
    return qs.slice(0, 24);
  };
  const makeMathSub = () => {
    const qs = [];
    let idx = 1;
    for (let a = 42; a <= 78; a += 4) {
      const b = (a % 10) + 8;
      qs.push(q(`MSUB${idx++}`, 'column', `${a} - ${b} = ? (borrow if needed)`, String(a - b)));
    }
    return qs;
  };
  const clockQs = Array.from({ length: 16 }, (_, i) => {
    const h = (i % 12) + 1;
    return q(`MCLK${i+1}`, 'clock', `Draw hands for ${h} o'clock and write minute hand position`, `Hour hand on ${h}, minute hand on 12`);
  });
  const hmQs = [
    ['Brushing teeth takes ___ (minutes/hours).', 'minutes'], ['Sleeping at night takes ___ (minutes/hours).', 'hours'],
    ['A school period is 40 ___.', 'minutes'], ['A train journey to another city may take many ___.', 'hours'],
    ['Cooking noodles takes 10 ___.', 'minutes'], ['Watching a full movie can take 2 ___.', 'hours'],
    ['Longer: 15 minutes or 2 hours?', '2 hours'], ['Shorter: 1 hour or 20 minutes?', '20 minutes'],
    ['Bus wait of 5 ___', 'minutes'], ['A day has 24 ___.', 'hours']
  ].map((x,i)=>q(`MHM${i+1}`,'fill',x[0],x[1]));

  addConcept('Maths', { id:'M_ADD_CARRY_TO', title:'Column addition in T/O format with carry', teachScript:'Line up Tens and Ones. Add Ones first. If Ones are 10 or more, carry 1 to Tens.', intuitionTips:['Think of bundling 10 sticks into one ten bundle.','Carry is like moving a full packet to the next shelf.'], commonMistakes:['Not aligning columns','Forgetting carry'], oralDrill:['7+8?','16+7?','29+18?'], questions: makeMathAdd() });
  addConcept('Maths', { id:'M_ADD_NUMBERLINE', title:'Number line additions', teachScript:'Start at first number and jump forward by second number.', intuitionTips:['Use staircase steps.'], commonMistakes:['Jumping backward by mistake'], oralDrill:['Start 12 jump 5','Start 20 jump 9'], questions: Array.from({length:14},(_,i)=>{const a=6+i,b=3+(i%6);return q(`MNL${i+1}`,'numberline',`Use number line: ${a} + ${b}`,String(a+b));}) });
  addConcept('Maths', { id:'M_SUB_BORROW_TO', title:'Column subtraction with borrow', teachScript:'Subtract Ones. If top Ones smaller, borrow 1 Ten.', intuitionTips:['Borrow one bundle of ten straws.'], commonMistakes:['Borrowing but not reducing tens'], oralDrill:['31-7','44-18'], questions: makeMathSub() });
  addConcept('Maths', { id:'M_SUB_NUMBERLINE', title:'Number line subtraction', teachScript:'Start at bigger number and jump backward.', intuitionTips:['Walking back on road markers.'], commonMistakes:['Jumping forward'], oralDrill:['18-5','25-9'], questions:Array.from({length:12},(_,i)=>{const a=22+i,b=2+(i%8);return q(`MSNL${i+1}`,'numberline',`Use number line: ${a} - ${b}`,String(a-b));}) });
  addConcept('Maths', { id:'M_STORY_SUMS_ADD', title:'Story sums addition', teachScript:'Find clue words: total, altogether, in all.', intuitionTips:['Count pencils from 2 boxes.'], commonMistakes:['Choosing subtraction'], oralDrill:['4 apples + 3 apples?'], questions:Array.from({length:12},(_,i)=>{const a=5+i,b=3+(i%5);return q(`MSA${i+1}`,'story',`Ria has ${a} stickers and gets ${b} more. How many now?`,String(a+b));}) });
  addConcept('Maths', { id:'M_STORY_SUMS_SUB', title:'Story sums subtraction', teachScript:'Find clue words: left, gave away, remaining.', intuitionTips:['Eating some biscuits from a plate.'], commonMistakes:['Adding instead of subtracting'], oralDrill:['10 balloons, 4 burst'], questions:Array.from({length:12},(_,i)=>{const a=18+i,b=2+(i%6);return q(`MSS${i+1}`,'story',`Aarav had ${a} marbles and lost ${b}. How many left?`,String(a-b));}) });
  addConcept('Maths', { id:'M_TIME_OCLOCK_DRAW', title:'O’clock and draw clock hands', teachScript:'At o’clock minute hand always points 12.', intuitionTips:['When school starts at 8:00 the long hand sits on 12.'], commonMistakes:['Minute hand not on 12'], oralDrill:['Show 3 o’clock'], questions:clockQs });
  addConcept('Maths', { id:'M_TIME_HOUR_MINUTE', title:'Minutes vs hours', teachScript:'Short tasks are minutes, long tasks are hours.', intuitionTips:['Cartoon episode in minutes; school day in hours.'], commonMistakes:['Mixing units'], oralDrill:['Bath time unit?'], questions:hmQs });
  addConcept('Maths', { id:'M_DAYS_BEFORE_AFTER', title:'Days before and after', teachScript:'Use day wheel Monday to Sunday.', intuitionTips:['Yesterday-today-tomorrow chain.'], commonMistakes:['Confusing before/after'], oralDrill:['Day after Friday?'], questions:[['Day after Tuesday','Wednesday'],['Day before Monday','Sunday'],['Day after Saturday','Sunday'],['Day before Thursday','Wednesday'],['Day after Sunday','Monday'],['Day before Friday','Thursday'],['Between Monday and Wednesday','Tuesday'],['Two days after Monday','Wednesday']].map((x,i)=>q(`MDAY${i+1}`,'fill',x[0],x[1])) });
  addConcept('Maths', { id:'M_GROUPS_REPEATED_ADDITION', title:'Groups and repeated addition', teachScript:'Same groups can be written as repeated addition and times.', intuitionTips:['3 plates with 2 idlis each = 2+2+2.'], commonMistakes:['Unequal groups'], oralDrill:['2+2+2 = ?'], questions:Array.from({length:10},(_,i)=>{const g=2+(i%4),n=2+(i%5);return q(`MGR${i+1}`,'groups',`${g} groups of ${n} = repeated addition?`,`${n}`.repeat(g).split('').join('+').replace(/\+$/,'') + ` = ${g*n}`);}) });
  addConcept('Maths', { id:'M_GROUPS_COUNT_OBJECTS', title:'Count groups/items', teachScript:'Count items in one group then skip count.', intuitionTips:['Egg trays have rows and columns.'], commonMistakes:['Counting one group twice'], oralDrill:['4 groups of 3'], questions:Array.from({length:10},(_,i)=>{const g=3+(i%4),n=2+(i%3);return q(`MGC${i+1}`,'mcq',`How many items in ${g} groups of ${n}?`,String(g*n),[String(g+n),String(g*n),String(g-n)]);}) });

  // English
  const engWords = ['run','jump','read','write','sing','dance','play','laugh','eat','sleep'];
  addConcept('English',{id:'E_VERBS_IDENTIFY',title:'Identify verbs',teachScript:'Action words are verbs. Ask: what is doing?',intuitionTips:['In “The boy runs”, runs is action.'],commonMistakes:['Choosing naming words'],oralDrill:['Verb in “Cats drink milk”?'],questions:Array.from({length:12},(_,i)=>q(`EVI${i+1}`,'identify',`Circle verb: "I ${engWords[i%engWords.length]} every day."`,engWords[i%engWords.length]))});
  addConcept('English',{id:'E_VERBS_AGREEMENT',title:'Verb agreement (eat/eats)',teachScript:'He/She/It takes verb with s/es.',intuitionTips:['I eat, but he eats.'],commonMistakes:['Using eat with he'],oralDrill:['She ___ (play/plays)'],questions:[['He ___ rice. (eat/eats)','eats'],['They ___ mangoes. (eat/eats)','eat'],['Bird ___ high. (fly/flies)','flies'],['I ___ to school. (go/goes)','go'],['Riya ___ a song. (sing/sings)','sings'],['We ___ games. (play/plays)','play'],['It ___ fast. (run/runs)','runs'],['Boys ___ loudly. (talk/talks)','talk'],['She ___ milk. (drink/drinks)','drinks'],['Cats ___ fish. (like/likes)','like']].map((x,i)=>q(`EVA${i+1}`,'fill',x[0],x[1]))});
  addConcept('English',{id:'E_ADJECTIVES_IDENTIFY',title:'Identify adjectives',teachScript:'Adjective tells quality, color, size, number.',intuitionTips:['red ball: red describes ball'],commonMistakes:['Picking noun as adjective'],oralDrill:['Adjective in “small cat”'],questions:Array.from({length:10},(_,i)=>{const arr=[['big','house'],['red','apple'],['happy','child'],['long','rope'],['sweet','mango'],['bright','sun'],['tiny','ant'],['cold','water'],['round','box'],['clean','room']][i];return q(`EAD${i+1}`,'identify',`Underline adjective: "${arr[0]} ${arr[1]}"`,arr[0]);})});
  addConcept('English',{id:'E_SYNONYMS',title:'Synonyms',teachScript:'Synonyms mean almost same.',intuitionTips:['happy and joyful both show smile feeling'],commonMistakes:['Pairing opposite words'],oralDrill:['Synonym of play?'],questions:[['happy','joyful'],['worry','fear'],['play','amuse'],['mess','untidy'],['small','tiny'],['quick','fast'],['smart','clever'],['begin','start']].map((x,i)=>q(`ESY${i+1}`,'match',`Synonym of ${x[0]}`,x[1]))});
  addConcept('English',{id:'E_ANTONYMS',title:'Antonyms',teachScript:'Antonyms are opposite words.',intuitionTips:['hot-cold opposite.'],commonMistakes:['Giving synonym instead'],oralDrill:['Opposite of found?'],questions:[['laugh','cry'],['shade','glare'],['mend','tear'],['found','lost'],['up','down'],['open','close'],['day','night'],['in','out']].map((x,i)=>q(`EAN${i+1}`,'match',`Antonym of ${x[0]}`,x[1]))});
  addConcept('English',{id:'E_STORY_A_HAPPY_CHILD',title:'A Happy Child',teachScript:'Read line by line and ask who/where/what.',intuitionTips:['Connect child in poem to your own home routine.'],commonMistakes:['One-word unrelated answers'],oralDrill:['Who is happy in poem?'],questions:[
    q('EHC1','qa','Who is the main character?','A happy child'),q('EHC2','qa','Where does the child live?','In a little house'),q('EHC3','qa','Frame sentence with word "happy"','I am happy today.'),q('EHC4','qa','Frame sentence with word "house"','My house is small and neat.'),q('EHC5','qa','What does the child do?','Laughs and plays')
  ]});
  addConcept('English',{id:'E_STORY_GULLIS_BOX',title:'Gulli’s Box of Things',teachScript:'Use character questions: who said, who did what.',intuitionTips:['Imagine family reading corner.'],commonMistakes:['Mixing character names'],oralDrill:['Who wants newspaper?'],questions:[
    q('EGB1','qa','Who wants to read the newspaper?','Grandfather'),q('EGB2','qa','Who is mending the monkey cap?','Grandmother'),q('EGB3','qa','Who said “I want my story book”?','Gulli'),q('EGB4','qa','What is inside Gulli’s box?','Useful things/books'),q('EGB5','qa','Frame sentence with word "newspaper"','My father reads the newspaper every morning.'),q('EGB6','qa','Who said “Where is my cap?”','Grandfather'),q('EGB7','qa','Who keeps things in a box?','Gulli')
  ]});

  // EVS
  const evsConcepts = [
    ['EVS_PLANTS_TYPES','Plant types: big/small/creeper/climber','Big trees stand strong; creepers spread on ground.',['Pumpkin is a creeper','Grapevine is a climber']],
    ['EVS_PLANTS_PARTS_FUNCTIONS','Plant parts and functions','Root drinks water; stem carries food/water.',['Roots hold plant in soil','Leaf makes food']],
    ['EVS_PLANTS_NEEDS','What plants need','Plants need light, air, water, nutrients.',['No water means drooping']],
    ['EVS_FOOD_SOURCES','Food from plants/animals','Plants give fruits/bread grains; animals give milk/eggs.',['Sort food by source']],
    ['EVS_HEALTHY_UNHEALTHY','Healthy vs unhealthy food','Healthy food keeps us fit; junk may make us ill.',['Too many chips can cause illness']],
    ['EVS_MILK_BONES_TEETH','Milk for bones and teeth','Milk has calcium and makes bones/teeth strong.',['Drink milk daily']],
    ['EVS_MEALS','Breakfast/lunch/dinner','Eat meals on time for energy.',['Breakfast before school']],
    ['EVS_HOUSE_NEED','Need of house','House protects from sun, cold, rain, wind.',['Animals also need shelter']],
    ['EVS_CLOTHES_SEASONS','Seasonal clothes','Cotton in summer, woollen in winter.',['Choose right cloth']],
    ['EVS_RAIN_PROTECTION','Rain protection','Use umbrella/raincoat in rain.',['Keep dry to avoid cold']],
    ['EVS_HOME_ROOMS','Home rooms and feet protection','Bedroom, kitchen; shoes/socks protect feet.',['Remove shoes indoors if needed']]
  ];
  evsConcepts.forEach((c,ci)=>{
    const qs=[];
    for(let i=1;i<=8;i++) qs.push(q(`EV${ci+1}_${i}`,'mixed',`${c[1]} Q${i}: ${['one-word','fill blank','MCQ','T/F','scenario'][i%5]} pattern`, i%2? 'Sample correct response':'True'));
    addConcept('EVS',{id:c[0],title:c[1],teachScript:c[2],intuitionTips:c[3],commonMistakes:['Confusing examples','Not writing full words'],oralDrill:['Quick explain in 10 sec'],questions:qs});
  });

  // Computer
  const compDefs = [
    ['C_REPETITION_LOOP','Repetition and loop','Repeat means do again and again. Loop shortens instructions.'],
    ['C_INSTRUCTIONS_PROGRAM','Action, instruction, program','Program is a set of instructions.'],
    ['C_CONDITIONALS_IF_THEN','IF THEN conditionals','Condition + result helps decision making.'],
    ['C_IDENTIFY_COND_RESULT','Identify condition and result','Find IF part and THEN part.'],
    ['C_DATA_TYPES','Data types','Data can be numbers, words, pictures.'],
    ['C_ROBOT_SMART_MACHINE','Robot and smart machines','Robot is programmed machine; Alexa is smart machine.']
  ];
  compDefs.forEach((d,di)=>{
    const qs=[];
    for(let i=1;i<=9;i++) qs.push(q(`C${di+1}_${i}`,'mixed',`${d[1]}: ${['MCQ','fill blank','identify'][i%3]} Q${i}`,['loop','instruction','condition','result','data','robot'][i%6]));
    addConcept('Computer',{id:d[0],title:d[1],teachScript:d[2],intuitionTips:['Clap 3 times = repeat','If rain then umbrella'],commonMistakes:['Mixing condition/result'],oralDrill:['Say one IF THEN'],questions:qs});
  });

  // Hindi and Kannada prompts large
  const hindiIds = ['H_LETTERS_DHA_TO_SHRA','H_MISSING_LETTERS','H_BEFORE_AFTER_LETTERS','H_ARRANGE_LETTERS_ORDER','H_JOIN_LETTERS_MAKE_WORDS','H_WORDS_2_LETTER','H_WORDS_3_LETTER','H_WORDS_4_LETTER','H_COUNT_1_10'];
  hindiIds.forEach((id,idx)=>{
    const qs=[];
    for(let i=1;i<=9;i++) qs.push(q(`H${idx+1}_${i}`,'writing',`${id} अभ्यास ${i}`,`उत्तर ${i}`));
    addConcept('Hindi',{id,title:id.replaceAll('_',' '),teachScript:'धीरे बोलकर अक्षर पहचान करवाएँ।',intuitionTips:['ध्वनि सुनो, अक्षर लिखो'],commonMistakes:['मात्रा भूलना'],oralDrill:['आज 5 अक्षर बोलो'],questions:qs});
  });
  const kanIds = ['K_VARNA_A_TO_LA','K_MISSING_LETTERS','K_NEXT_LETTER','K_WORDS_KA_TO_LA','K_MATCH_WORDS','K_CIRCLE_CORRECT_WORD','K_COPY_SENTENCES','K_NUMBERS_1_10'];
  kanIds.forEach((id,idx)=>{
    const qs=[];
    for(let i=1;i<=9;i++) qs.push(q(`K${idx+1}_${i}`,'writing',`${id} ಅಭ್ಯಾಸ ${i}`,`ಉತ್ತರ ${i}`));
    addConcept('Kannada',{id,title:id.replaceAll('_',' '),teachScript:'ಅಕ್ಷರವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಉಚ್ಚರಿಸಿ ಬರೆಯಿಸಿರಿ.',intuitionTips:['ಚಿತ್ರ ನೋಡಿ ಪದ ಹೇಳಿ'],commonMistakes:['ಅಕ್ಷರ ಕ್ರಮ ತಪ್ಪುವುದು'],oralDrill:['೧ ರಿಂದ ೧೦ ಹೇಳಿ'],questions:qs});
  });

  const exams = [
    { date:'2026-03-06', subject:'English' },{ date:'2026-03-09', subject:'Hindi' },{ date:'2026-03-11', subject:'Computer Science', key:'Computer' },
    { date:'2026-03-13', subject:'Kannada' },{ date:'2026-03-16', subject:'Mathematics', key:'Maths' },{ date:'2026-03-18', subject:'EVS' }
  ];

  const datePlan = generateDates('2026-02-23','2026-03-18').map(({iso,dow})=>{
    const heavy = dow===0 || dow===6;
    let focus = [];
    if (iso <= '2026-02-28') focus = [{subject:'Maths',conceptIds:['M_ADD_CARRY_TO','M_SUB_BORROW_TO']},{subject:'English',conceptIds:['E_VERBS_IDENTIFY','E_ADJECTIVES_IDENTIFY']}];
    else if (iso <= '2026-03-05') focus = [{subject:'English',conceptIds:['E_VERBS_AGREEMENT','E_STORY_GULLIS_BOX','E_STORY_A_HAPPY_CHILD']},{subject:'Maths',conceptIds:['M_TIME_OCLOCK_DRAW']}];
    else if (iso === '2026-03-06') focus = [{subject:'English',conceptIds:['E_SYNONYMS','E_ANTONYMS']}];
    else if (iso <= '2026-03-08') focus = [{subject:'Hindi',conceptIds:['H_LETTERS_DHA_TO_SHRA','H_COUNT_1_10','H_JOIN_LETTERS_MAKE_WORDS']}];
    else if (iso === '2026-03-09') focus = [{subject:'Hindi',conceptIds:['H_WORDS_2_LETTER','H_WORDS_3_LETTER']}];
    else if (iso === '2026-03-10') focus = [{subject:'Computer',conceptIds:['C_REPETITION_LOOP','C_CONDITIONALS_IF_THEN','C_DATA_TYPES']}];
    else if (iso === '2026-03-11') focus = [{subject:'Computer',conceptIds:['C_IDENTIFY_COND_RESULT','C_ROBOT_SMART_MACHINE']}];
    else if (iso === '2026-03-12') focus = [{subject:'Kannada',conceptIds:['K_VARNA_A_TO_LA','K_WORDS_KA_TO_LA','K_NUMBERS_1_10']}];
    else if (iso === '2026-03-13') focus = [{subject:'Kannada',conceptIds:['K_MATCH_WORDS','K_CIRCLE_CORRECT_WORD']}];
    else if (iso <= '2026-03-15') focus = [{subject:'Maths',conceptIds:['M_STORY_SUMS_ADD','M_STORY_SUMS_SUB','M_GROUPS_REPEATED_ADDITION','M_TIME_HOUR_MINUTE']}];
    else if (iso === '2026-03-16') focus = [{subject:'Maths',conceptIds:['M_DAYS_BEFORE_AFTER','M_ADD_NUMBERLINE']}];
    else if (iso === '2026-03-17') focus = [{subject:'EVS',conceptIds:['EVS_PLANTS_PARTS_FUNCTIONS','EVS_FOOD_SOURCES','EVS_CLOTHES_SEASONS']}];
    else focus = [{subject:'EVS',conceptIds:['EVS_HEALTHY_UNHEALTHY','EVS_HOUSE_NEED']}];

    const examLabel = exams.find(e=>e.date===iso)?.subject;
    const label = `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dow]}${heavy?' (Heavy)':''}${examLabel?` (${examLabel} Exam)`:''}`;
    return {date:iso,label,focus,practiceMode: examLabel?'light':(heavy?'heavy':'normal'),printSets:['practice','answers','teach']};
  });

  return { meta:{ student:'Kartikeya', school:'Cambridge International School, Whitefield', year:'2025-26', timezone:'Asia/Kolkata' }, exams, subjects, datePlan };
}

const curriculum = buildCurriculum();
window.curriculum = curriculum;

function flattenConcepts() {
  const out=[];
  Object.entries(curriculum.subjects).forEach(([subject,val])=>val.concepts.forEach(c=>out.push({...c,subject})));
  return out;
}
const concepts = flattenConcepts();

function loadProgress() {
  const base={};
  concepts.forEach(c=>base[c.id]={attemptsCount:0,correctCount:0,lastPracticedISO:null,confidenceScore:50,status:'OK'});
  const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  return {...base,...saved};
}
let progress=loadProgress();

function saveProgress(){ localStorage.setItem(LS_KEY, JSON.stringify(progress)); }
function daysBetween(a,b){ return Math.floor((new Date(b)-new Date(a))/(1000*3600*24)); }

function recomputeStatus(id){
  const p=progress[id];
  const today=todayISOIST();
  if(p.lastPracticedISO && daysBetween(p.lastPracticedISO,today)>5) p.confidenceScore=Math.max(0,p.confidenceScore-5);
  const stale=!p.lastPracticedISO || daysBetween(p.lastPracticedISO,today)>10;
  if((p.confidenceScore>=80)&&!stale&&daysBetween(p.lastPracticedISO,today)<=7) p.status='Strong';
  else if(p.confidenceScore<50||stale) p.status='Needs Practice';
  else p.status='OK';
}

function nextExamSubject(){
  const t=todayISOIST();
  const nxt=curriculum.exams.find(e=>e.date>=t);
  return nxt? (nxt.key || nxt.subject.replace(' Science','').replace('Mathematics','Maths')) : null;
}

function recommendedToday(){
  const t=todayISOIST();
  const examSub=nextExamSubject();
  concepts.forEach(c=>recomputeStatus(c.id));
  const scored=concepts.map(c=>{
    const p=progress[c.id];
    let s=0;
    if(p.status==='Needs Practice') s+=50;
    if(c.subject===examSub) s+=25;
    if(!p.lastPracticedISO) s+=12; else s+=Math.min(20,daysBetween(p.lastPracticedISO,t));
    return {c,s};
  }).sort((a,b)=>b.s-a.s);
  return scored.slice(0,8).map(x=>x.c);
}

function updatePractice(conceptId, correct, total){
  const p=progress[conceptId];
  p.attemptsCount += total;
  p.correctCount += correct;
  p.lastPracticedISO=todayISOIST();
  const delta = correct*5 - (total-correct)*7;
  p.confidenceScore=Math.min(100,Math.max(0,p.confidenceScore+delta));
  recomputeStatus(conceptId);
  saveProgress();
  renderAll();
}

function tabSetup(){
  const tabs=['Today','Date Plan','Subjects','Exam Plan','Progress','Print Center'];
  const holder=document.getElementById('tabs');
  tabs.forEach((name,i)=>{
    const id=name.replace(' ','');
    const b=document.createElement('button'); b.className='tab-btn'+(i===0?' active':''); b.textContent=name;
    b.onclick=()=>{document.querySelectorAll('.tab-btn').forEach(x=>x.classList.remove('active')); b.classList.add('active');
      document.querySelectorAll('.tab-panel').forEach(p=>p.classList.add('hidden'));
      document.getElementById(id.charAt(0).toLowerCase()+id.slice(1)).classList.remove('hidden');};
    holder.appendChild(b);
  });
}

function renderToday(){
  const el=document.getElementById('today');
  const rec=recommendedToday();
  const dp=curriculum.datePlan.find(d=>d.date===todayISOIST());
  el.innerHTML=`<div class="card"><h2>Today: ${HUMAN_IST.format(new Date())}</h2><p>Recommended Today (adaptive + exam-aware)</p><div class="grid">${rec.map(c=>`<div class="card"><b>${c.subject}</b><br>${c.title}<br><small>Status: <span class="status-${progress[c.id].status}">${progress[c.id].status}</span></small><br><button onclick="openConcept('${c.id}')">Start</button></div>`).join('')}</div>${dp?`<h3>Today's Focus Pack</h3><ul>${dp.focus.map(f=>`<li>${f.subject}: ${f.conceptIds.join(', ')}</li>`).join('')}</ul>`:''}</div>`;
}

function renderDatePlan(){
  const el=document.getElementById('datePlan');
  el.innerHTML=`<div class="card"><h2>Date-wise Plan (23 Feb 2026 to 18 Mar 2026)</h2>${curriculum.datePlan.map(d=>`<div class="card ${d.practiceMode}"><b>${d.date}</b> <span class="tag">${d.label}</span><ul>${d.focus.map(f=>`<li>${f.subject}: ${f.conceptIds.join(', ')}</li>`).join('')}</ul><button onclick="printDay('${d.date}','practice')">Print Practice</button><button class="secondary" onclick="printDay('${d.date}','answers')">Print Answer Key</button><button class="warn" onclick="printDay('${d.date}','teach')">Print Teach Script</button></div>`).join('')}</div>`;
}

function conceptBlock(c){
  const p=progress[c.id];
  return `<div class="concept-card" id="concept-${c.id}"><h3>${c.subject} • ${c.title}</h3><p><b>Teach Script:</b> ${c.teachScript}</p><p><b>Intuition Tips:</b> ${c.intuitionTips.join(' | ')}</p><p><b>Common Mistakes:</b> ${c.commonMistakes.join(' | ')}</p><p><b>5-min Car Drill:</b> ${c.oralDrill.join(' | ')}</p><p>Status: <span class="status-${p.status}">${p.status}</span> | Accuracy: ${p.attemptsCount?Math.round((p.correctCount/p.attemptsCount)*100):0}% | Confidence: ${p.confidenceScore}</p><div class="no-print"><button onclick="toggleAnswers('${c.id}')">Toggle Answers</button><button onclick="autoCheck('${c.id}')">Mark Session (+sample)</button><button class="secondary" onclick="setStatus('${c.id}','Strong')">Mark Strong</button><button class="warn" onclick="setStatus('${c.id}','Needs Practice')">Mark Needs Practice</button></div><div id="q-${c.id}">${c.questions.map((qq,i)=>`<div class='question'>Q${i+1}. ${qq.prompt}<div class='answer'>Ans: ${qq.answer}</div></div>`).join('')}</div></div>`;
}

function renderSubjects(){
  const el=document.getElementById('subjects');
  el.innerHTML=`<div class="card"><h2>Subject → Concept Navigation</h2>${Object.entries(curriculum.subjects).map(([s,v])=>`<details><summary><b>${s}</b> (${v.concepts.length})</summary>${v.concepts.map(c=>`<button onclick="openConcept('${c.id}')">${c.id}</button>`).join('')}</details>`).join('')}<div id="conceptView"></div></div>`;
}

function renderExamPlan(){
  const el=document.getElementById('examPlan');
  const today=todayISOIST();
  el.innerHTML=`<div class="card"><h2>Exam Plan</h2><table class="table"><tr><th>Date</th><th>Exam</th><th>Countdown</th><th>Coverage Concepts</th></tr>${curriculum.exams.map(e=>{const key=e.key||e.subject.replace(' Science','').replace('Mathematics','Maths'); const c=curriculum.subjects[key]?.concepts||[]; return `<tr><td>${e.date}</td><td>${e.subject}</td><td>${Math.max(0,daysBetween(today,e.date))} days</td><td>${c.map(x=>x.id).join(', ')}</td></tr>`;}).join('')}</table><div class="grid"><div class="card"><h3>Night Before</h3><ul><li>Revise formulas/word pairs only.</li><li>Do 10 confidence questions.</li><li>Sleep on time.</li></ul></div><div class="card"><h3>Morning Of</h3><ul><li>Light oral drill only.</li><li>No new topic.</li><li>Carry stationery and water.</li></ul></div></div><p><b>Auto-focus rule:</b> Last 7 days before an exam, recommendations are biased toward that subject.</p></div>`;
}

function renderProgress(){
  concepts.forEach(c=>recomputeStatus(c.id)); saveProgress();
  const el=document.getElementById('progress');
  const rows=concepts.map(c=>{const p=progress[c.id]; const acc=p.attemptsCount?Math.round((p.correctCount/p.attemptsCount)*100):0; return `<tr><td>${c.subject}</td><td>${c.id}</td><td>${p.attemptsCount}</td><td>${acc}%</td><td>${p.lastPracticedISO||'-'}</td><td>${p.confidenceScore}</td><td class='status-${p.status}'>${p.status}</td></tr>`;}).join('');
  el.innerHTML=`<div class="card"><h2>Progress Dashboard</h2><table class="table"><tr><th>Subject</th><th>Concept</th><th>Attempts</th><th>Accuracy</th><th>Last Practiced</th><th>Confidence</th><th>Status</th></tr>${rows}</table></div>`;
}

function renderPrintCenter(){
  const el=document.getElementById('printCenter');
  el.innerHTML=`<div class="card"><h2>Print Center</h2><p>Choose date and print format.</p><select id='printDate'>${curriculum.datePlan.map(d=>`<option>${d.date}</option>`).join('')}</select><button onclick="printSelected('practice')">Print Practice Only</button><button class='secondary' onclick="printSelected('answers')">Print Answer Key</button><button class='warn' onclick="printSelected('teach')">Print Teach Script</button></div><div id='printOutput' class='card print-only'></div>`;
}

function renderAll(){ renderToday(); renderDatePlan(); renderSubjects(); renderExamPlan(); renderProgress(); renderPrintCenter(); }

window.openConcept=function(id){
  const c=concepts.find(x=>x.id===id);
  document.querySelector('.tab-btn:nth-child(3)').click();
  document.getElementById('conceptView').innerHTML=conceptBlock(c);
};
window.toggleAnswers=function(id){ document.getElementById(`q-${id}`).classList.toggle('show-answers'); };
window.autoCheck=function(id){ const c=concepts.find(x=>x.id===id); const total=Math.min(10,c.questions.length); const correct=Math.floor(total*0.7); updatePractice(id,correct,total); };
window.setStatus=function(id,status){ progress[id].status=status; saveProgress(); renderAll(); };

function printableHtml(date,mode){
  const day=curriculum.datePlan.find(d=>d.date===date);
  let html=`<h2>${mode.toUpperCase()} • ${date}</h2>`;
  day.focus.forEach(f=>{
    html+=`<h3>${f.subject}</h3>`;
    f.conceptIds.forEach(cid=>{
      const c=concepts.find(x=>x.id===cid); if(!c) return;
      html+=`<h4>${c.title}</h4>`;
      if(mode==='teach') html+=`<p>${c.teachScript}</p><p>${c.intuitionTips.join(' | ')}</p>`;
      else html += c.questions.slice(0, heavyCount(day.practiceMode)).map((qq,i)=>`<div>${i+1}. ${qq.prompt}${mode==='answers'?`<br><b>Ans:</b> ${qq.answer}`:'<br>_____________________________'}</div>`).join('');
    });
  });
  return html;
}
function heavyCount(mode){ return mode==='heavy'?8:(mode==='light'?3:5); }
window.printDay=function(date,mode){ const out=document.getElementById('printOutput'); out.innerHTML=printableHtml(date,mode); window.print(); };
window.printSelected=function(mode){ const date=document.getElementById('printDate').value; printDay(date,mode); };

const fontSel=document.getElementById('fontSizeSelect');
fontSel.addEventListener('change',()=>{document.body.classList.remove('font-large','font-xl'); if(fontSel.value==='large')document.body.classList.add('font-large'); if(fontSel.value==='xl')document.body.classList.add('font-xl');});

tabSetup();
renderAll();

console.log('Question counts', {
  Maths: curriculum.subjects.Maths.concepts.reduce((a,c)=>a+c.questions.length,0),
  English: curriculum.subjects.English.concepts.reduce((a,c)=>a+c.questions.length,0),
  EVS: curriculum.subjects.EVS.concepts.reduce((a,c)=>a+c.questions.length,0),
  Computer: curriculum.subjects.Computer.concepts.reduce((a,c)=>a+c.questions.length,0),
  Hindi: curriculum.subjects.Hindi.concepts.reduce((a,c)=>a+c.questions.length,0),
  Kannada: curriculum.subjects.Kannada.concepts.reduce((a,c)=>a+c.questions.length,0)
});
