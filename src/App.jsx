import { useEffect, useState } from 'react';
import { supabase, configured } from './supabase.js';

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
      <p className="uitleg">Wie doet wat, per project. Log in met je e-mailadres; je krijgt een inloglink.</p>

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

const TABS = [
  { id: 'mijn', label: 'Mijn acties', telling: '0 open' },
  { id: 'projecten', label: 'Projecten', telling: '0 totaal' },
  { id: 'week', label: 'Weekoverzicht', telling: '0 open' },
];

function Ingelogd({ sessie }) {
  const [tab, setTab] = useState('mijn');
  const [collega, setCollega] = useState(undefined);
  const [laadFout, setLaadFout] = useState(false);
  const [poging, setPoging] = useState(0);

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
        <p className="uitleg">Je bent ingelogd, maar je staat nog niet in de lijst met collega's. Vraag Diane om je toe te voegen.</p>
        <button className="knop-tekst" onClick={() => supabase.auth.signOut()}>Inloggen met een ander e-mailadres</button>
      </main>
    );
  }

  const naam = collega.naam || collega.email;
  const kop = {
    mijn: { titel: 'Mijn acties', sub: '0 open', leeg: 'Je hebt geen openstaande acties.' },
    projecten: { titel: 'Projecten', sub: "Tijdelijke projecten en doorlopende thema's", leeg: 'Er zijn nog geen projecten.' },
    week: { titel: 'Weekoverzicht', sub: `Week ${weeknummer(new Date())} · alles wat openstaat, per persoon`, leeg: 'Er staat niets open.' },
  }[tab];

  return (
    <>
      <header className="kop">
        <div className="kop-tekst">
          <h1>{kop.titel}</h1>
          <div className="kop-sub">{kop.sub}</div>
        </div>
        <div className="avatar" role="img" aria-label={`Ingelogd als ${naam}`}>
          {naam.charAt(0).toUpperCase()}
        </div>
      </header>
      <main className="inhoud">
        <p className="leeg">{kop.leeg}</p>
      </main>
      <nav className="tabs" aria-label="Schermen">
        {TABS.map((t) => (
          <button key={t.id} className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <span className="tab-balk" />
            {t.label}
            <span className="tab-telling">{t.telling}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

function weeknummer(datum) {
  const d = new Date(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()));
  const dag = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dag);
  const jaarStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - jaarStart) / 86400000 + 1) / 7);
}
