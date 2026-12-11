// Renders the design board as a standalone page: fills {{ }} holes, <sc-for> loops and <sc-if> blocks from the Component script
window.DCLogic = class { constructor(p){this.props=p||{};this.state={};} setState(u){Object.assign(this.state,typeof u==='function'?u(this.state):u);window.__render();} };
document.addEventListener('DOMContentLoaded',()=>{
  const xdc=document.querySelector('x-dc'); const helmet=xdc.querySelector('helmet');
  [...helmet.childNodes].forEach(n=>document.head.appendChild(n)); helmet.remove();
  const tpl=document.createElement('template'); tpl.innerHTML=xdc.innerHTML; xdc.innerHTML='';
  const src=document.querySelector('script[data-dc-script]').textContent;
  const Comp=new Function('DCLogic',src+'\nreturn Component;')(window.DCLogic);
  const inst=new Comp({}); const refs=[];
  const get=(path,sc)=>path.trim().split('.').reduce((o,k)=>o==null?o:o[k],sc);
  const hole=/\{\{\s*([^}]+?)\s*\}\}/g;
  const interp=(str,sc)=>str.replace(hole,(_,p)=>{const v=get(p,sc);return v==null?'':v;});
  function walk(node,sc,out){
    if(node.nodeType===3){out.appendChild(document.createTextNode(interp(node.textContent,sc)));return;}
    if(node.nodeType!==1)return;
    const tag=node.tagName.toLowerCase();
    if(tag==='sc-for'){const m=/\{\{\s*(.+?)\s*\}\}/.exec(node.getAttribute('list'));const list=get(m[1],sc)||[];const as=node.getAttribute('as');
      list.forEach(it=>{const s2=Object.assign(Object.create(sc),{[as]:it});(node.content||node).childNodes.forEach(c=>walk(c,s2,out));});return;}
    if(tag==='sc-if'){const m=/\{\{\s*(.+?)\s*\}\}/.exec(node.getAttribute('value'));if(get(m[1],sc))(node.content||node).childNodes.forEach(c=>walk(c,sc,out));return;}
    const el=node.namespaceURI==='http://www.w3.org/1999/xhtml'?document.createElement(node.localName):document.createElementNS(node.namespaceURI,node.localName);
    for(const a of node.attributes){const whole=/^\{\{\s*(.+?)\s*\}\}$/.exec(a.value);
      if(/^on[A-Z]/.test(a.name)||/^on[a-z]/.test(a.name)&&whole){const f=get(whole[1],sc);if(typeof f==='function')el.addEventListener(a.name.slice(2).toLowerCase(),f);continue;}
      if(a.name==='ref'&&whole){const f=get(whole[1],sc);if(typeof f==='function')refs.push([f,el]);continue;}
      el.setAttribute(a.name,interp(a.value,sc));}
    (node.content||node).childNodes.forEach(c=>walk(c,sc,el));
    if(tag==='select'&&el.getAttribute('value'))setTimeout(()=>el.value=el.getAttribute('value'));
    out.appendChild(el);
  }
  window.__render=()=>{refs.length=0;const vals=inst.renderVals();const frag=document.createDocumentFragment();tpl.content.childNodes.forEach(c=>walk(c,vals,frag));xdc.innerHTML='';xdc.appendChild(frag);refs.forEach(([f,e])=>f(e));};
  window.__render(); xdc.setAttribute('data-ready',''); if(inst.componentDidMount)inst.componentDidMount();
});
