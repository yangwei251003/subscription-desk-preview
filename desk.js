
const stages=['账号与套餐','绑定银行卡','验证与支付','订阅激活','关闭续费','移除银行卡']
const plans=['Plus','Pro 100','Pro 200'],cards=['Visa · 4242','Mastercard · 4444']
const titles=['账号录入与核对','绑定银行卡','验证与支付','订阅激活','关闭自动续费','移除银行卡','本次预览已完成']
const actions=['确认账号，选择银行卡','确认模拟绑定','验证银行卡','查询激活结果','确认关闭续费','确认移除银行卡','重新体验']
let step,plan,card,phase,failed,account,historyList=[],counts=[0,0],mode=''
function reset(){step=plan=card=phase=account=0;failed=false;mode='';render()}
const btn=(label,a,cls='secondary')=>`<button class="${cls}" data-act="${a}">${label}</button>`
const row=(a,b)=>`<div class="statline"><span>${a}</span><b>${b}</b></div>`
const choices=(items,idx,key)=>`<div class="plans" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.map((s,i)=>`<button class="plan" data-act="${key}${i}" aria-checked="${idx===i}" role="radio">${s}<span class="radio"></span></button>`).join('')}</div>`
function render(){
 const email=['demo@example.com','trial@example.com'][account]
 let body=[
 `<div class="key">示例账号</div>${choices(['账号 A','账号 B'],account,'a')}<div class="sheet">${row('邮箱',email)}${row('当前套餐','Free')}${row('欠费状态',account?'有欠费标记':'无欠费标记')}${row('模拟资格',account?'暂不可办理':'可办理')}</div>${account?'<p class="warning">请切回账号 A 继续预览。</p>':''}<h2>选择套餐</h2>${choices(plans,plan,'p')}`,
 `<div class="key">选择示例卡</div>${choices(cards,card,'c')}<div class="sheet">${row('本页模拟付款次数',counts[card])}${row('绑定状态','等待确认')}</div>`,
 `<div class="sheet">${row('01　银行卡验证',phase?'已通过':'待验证')}${row('02　核对订阅周期',phase>1?'已确认 1 个月':'待确认')}${row('03　模拟扣款',failed?'未扣款':'待支付')}</div>${failed?'<p class="warning">DEMO_TIMEOUT · 模拟支付超时，已确认未扣款。可以重试。</p>':phase===2?btn('模拟一次支付失败','fail','minor'):''}`,
 `<div class="sheet">${row('付款状态','模拟支付成功')}${row('目标套餐',plans[plan])}${row('订阅状态','等待激活')}</div>`,
 `<div class="sheet">${row('订阅状态',plans[plan]+' 已模拟激活')}${row('下期自动续费','开启')}</div><p>模拟关闭后，本期权益保留至当月订阅周期结束。</p>`,
 `<div class="sheet">${row('自动续费','已关闭')}${row('待移除',cards[card])}</div>`,
 `<div class="sheet">${row('模拟付款','成功')}${row('订阅激活',plans[plan]+' · 1 个月')}${row('自动续费','已关闭')}${row('银行卡','已移除')}</div>${btn('查看办理记录','records','minor')}`
 ][step]
 let next=step===2?['验证银行卡','确认订阅周期',failed?'重试模拟付款':'确认模拟付款'][phase]:actions[step]
 const tools=mode==='cards'?cards.map((s,i)=>row(s,counts[i]+' 次模拟付款')).join(''):historyList.join('')||'暂无完成记录'
 document.querySelector('main').innerHTML=`${mode?`<section class="panel work spaced"><div class="split"><h2>${mode==='cards'?'银行卡':'办理记录'}</h2>${btn('收起','close','minor')}</div><div class="sheet">${tools}</div></section>`:''}
 <ol class="progress">${stages.map((s,i)=>`<li class="step ${step===i?'current':step>i?'past':''}"><span class="num">${step>i?'✓':i+1}</span><span data-short="${['账号','绑卡','支付','激活','续费','移除'][i]}">${s}</span></li>`).join('')}</ol>
 <div class="grid"><section class="panel work"><div class="section-heading"><h1>${titles[step]}</h1><span class="pill blue">${step===6?'完成':(step+1)+' / 6'}</span></div>${body}</section>
 <aside class="panel summary"><h2>本单信息</h2><div class="ticket"><span class="ticket-label">订阅套餐</span><div class="ticket-line"><strong>${plans[plan]}</strong><span>1 个月</span></div></div>
 <div class="info">${row('充值账号',email)}${row('银行卡',step===6?'已移除':step>0?cards[card]:'待选择')}${row('支付状态',step>2?'已模拟付款':'未付款')}${row('自动续费',step>4?'已关闭':step>3?'开启':'待激活')}</div>
 <div class="bottom"><button class="primary full" data-act="next" ${account?'disabled':''}>${next} →</button>${step===1||step===2&&!phase?btn('返回上一步','back','flat full'):''}</div></aside></div>`
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.act
 if(!a)return
 if(a==='reset'||a==='next'&&step===6)return reset()
 if(a==='next'){
  if(account)return
  if(step===2&&phase<2)phase++
  else{
   if(step===2){counts[card]++;failed=false}
   if(++step===6)historyList.unshift(row('第 '+(historyList.length+1)+' 单 · '+plans[plan],'已完成 · '+cards[card]))
  }
 }else if(a==='back')step--
 else if(a==='fail')failed=true
 else if(a==='cards'||a==='records')mode=mode===a?'':a
 else if(a==='close')mode=''
 else if(/^a\d$/.test(a))account=+a[1]
 else if(/^p\d$/.test(a))plan=+a[1]
 else if(/^c\d$/.test(a))card=+a[1]
 render()
 if(a==='next'||a==='back')window.scrollTo(0,0)
})
reset()

