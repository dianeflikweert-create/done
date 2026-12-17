import { useEffect, useState } from 'react';
import { supabase, configured } from './supabase.js';
import { Beheer, useOpdrachtgevers, useProjecten } from './Projecten.jsx';
import { AlleActies, Invoerbalk, Melding, ProjectActies, isOpen, isTeLaat, useActies, useMelding } from './Acties.jsx';
import { OpdrachtgeverScherm, OpdrachtgeversLijst } from './Opdrachtgevers.jsx';

export default function App() {
  const [sessie, setSessie] = useState(undefined);

  useEffect(() => {
    if (!configured) return;
    supabase.auth.getSession().then(({ data }) => setSessie(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSessie(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!configured) {
    return (
      <div className="app">
        <main className="login">
          <div className="merk">MEDLABS</div>
          <h1>Done</h1>
          <p className="uitleg">De verbinding met de database is nog niet ingesteld.</p>
        </main>
      </div>
    );
  }

  if (sessie === undefined) return <div className="app" />;

  return <div className="app">{sessie ? <Ingelogd sessie={sessie} /> : <Inloggen />}</div>;
}

function Inloggen() {
  const [email, setEmail] = useState('');
  const [verstuurd, setVerstuurd] = useState(false);
  const [code, setCode] = useState('');
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  async function stuurLink(e) {
    e.preventDefault();
    const adres = email.trim();
    if (!adres) {
      setFout('Vul eerst je e-mailadres in.');
      return;
    }
    setBezig(true);
    setFout('');
    const { error } = await supabase.auth.signInWithOtp({
      email: adres,
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    });
    setBezig(false);
    if (error) {
      setFout(foutTekst(error));
      return;
    }
    setVerstuurd(true);
  }

  async function controleerCode(e) {
    e.preventDefault();
    const token = code.replace(/\s/g, '');
    if (!token) {
      setFout('Vul eerst de code uit de mail in.');
      return;
    }
    setBezig(true);
    setFout('');
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'email' });
    setBezig(false);
    if (error) setFout('Deze code klopt niet of is verlopen. Vraag een nieuwe inloglink aan.');
  }

  function opnieuw() {
    setVerstuurd(false);
    setCode('');
    setFout('');
  }

  return (
    <main className="login">
      <div className="merk">MEDLABS</div>
      <h1>Done</h1>
      <p className="uitleg">Je acties per opdrachtgever en project. Log in met je e-mailadres; je krijgt een inloglink.</p>

      {!verstuurd && (
        <form className="veld" onSubmit={stuurLink} noValidate>
          <label htmlFor="mail">E-mailadres</label>
          <input
            id="mail"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFout('');
            }}
            placeholder="naam@medlabs.nl"
          />
          {fout && <div className="fout" role="alert">{fout}</div>}
          <button className="knop" type="submit" disabled={bezig}>
            {bezig ? 'Bezig met versturen…' : 'Stuur inloglink'}
          </button>
        </form>
      )}

      {verstuurd && (
        <form className="kaart" onSubmit={controleerCode} noValidate>
          <p>
            Er staat een inloglink in je mail. Open de link, of vul de code uit de mail hieronder in. Gebruik de
            code als je Done vanaf je beginscherm opent.
          </p>
          <div className="veld">
            <label htmlFor="code">Code uit de mail</label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setFout('');
              }}
            />
          </div>
          {fout && <div className="fout" role="alert">{fout}</div>}
          <button className="knop" type="submit" disabled={bezig}>
            {bezig ? 'Bezig met inloggen…' : 'Inloggen'}
          </button>
          <button className="knop-tekst" type="button" onClick={opnieuw}>
            Ander e-mailadres of nieuwe link
          </button>
        </form>
      )}
    </main>
  );
}

function foutTekst(error) {
  const tekst = `${error.code || ''} ${error.message || ''}`.toLowerCase();
  if (tekst.includes('signups not allowed') || tekst.includes('otp_disabled')) {
    return 'Dit e-mailadres heeft geen toegang tot Done. Vraag Diane om een uitnodiging.';
  }
  if (error.status === 429 || tekst.includes('rate')) {
    return 'Er zijn net te veel inloglinks verstuurd. Probeer het over een paar minuten opnieuw.';
  }
  return 'Het versturen lukte niet. Probeer het later opnieuw.';
}

function Ingelogd({ sessie }) {
  const [tab, setTab] = useState('opdrachtgevers');
  const [opdrachtgeverId, setOpdrachtgeverId] = useState(null);
  const [projectId, setProjectId] = useState(null);
  const [collega, setCollega] = useState(undefined);
  const [laadFout, setLaadFout] = useState(false);
  const [poging, setPoging] = useState(0);
  const { opdrachtgevers, laadFout: opdrachtgeverFout, laad: laadOpdrachtgevers } = useOpdrachtgevers();
  const { projecten, laadFout: projectFout, laad: laadProjecten } = useProjecten();
  const { acties, collegas, laadFout: actieFout, laad: laadActies, wijzig, voegToe } = useActies();
  const [melding, toonMelding] = useMelding();

  useEffect(() => {
    setLaadFout(false);
    supabase
      .from('collegas')
      .select('naam, email')
      .eq('id', sessie.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setLaadFout(true);
        else setCollega(data);
      });
  }, [sessie.user.id, poging]);

  if (laadFout) {
    return (
      <main className="login">
        <div className="merk">MEDLABS</div>
        <h1>Done</h1>
        <p className="uitleg">Done kan de gegevens nu niet ophalen. Controleer je internetverbinding.</p>
        <button className="knop" onClick={() => setPoging((n) => n + 1)}>Opnieuw proberen</button>
      </main>
    );
  }

  if (collega === undefined) return null;

  if (collega === null) {
    return (
      <main className="login">
        <div className="merk">MEDLABS</div>
        <h1>Done</h1>
        <p className="uitleg">Je bent ingelogd, maar je hebt geen toegang tot Done. Vraag Diane om je toe te voegen.</p>
        <button className="knop-tekst" onClick={() => supabase.auth.signOut()}>Inloggen met een ander e-mailadres</button>
      </main>
    );
  }

  const naam = collega.naam || collega.email;
  const ik = sessie.user.id;
  const opdrachtgever = opdrachtgeverId && opdrachtgevers ? opdrachtgevers.find((o) => o.id === opdrachtgeverId) : null;
  const project = projectId && projecten ? projecten.find((p) => p.id === projectId) : null;
  const openActies = acties ? acties.filter(isOpen) : [];
  const lopendeOpdrachtgevers = opdrachtgevers ? opdrachtgevers.filter((o) => !o.gearchiveerd).length : 0;
  const ctx =
    acties && projecten && opdrachtgevers
      ? { acties, collegas, projecten, opdrachtgevers, wijzig, voegToe, melding: toonMelding }
      : null;

  // Tellingen voor een rij: open, te laat en uitgezet, voor een project of
  // voor alle projecten van een opdrachtgever.
  function tel(lijst) {
    return {
      bekend: Boolean(acties),
      open: lijst.length,
      laat: lijst.filter(isTeLaat).length,
      uitgezet: lijst.filter((a) => a.uitvoerder).length,
    };
  }
  const tellingProject = (id) => tel(openActies.filter((a) => a.project_id === id));
  const tellingOpdrachtgever = (id) => {
    const ids = new Set((projecten || []).filter((p) => p.opdrachtgever_id === id).map((p) => p.id));
    return tel(openActies.filter((a) => ids.has(a.project_id)));
  };

  function laadAlles() {
    laadActies();
    laadProjecten();
    laadOpdrachtgevers();
  }

  function kiesTab(id) {
    setTab(id);
    setOpdrachtgeverId(null);
    setProjectId(null);
    laadAlles();
  }

  function openOpdrachtgever(id) {
    setOpdrachtgeverId(id);
    setProjectId(null);
    laadActies();
  }

  function openProject(id) {
    setProjectId(id);
    laadActies();
  }

  function terug() {
    if (projectId) setProjectId(null);
    else setOpdrachtgeverId(null);
  }

  // Zonder acties, projecten of opdrachtgevers kan Done de lijsten niet tonen.
  const lijstFout = (actieFout || projectFout || opdrachtgeverFout) && (
    <>
      <p className="leeg">Done kan de gegevens nu niet ophalen. Controleer je internetverbinding.</p>
      <button className="knop" onClick={laadAlles}>Opnieuw proberen</button>
    </>
  );
  const lijst = (inhoudLijst) => lijstFout || (ctx ? inhoudLijst() : <p className="leeg">Even geduld…</p>);

  let kop;
  let inhoud;
  if (project) {
    const soort = project.soort === 'doorlopend' ? 'Onderwerp' : 'Project';
    const van = opdrachtgevers ? opdrachtgevers.find((o) => o.id === project.opdrachtgever_id) : null;
    const plek = van ? `${van.naam} · ${soort.toLowerCase()}` : soort;
    kop = {
      titel: project.naam,
      sub: project.gearchiveerd ? `${plek} · gearchiveerd` : acties ? `${plek} · ${tellingProject(project.id).open} open` : plek,
    };
    inhoud = (
      <>
        {lijst(() => <ProjectActies ctx={ctx} project={project} />)}
        <Beheer
          key={project.id}
          tabel="projecten"
          item={project}
          laad={laadProjecten}
          archiveerbaar={project.soort === 'tijdelijk'}
          archiefUitleg="Het project gaat naar de lijst Gearchiveerd bij de opdrachtgever. Daar kun je het terugzetten. Acties die nog openstaan, blijven zichtbaar bij Alles en Eerst doen."
        />
      </>
    );
  } else if (opdrachtgever) {
    kop = {
      titel: opdrachtgever.naam,
      sub: opdrachtgever.gearchiveerd ? 'Gearchiveerd' : acties ? `${tellingOpdrachtgever(opdrachtgever.id).open} open` : '',
    };
    inhoud = lijst(() => (
      <OpdrachtgeverScherm
        key={opdrachtgever.id}
        ctx={ctx}
        opdrachtgever={opdrachtgever}
        laadOpdrachtgevers={laadOpdrachtgevers}
        laadProjecten={laadProjecten}
        openProject={openProject}
        telling={tellingProject}
      />
    ));
  } else if (tab === 'alles') {
    kop = { titel: 'Alles', sub: acties ? `${openActies.length} open, van alle opdrachtgevers` : '' };
    inhoud = lijst(() => <AlleActies ctx={ctx} />);
  } else if (tab === 'uitgezet') {
    kop = { titel: 'Uitgezet', sub: 'Acties die bij iemand anders liggen' };
    inhoud = (
      <p className="leeg">
        Hier komen de acties die je bij iemand anders hebt uitgezet. Dat kan vanaf de volgende versie van Done.
      </p>
    );
  } else {
    kop = { titel: 'Opdrachtgevers', sub: opdrachtgevers ? `${lopendeOpdrachtgevers} lopend` : '' };
    inhoud = lijst(() => (
      <OpdrachtgeversLijst
        opdrachtgevers={opdrachtgevers}
        laad={laadOpdrachtgevers}
        open={openOpdrachtgever}
        telling={tellingOpdrachtgever}
      />
    ));
  }

  // De invoerbalk staat overal, behalve bij iets wat gearchiveerd is.
  const invoer =
    ctx &&
    !(project && project.gearchiveerd) &&
    !(opdrachtgever && opdrachtgever.gearchiveerd);

  const tabs = [
    { id: 'opdrachtgevers', label: 'Opdrachtgevers', telling: opdrachtgevers ? `${lopendeOpdrachtgevers} lopend` : '' },
    { id: 'alles', label: 'Alles', telling: acties ? `${openActies.length} open` : '' },
    { id: 'uitgezet', label: 'Uitgezet', telling: '' },
  ];

  return (
    <>
      <header className="kop">
        {(project || opdrachtgever) && (
          <button className="terug" aria-label="Terug" onClick={terug}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <div className="kop-tekst">
          <h1>{kop.titel}</h1>
          <div className="kop-sub">{kop.sub}</div>
        </div>
        <div className="avatar" role="img" aria-label={`Ingelogd als ${naam}`}>
          {naam.charAt(0).toUpperCase()}
        </div>
      </header>
      <main className="inhoud">{inhoud}</main>
      <div className="onder">
        <Melding melding={melding} />
        {invoer && <Invoerbalk ctx={ctx} ik={ik} huidigProject={project} huidigOpdrachtgever={project ? null : opdrachtgever} />}
      </div>
      <nav className="tabs" aria-label="Schermen">
        {tabs.map((t) => (
          <button key={t.id} className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => kiesTab(t.id)}>
            <span className="tab-balk" />
            {t.label}
            <span className="tab-telling">{t.telling}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
