import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Heart, MessageCircle, Search, UserRound, LogOut, ShieldCheck, Sparkles, MapPin, Menu, X, Camera, SlidersHorizontal, Send, Ban, Flag, ArrowRight, LockKeyhole, Download } from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const demoProfiles = [
  { id:"demo-1", display_name:"Camille", age:34, city:"Namur", bio:"J’aime les balades, les petits restos et les conversations qui durent des heures.", interests:["Nature","Cuisine","Voyages"], photo_url:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600" },
  { id:"demo-2", display_name:"Thomas", age:39, city:"Charleroi", bio:"Curieux, sincère et toujours partant pour découvrir un nouvel endroit.", interests:["Musique","Cinéma","Randonnée"], photo_url:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600" },
  { id:"demo-3", display_name:"Sophie", age:42, city:"Mons", bio:"Je privilégie l’authenticité, l’humour et les moments simples.", interests:["Lecture","Animaux","Nature"], photo_url:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600" }
];

function Brand(){ return <div className="brand"><span className="brand-mark"><Heart fill="currentColor" size={19}/></span><span>Rencontres <b>d’une vie</b></span></div>; }
function SetupNotice(){ return <div className="setup"><div className="setup-icon"><LockKeyhole/></div><h2>Votre histoire commence ici</h2><p>Le site est prêt à être connecté à sa base de données sécurisée. Ajoutez vos identifiants Supabase pour activer les comptes, profils, likes et messages.</p><ol><li>Créez un projet gratuit sur <a href="https://supabase.com" target="_blank" rel="noreferrer">Supabase</a>.</li><li>Exécutez le fichier <code>supabase/schema.sql</code> dans le SQL Editor.</li><li>Copiez <code>.env.example</code> vers <code>.env</code> et renseignez vos clés de projet.</li><li>Lancez <code>npm install</code>, puis <code>npm run dev</code>.</li></ol><p className="small">Le mode aperçu ci-dessous utilise des profils fictifs. Aucun vrai compte ni message n’est créé avant la configuration.</p></div>}
function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  async function installApp() {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else {
      alert("Pour installer l’application, utilisez le menu de votre navigateur et choisissez Installer l’application ou Ajouter à l’écran d’accueil.");
    }
  }

  return (
    <button className="primary" type="button" onClick={installApp}>
      <Download size={18} /> Installer l’application
    </button>
  );
}
function App(){
  const [session,setSession]=useState(null), [profile,setProfile]=useState(null), [profiles,setProfiles]=useState(demoProfiles);
  const [tab,setTab]=useState("discover"), [query,setQuery]=useState(""), [maxAge,setMaxAge]=useState(65);
  const [authMode,setAuthMode]=useState("login"), [email,setEmail]=useState(""), [password,setPassword]=useState("");
 const [name,setName]=useState(""), [age,setAge]=useState(""), [city,setCity]=useState(""), [bio,setBio]=useState(""), [photoUrl,setPhotoUrl]=useState("");
  const [notice,setNotice]=useState(""), [selected,setSelected]=useState(null), [message,setMessage]=useState("");
  const [messages,setMessages]=useState([]), [matches,setMatches]=useState([]);
  const [mobileMenu,setMobileMenu]=useState(false);

 useEffect(() => {
  if (!supabase) return;

  let mounted = true;

  supabase.auth.getSession().then(({ data }) => {
    if (mounted) setSession(data.session);
  });

  const { data: { subscription } } =
    supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setSession(session);
    });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);
useEffect(() => {
  let cancelled = false;
  const userId = session?.user?.id;

  if (!userId) {
    setProfile(null);
    setName("");
    setAge("");
    setCity("");
    setBio("");
    setProfiles(demoProfiles);
    setMatches([]);
    return;
  }

  setProfile(null);
  setName("");
  setAge("");
  setCity("");
  setBio("");

  async function loadCurrentUser() {
    const { data: me } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    const { data: people } = await supabase
      .from("profiles")
      .select("*")
      .neq("id", userId)
      .eq("is_visible", true);

   const { data: likes, error: likesError } = await supabase
      .from("likes")
      .select("sender_id, profiles!likes_sender_id_fkey(*)")
      .eq("receiver_id", userId);

    console.log("J'aime reçus :", likes);
    console.log("Erreur J'aime :", likesError);

    if (cancelled) return;

    setProfile(me);
    setName(me?.display_name || "");
    setAge(me?.age || "");
    setCity(me?.city || "");
   setBio(me?.bio || "");
setPhotoUrl(me?.photo_url || "");

    if (people) setProfiles(people);
    if (likes) setMatches(likes.map(x => x.profiles).filter(Boolean));
  }

  loadCurrentUser();

  return () => {
    cancelled = true;
  };
}, [session?.user?.id]);
async function signIn(e) {
  e.preventDefault();

  if (!supabase) {
    setNotice("Connexion à la base de données indisponible.");
    return;
  }

  if (authMode === "signup") {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name }
      }
    });

    setNotice(error?.message || "Inscription réussie. Vérifiez votre e-mail.");
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setNotice(error?.message || "Connexion réussie.");
  }
}
  async function uploadPhoto(e) {
  const file = e.target.files[0];
  if (!file || !session) return;

  const fileExt = file.name.split(".").pop();
  const filePath = `${session.user.id}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from("photos-profils")
    .upload(filePath, file);

  if (error) {
    setNotice(error.message);
    return;
  }

  const { data } = supabase.storage
    .from("photos-profils")
    .getPublicUrl(filePath);

  setPhotoUrl(data.publicUrl);
  setNotice("Photo ajoutée ! Pensez à enregistrer votre profil.");
}
  async function saveProfile(e){
    e.preventDefault();
    if(!supabase||!session) return;
   const {error}=await supabase.from("profiles").upsert({id:session.user.id,display_name:name,age:Number(age),city,bio,photo_url:photoUrl,updated_at:new Date().toISOString()});
   setNotice(error?.message || "Profil enregistré.");
if (!error) {
  setProfile({
    id: session.user.id,
    display_name: name,
    age: Number(age),
    city,
    bio,
photo_url: photoUrl
  });
}
    }
  async function like(person){
    if(!session){setNotice("Connectez-vous pour envoyer un J’aime.");return;}
    const {error}=await supabase.from("likes").upsert({sender_id:session.user.id,receiver_id:person.id},{onConflict:"sender_id,receiver_id"});
    setNotice(error?.message || `J’aime envoyé à ${person.display_name} !`);
  }
  async function sendMessage(e){
    e.preventDefault(); if(!session||!selected||!message.trim())return;
    const {error}=await supabase.from("messages").insert({sender_id:session.user.id,receiver_id:selected.id,body:message.trim()});
    if(error)setNotice(error.message); else {setMessages([...messages,{body:message.trim(),sender_id:session.user.id}]);setMessage("");}
  }
  async function openChat(person){
    setSelected(person);setTab("messages");
    if(session){
      const {data}=await supabase.from("messages").select("*").or(`and(sender_id.eq.${session.user.id},receiver_id.eq.${person.id}),and(sender_id.eq.${person.id},receiver_id.eq.${session.user.id})`).order("created_at");
      setMessages(data||[]);
    } else setMessages([]);
  }
  async function report(person){
    if(!session){setNotice("Connectez-vous pour signaler un profil.");return;}
    const reason=window.prompt("Pourquoi souhaitez-vous signaler ce profil ?");
    if(reason) {const {error}=await supabase.from("reports").insert({reporter_id:session.user.id,reported_id:person.id,reason});setNotice(error?.message||"Signalement envoyé à l’équipe de modération.");}
  }
  async function block(person){
    if(!session)return;
    const {error}=await supabase.from("blocks").insert({blocker_id:session.user.id,blocked_id:person.id});
    setNotice(error?.message||"Profil bloqué."); if(!error)setProfiles(profiles.filter(p=>p.id!==person.id));
  }
  const filtered=useMemo(()=>profiles.filter(p=>(p.display_name||"").toLowerCase().includes(query.toLowerCase())&&(p.city||"").toLowerCase().includes(query.toLowerCase())&&Number(p.age)<=maxAge),[profiles,query,maxAge]);
  const nav=[["discover","Découvrir",Search],["matches","Mes J’aime",Heart],["messages","Messages",MessageCircle],["profile","Mon profil",UserRound]];
  const title={discover:"Faites de belles rencontres",matches:"Vos coups de cœur",messages:"Vos conversations",profile:"Votre profil"}[tab];
  return <div className="app">
    <div style={{display:"flex", justifyContent:"center", margin:"20px 0"}}>
  <InstallButton />
</div>
    <header className="topbar"><Brand/><nav className="desktop-nav">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?"nav active":"nav"} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</nav><div className="header-right">{session?<><span className="member">Membre connecté</span><button className="icon-btn" title="Déconnexion" onClick={()=>supabase.auth.signOut()}><LogOut size={18}/></button></>:<a className="login-link" href="#connexion">Se connecter</a>}<button className="icon-btn mobile-only" onClick={()=>setMobileMenu(!mobileMenu)}><Menu/></button></div></header>
    {mobileMenu&&<div className="mobile-nav">{nav.map(([id,label,Icon])=><button key={id} onClick={()=>{setTab(id);setMobileMenu(false)}}><Icon size={17}/>{label}</button>)}</div>}
    <main>
      <section className="hero"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> LA RENCONTRE PEUT TOUT CHANGER</span><h1>Et si votre plus belle histoire <em>commençait ici ?</em></h1><p>Des rencontres sincères, des échanges vrais et peut-être… une histoire pour la vie.</p><div className="hero-points"><span><ShieldCheck size={16}/> Gratuit</span><span><Heart size={16}/> Authentique</span><span><LockKeyhole size={16}/> Respectueux</span></div></div><div className="hero-art"><div className="orb orb-one"></div><div className="orb orb-two"></div><div className="hero-heart"><Heart fill="currentColor" size={76}/></div><div className="hero-caption">La magie d’une rencontre</div></div></section>
      <div className="content-head"><div><span className="eyebrow">RENCONTRES D’UNE VIE</span><h2>{title}</h2></div>{tab==="discover"&&<div className="filters"><label><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Prénom ou ville"/></label><label className="age-filter">Âge max. <select value={maxAge} onChange={e=>setMaxAge(Number(e.target.value))}><option value="35">35 ans</option><option value="45">45 ans</option><option value="55">55 ans</option><option value="65">65 ans</option><option value="99">Sans limite</option></select></label></div>}</div>
      {tab==="discover"&&<div className="cards">{filtered.map(p=><article className="person-card" key={p.id}><div className="person-photo"><img src={p.photo_url||"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600"} alt={`Portrait de ${p.display_name}`}/><span className="online-dot">Profil</span><button className="heart-float" onClick={()=>like(p)} title="Envoyer un J’aime"><Heart/></button></div><div className="person-info"><div className="person-title"><h3>{p.display_name||"Membre"}</h3><b>{p.age||"—"}</b></div><p className="location"><MapPin size={14}/>{p.city||"Région non précisée"}</p><p className="bio">{p.bio||"À découvrir…"}</p><div className="tags">{(p.interests||[]).slice(0,3).map(t=><span key={t}>{t}</span>)}</div><div className="card-actions"><button className="primary small" onClick={()=>like(p)}><Heart size={16}/> J’aime</button><button className="secondary small" onClick={()=>openChat(p)}><MessageCircle size={16}/> Écrire</button><button className="more" onClick={()=>report(p)} title="Signaler"><Flag size={16}/></button></div></div></article>)}</div>}
      {tab==="matches"&&<div className="cards">
  {matches.length > 0 ? matches.map(p=>
    <article className="person-card" key={p.id}>
      <div className="person-photo">
        <img src={p.photo_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600"} alt={p.display_name}/>
        <span className="online-dot">J’aime reçu</span>
      </div>
      <div className="person-info">
        <h3>{p.display_name}</h3>
        <p>{p.age || "—"} ans · {p.city || "Région non précisée"}</p>
        <button className="primary small" onClick={()=>openChat(p)}>
          <MessageCircle size={16}/> Écrire
        </button>
      </div>
    </article>
  ) : <div className="empty">
    <Heart size={34}/>
    <h3>Aucun J’aime reçu pour le moment</h3>
    <p>Les personnes qui vous envoient un J’aime apparaîtront ici.</p>
  </div>}
</div>}
      {tab==="messages"&&<div className="chat-layout"><aside className="chat-list"><h3>Conversations</h3>{(matches.length?matches:profiles.slice(0,3)).map(p=><button className={`chat-person ${selected?.id===p.id?"chosen":""}`} key={p.id} onClick={()=>openChat(p)}><img src={p.photo_url||"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}/><span><b>{p.display_name}</b><small>{p.city||"Membre"}</small></span></button>)}</aside><section className="chat-window">{selected?<><div className="chat-title"><b>{selected.display_name}</b><span>{selected.city}</span></div><div className="chat-body">{messages.length?messages.map((m,i)=><div key={i} className={`bubble ${m.sender_id===session?.user?.id?"mine":""}`}>{m.body}</div>):<p className="chat-hint">Dites bonjour et faites connaissance !</p>}</div><form className="chat-compose" onSubmit={sendMessage}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Écrire un message…"/><button className="primary" type="submit"><Send size={17}/></button></form></>:<div className="empty compact"><MessageCircle/><p>Choisissez une conversation pour commencer.</p></div>}</section></div>}
      {tab==="profile"&&<div className="profile-form-wrap"><form className="profile-form" onSubmit={saveProfile}><div className="form-heading"><div className="avatar">
  {photoUrl ? <img src={photoUrl} alt="Ma photo de profil" /> : <Camera />}
</div><div><h3>Présentez-vous</h3><label>
  Choisir ma photo
  <input
    type="file"
    accept="image/*"
    onChange={uploadPhoto}
  />
</label> <p>Un profil sincère aide à faire de belles rencontres.</p></div></div><label>Prénom affiché<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Votre prénom"/></label><div className="two-fields"><label>Âge<input required type="number" min="18" max="110" value={age} onChange={e=>setAge(e.target.value)} placeholder="18 ou plus"/></label><label>Ville / région<input value={city} onChange={e=>setCity(e.target.value)} placeholder="Ex. Namur"/></label></div><label>Quelques mots sur vous<textarea value={bio} onChange={e=>setBio(e.target.value)} placeholder="Vos passions, ce que vous aimez partager…" rows="4"/></label><button className="primary" type="submit">Enregistrer mon profil</button></form></div>}
      {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
      {!session&&<section className="auth-section" id="connexion"><div className="auth-copy"><span className="eyebrow">VOTRE HISTOIRE COMMENCE ICI</span><h2>Inscrivez-vous gratuitement</h2><p>Créez votre profil et faites vos premiers pas vers une belle rencontre.</p><div className="free-note"><ShieldCheck/> Pas d’abonnement. Pas de crédits. Pas de compte premium.</div></div><form className="auth-card" onSubmit={signIn}><div className="auth-tabs"><button type="button" className={authMode==="login"?"selected":""} onClick={()=>setAuthMode("login")}>Connexion</button><button type="button" className={authMode==="signup"?"selected":""} onClick={()=>setAuthMode("signup")}>Inscription</button></div>{authMode==="signup"&&<label>Prénom<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Votre prénom"/></label>}<label>Adresse e-mail<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.com"/></label><label>Mot de passe<input required minLength="8" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 caractères minimum"/></label><button className="primary full" type="submit">{authMode==="signup"?"Créer mon compte gratuit":"Me connecter"} <ArrowRight size={17}/></button><p className="fineprint">En continuant, vous confirmez avoir au moins 18 ans et acceptez les conditions d’utilisation et la politique de confidentialité.</p></form></section>}
    </main>
    <footer><Brand/><p>Les plus belles histoires commencent parfois par un simple bonjour.</p><div><a href="#conditions">Conditions</a><a href="#confidentialite">Confidentialité</a><a href="mailto:contact@rencontresdunevie.example">Contact</a></div><small>© {new Date().getFullYear()} Rencontres d’une vie · Tous droits réservés</small></footer>
    {!supabase&&<SetupNotice/>}
  </div>;
}
export default App;
