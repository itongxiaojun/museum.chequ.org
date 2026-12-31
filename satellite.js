const questions=[
 {q:'高分四号距离地球表面大约有多高？',a:['360 公里','36,000 公里','360,000 公里'],correct:1,info:'高分四号运行在距地面约 36,000 公里的地球静止轨道。'},
 {q:'为什么它从地面看起来好像不动？',a:['它静止在太空中','它每小时绕地球一圈','它绕地球的方向和周期与地球自转一致'],correct:2,info:'地球静止轨道位于赤道上空，卫星绕地周期与地球自转周期相同，于是可以持续观察同一大片区域。'},
 {q:'高分四号的民用观测能帮助我们做什么？',a:['观察云系与灾害变化','在海底寻找贝壳','改变地球天气'],correct:0,info:'高轨光学遥感卫星能多次观察同一区域，为气象、环境和防灾减灾提供信息。'},
];
export function gf4Challenge({show,save}){
  show('高分四号 · 太空观测挑战','<div id="gf4-game"></div>');
  const root=document.getElementById('gf4-game');let n=0,message='',wrong=false,chosen=-1;
  function render(){const done=n===questions.length;
    const picture='<div aria-hidden="true" style="text-align:center;background:radial-gradient(ellipse at center,#24445d,#101a2d);font-size:clamp(32px,8vw,58px);letter-spacing:14px;padding:14px;border-radius:12px">🌍 🛰️</div>';
    const status=message?`<div role="status" aria-live="polite" style="margin:12px 0;padding:10px;border:1px solid ${wrong?'#d87971':'#a2c395'};background:${wrong?'#fbe2de':'#e3f0da'};color:${wrong?'#a3342f':'#285c37'};border-radius:10px"><strong>${wrong?'✕ 答错啦，再试一次':'✓ 回答正确！'}</strong><br>${message}</div>`:'';
    root.innerHTML=picture+`<p>进度 ${n} / ${questions.length}</p>`+status+(done?'<h3>观测任务完成！</h3><p>高分四号是中国的高轨光学遥感卫星。已获得「太空观测员」图鉴记录。</p><button class="primary" data-gf-restart>再玩一次</button>':`<h3>${questions[n].q}</h3><div style="display:grid;gap:8px">${questions[n].a.map((s,i)=>`<button data-gf-choice="${i}" style="text-align:left;white-space:normal;${wrong&&chosen===i?'color:#a3342f;border:2px solid #d87971;':''}">${s}</button>`).join('')}</div>`);
  }
  root.onclick=(e)=>{const b=e.target.closest('button');if(!b)return;if('gfRestart' in b.dataset){n=0;message='';wrong=false;chosen=-1;render();return;}if(n>=questions.length||!('gfChoice' in b.dataset))return;chosen=Number(b.dataset.gfChoice);const q=questions[n];message=q.info;wrong=chosen!==q.correct;if(!wrong){n++;chosen=-1;if(n===questions.length)save('太空观测员 · 高分四号',0);}render();};
  render();return ()=>{root.onclick=null;};
}
