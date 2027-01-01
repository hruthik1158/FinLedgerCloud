import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Amplify} from 'aws-amplify';
import {generateClient} from 'aws-amplify/data';
import {Authenticator,useAuthenticator} from '@aws-amplify/ui-react';
import {signInWithRedirect} from 'aws-amplify/auth';
import 'aws-amplify/auth/enable-oauth-listener';
import '@aws-amplify/ui-react/styles.css';
const configFiles = import.meta.glob('../amplify_outputs.json', { eager: true, import: 'default' });
const outputs = Object.values(configFiles)[0];
import './style.css';

if (outputs) Amplify.configure(outputs);
const model=outputs && generateClient().models.Entry;
function Providers(){
  const [error,setError]=useState('');
  async function start(name){
    try {await signInWithRedirect({provider:['Google','Facebook'].includes(name)?name:{custom:name}});}
    catch(e){setError(e.message);}
  }
  const route = useAuthenticator(context => [context.route]).route;
  if (route !== 'signIn') return null;
  return <section className="socialFooter" aria-label="Other sign-in options">
    <div className="providers">{['Google','Microsoft','Facebook','Yahoo'].map(name => {
      const enabled = outputs?.custom?.socialProviders?.[name] === true;
      return <button key={name} type="button" disabled={!enabled} onClick={()=>start(name)}>
        {name === 'Microsoft' ? 'Outlook (Microsoft)' : name}
        {!enabled && <small>Coming soon</small>}
      </button>;
    })}</div>{error && <p role="alert">{error}</p>}</section>;
}
const rupees=n=>new Intl.NumberFormat('en-IN').format(n/100n)+'.'+String((n<0n?-n:n)%100n).padStart(2,'0');
function Portfolio({signOut}){
  const [rows,setRows]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[edit,setEdit]=useState(null);
  useEffect(()=>{
    const sub=model.observeQuery().subscribe({next:r=>setRows(r.items),error:e=>setError(e.message)});
    return ()=>sub.unsubscribe();
  },[]);
  async function change(operation){
    setBusy(true);setError('');
    try{const result=await operation();if(result.errors?.length)throw Error(result.errors[0].message);setEdit(null);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  function save(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const label=data.get('label').trim();
    if(!label){setError('Enter a record name.');return;}
    const [whole,part='']=data.get('amount').split('.');
    const input={label,kind:data.get('kind'),paise:String(BigInt(whole)*100n+BigInt(part.padEnd(2,'0')))};
    change(()=>edit.id?model.update({...input,id:edit.id}):model.create(input));
  }
  const sum=kind=>rows.filter(r=>r.kind===kind).reduce((n,r)=>n+BigInt(r.paise),0n);
  const investments=sum('Investment'),assets=sum('Asset')+investments,debt=sum('Debt');
  return <main><header><h1>Portfolio</h1><button onClick={signOut}>Sign out</button></header>
    <div className="metrics">{[['Net worth',assets-debt],['Total assets',assets],['Investments',investments],['Debt',debt]].map(([name,value])=><article key={name}><small>{name}</small><strong>{value<0n?'−':''}₹{rupees(value<0n?-value:value)}</strong></article>)}</div>
    <header><h2>Your records</h2><button className="action" disabled={busy} onClick={()=>setEdit({})}>Add record</button></header>
    {error&&<p role="alert">{error}</p>}{edit&&<form key={edit.id||'new'} onSubmit={save}><fieldset disabled={busy}>
      <label>Name<input name="label" defaultValue={edit.label} maxLength={100} required/></label>
      <label>Type<select name="kind" defaultValue={edit.kind||'Asset'}>{['Asset','Investment','Debt'].map(k=><option key={k}>{k}</option>)}</select></label>
      <label>Value in rupees<input name="amount" inputMode="decimal" pattern="[0-9]{1,14}([.][0-9]{1,2})?" defaultValue={edit.id?rupees(BigInt(edit.paise)).replaceAll(',',''):''} required/></label>
      <button className="action">Save</button> <button type="button" onClick={()=>setEdit(null)}>Cancel</button></fieldset></form>}
    {!rows.length&&!edit&&<p>Add your first asset, investment or outstanding loan.</p>}
    {rows.map(r=><article className="record" key={r.id}><div><b>{r.label}</b><small>{r.kind}</small></div><b>₹{rupees(BigInt(r.paise))}</b><button disabled={busy} onClick={()=>setEdit(r)}>Edit</button><button disabled={busy} onClick={()=>{if(confirm('Delete '+r.label+'?'))change(()=>model.delete({id:r.id}));}}>Delete</button></article>)}</main>;
}
function Scene({children}) {
  const [pulse,setPulse] = useState(null);
  function respond(e) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = e.target.closest('article,[data-amplify-router],fieldset');
    if (card) {
      card.classList.remove('lifted');
      void card.offsetWidth;
      card.classList.add('lifted');
    } else if (!e.target.closest('button,input,label,select,a')) {
      setPulse({x:e.clientX,y:e.clientY,id:e.timeStamp});
    }
  }
  return <div className="scene" onClick={respond} onAnimationEnd={e=>{
    if(e.animationName==='cardLift') e.target.classList.remove('lifted');
  }}>
    <div className="waves" aria-hidden="true"><i/><i/><i/></div>
    {pulse && <div aria-hidden="true" className="pulse" key={pulse.id} style={{left:pulse.x,top:pulse.y}}
      onAnimationEnd={e=>{if(e.animationName==='ring')setPulse(null);}}><i/><b/><b/><b/></div>}
    {children}</div>;
}
function App(){return <Scene><div className="brand"><i aria-hidden="true"/>FinLedger</div>
  {outputs ? <Authenticator socialProviders={[]} components={{Footer:Providers}}>
    {({user,signOut})=><Portfolio key={user.userId} signOut={signOut}/>}
  </Authenticator> : <main role="status">Sign-in requires the deployed Amplify backend configuration.</main>}
</Scene>;}
createRoot(document.getElementById('root')).render(<App/>);
