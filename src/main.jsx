import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Amplify} from 'aws-amplify';
import {generateClient} from 'aws-amplify/data';
import {Authenticator} from '@aws-amplify/ui-react';
import {signInWithRedirect} from 'aws-amplify/auth';
import 'aws-amplify/auth/enable-oauth-listener';
import '@aws-amplify/ui-react/styles.css';
import outputs from '../amplify_outputs.json';
import './style.css';

Amplify.configure(outputs);
const model=generateClient().models.Entry;
function Providers(){
  const [error,setError]=useState('');
  if (!outputs.auth?.oauth) return <section className="signin"><h1>Your personal ledger</h1><p>Sign in or create an account with your email.</p></section>;
  async function start(name){
    try {await signInWithRedirect({provider:['Google','Facebook'].includes(name)?name:{custom:name}});}
    catch(e){setError(e.message);}
  }
  return <section className="signin"><h1>Your personal ledger</h1><p>Choose an account to continue.</p><div className="providers">{['Google','Microsoft','Yahoo','Facebook'].map(name=><button key={name} onClick={()=>start(name)}>{name}</button>)}</div>{error&&<p role="alert">{error}</p>}</section>;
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
function App(){return <><div className="brand"><i aria-hidden="true"/>FinLedger</div><Authenticator socialProviders={[]} components={{Header:Providers}}>{({user,signOut})=><Portfolio key={user.userId} signOut={signOut}/>}</Authenticator></>;}
createRoot(document.getElementById('root')).render(<App/>);
