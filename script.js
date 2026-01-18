
let questions = [];
let batchIndex = 0;
let batches = [[0,39],[40,79],[80,119],[120,159],[160,199],[200,239],[240,249]];
let qIndex = 0;
let stats = {right:0, wrong:0, skip:0};
let answered = false;

fetch('questions.json')
  .then(r=>r.json())
  .then(d=>{
    questions = d;
    loadQuestion();
  });

function shuffle(arr){
  return arr.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
}

function loadQuestion(){
  answered = false;
  document.getElementById("result").innerText = "";
  let [start,end] = batches[batchIndex];
  let realIndex = start + qIndex;

  if(realIndex > end){
    showBatchResult();
    return;
  }

  let q = questions[realIndex];
  document.getElementById("counter").innerText = `Вопрос ${realIndex+1}`;
  document.getElementById("question").innerText = q.question;

  let mixed = q.options.map((o,i)=>({text:o, orig:i}));
  mixed = shuffle(mixed);

  let cont = document.getElementById("options");
  cont.innerHTML = "";
  mixed.forEach(m=>{
    let d = document.createElement("div");
    d.className = "option";
    d.innerText = m.text;
    d.dataset.orig = m.orig;
    d.onclick = ()=>choose(d, m.orig, q.correct);
    cont.appendChild(d);
  });
}

function choose(el, orig, correct){
  if(answered) return;
  answered = true;
  let opts = document.querySelectorAll(".option");

  if(orig === correct){
    el.classList.add("correct");
    stats.right++;
  } else {
    el.classList.add("wrong");
    stats.wrong++;
    opts.forEach(o=>{
      if(Number(o.dataset.orig) === correct){
        o.classList.add("correct");
      }
    });
  }

  setTimeout(()=>{
    qIndex++;
    loadQuestion();
  }, 700);
}

function showBatchResult(){
  let [start,end] = batches[batchIndex];
  let total = end - start + 1;
  stats.skip = total - stats.right - stats.wrong;
  document.getElementById("options").innerHTML = "";
  document.getElementById("question").innerText = "Партия завершена";
  document.getElementById("counter").innerText = "";
  document.getElementById("result").innerText =
    `Правильных: ${stats.right} | Неправильных: ${stats.wrong} | Неотвеченных: ${stats.skip}`;
}

function restartBatch(){
  qIndex = 0;
  stats = {right:0, wrong:0, skip:0};
  loadQuestion();
}

function nextBatch(){
  if(batchIndex < batches.length-1){
    batchIndex++;
    restartBatch();
  }
}

function startFromFirst(){
  batchIndex = 0;
  restartBatch();
}

function finishTest(){
  showBatchResult();
}

document.getElementById("nextBatchBtn").onclick = nextBatch;
document.getElementById("restartBtn").onclick = restartBatch;
document.getElementById("firstBtn").onclick = startFromFirst;
document.getElementById("finishBtn").onclick = finishTest;
