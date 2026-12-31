// Small touch-friendly educational activities, no external assets.
export const peonyQuestions=[
  {q:'牡丹在生长季喜欢什么样的光照？',choices:['长期不见光','充足的阳光','一直放在暗柜里'],answer:1,why:'牡丹通常喜欢阳光充足、通风的环境。'},
  {q:'给牡丹浇水时，哪种做法合适？',choices:['让土壤长期积水','每天不论干湿都浇水','适量浇水，保持排水良好'],answer:2,why:'牡丹怕积水，根也需要空气。'},
  {q:'冬天牡丹落叶休眠，应该怎么办？',choices:['让它自然休眠，春天再观察','把枝条全部扯掉','强迫它一直开花'],answer:0,why:'温带牡丹通常经历冬季休眠，春天再次生长。'},
];
export const orchidSteps=['选择健康的植物材料','在实验室进行无菌处理','接种到无菌培养基','观察新芽和根生长','炼苗后移栽'];
const gardenArt=(flowers)=>`<div aria-hidden="true" style="display:flex;align-items:center;justify-content:center;min-height:100px;background:linear-gradient(145deg,#e9eee0,#f8f4dd);border-radius:12px;font-size:clamp(32px,7vw,55px);gap:8px">${flowers}</div>`;
export function botanicalGame(kind,{show,save}){
  const peony=kind==='peony'; let step=0, feedback='',feedbackWrong=false,wrongChoice=-1,finished=false;
  const title=peony?'洛阳牡丹 · 小小花匠':'蝴蝶兰 · 小小组培师';
  show(title,'<div id="botany-game"></div>');
  const root=document.getElementById('botany-game');
  function render(){
    const total=peony?peonyQuestions.length:orchidSteps.length;
    const art=peony?['🌱','🌿','🌿🌷','🌸🌸🌸'][step]:['🧫','🧫','🧫🌱','🌱🌱','🌿🌿','🪴🌸'][step];
    const progress=`<p style="font-variant-numeric:tabular-nums">进度 ${step} / ${total}</p><div role="progressbar" aria-valuenow="${step}" aria-valuemin="0" aria-valuemax="${total}" style="height:8px;background:#d9e5d8;border-radius:8px;overflow:hidden"><div style="height:100%;width:${step/total*100}%;background:#548b62"></div></div>`;
    if(finished){root.innerHTML=gardenArt(art)+progress+`<h3>挑战完成！</h3><p>${peony?'你了解了牡丹的光照、浇水和休眠。':'你已经把一株小苗从组培瓶带到花盆。真实的组培需要专业设备和无菌操作。'}</p><p>已收入自然图鉴。</p><button class="primary" data-botany-restart>再玩一次</button>`;return;}
    const choices=peony?peonyQuestions[step].choices.map((s,i)=>[s,i]):[2,4,0,3,1].filter(i=>i>=step).map(i=>[orchidSteps[i],i]);
    const notice=feedback?`<div role="status" aria-live="polite" style="padding:10px 12px;margin:10px 0;border-radius:10px;background:${feedbackWrong?'#fbe2de':'#e3f0da'};color:${feedbackWrong?'#a3342f':'#285c37'};border:1px solid ${feedbackWrong?'#d87971':'#a2c395'}"><strong>${feedbackWrong?'✕ 答错啦，再试一次':'✓ 回答正确！'}</strong><br>${feedback}</div>`:'';
    root.innerHTML=gardenArt(art)+progress+notice+`<h3>${peony?peonyQuestions[step].q:'下一步该做什么？'}</h3>${peony?'':'<p>从下列卡片选出正确的下一步，完成后会看到培养流程。</p><p style="color:#426c50">'+orchidSteps.slice(0,step).join(' → ')+'</p>'}<div style="display:grid;grid-template-columns:1fr;gap:8px">${choices.map(([s,i])=>`<button data-botany-choice="${i}" style="text-align:left;white-space:normal;${i===wrongChoice&&feedbackWrong?'border:2px solid #c95950;background:#fae4e1;color:#8c2e28':''}">${s}</button>`).join('')}</div>`;
  }
  root.onclick=(e)=>{const button=e.target.closest('button');if(!button)return;
    if('botanyRestart' in button.dataset){step=0;feedback='';feedbackWrong=false;wrongChoice=-1;finished=false;render();return;}
    if(finished||!('botanyChoice' in button.dataset))return;
    const n=Number(button.dataset.botanyChoice), correct=peony?peonyQuestions[step].answer:step;
    if(n!==correct){feedbackWrong=true;wrongChoice=n;feedback=peony?peonyQuestions[step].why:['想一想：先从健康的材料开始。','在接种之前需要防止微生物污染。','无菌准备好后，才能把材料放进培养基。','接种后先观察幼苗长出芽和根。','长好根后，再让小苗适应瓶外环境。'][step];render();return;}
    feedbackWrong=false;wrongChoice=-1;feedback=peony?peonyQuestions[step].why:orchidSteps[step];step++;
    if(step===(peony?peonyQuestions.length:orchidSteps.length)){finished=true;save(peony?'牡丹养护小达人':'蝴蝶兰组培小达人',9);}
    render();
  };
  render();return ()=>{root.onclick=null;};
}
