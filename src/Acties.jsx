import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase.js';

export const STATUS = { open: 'Open', bezig: 'Mee bezig', wacht: 'Wacht op iemand anders', klaar: 'Klaar' };
const VOLGORDE = ['open', 'bezig', 'wacht', 'klaar'];
const SOORT = { gezamenlijk: 'Gezamenlijk', eigen: 'Eigen' };
const MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

const VELDEN =
  'id, wat, trekker, project_id, status, wacht_op, deadline, soort, prioriteit, uitvoerder, navraagdatum, afgerond_op, aangemaakt_op';
const PRIORITEIT = { hoog: 0, midden: 1, laag: 2 };
const OPSLAAN_FOUT = 'Opslaan lukte niet. Controleer je internetverbinding en probeer het opnieuw.';

// Datums als tekst JJJJ-MM-DD in de tijd van de telefoon, net als de deadline.
function isoDag(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function vandaag() {
  return isoDag(new Date());
}

// Laatste dag van deze week (zondag); weken lopen van maandag tot en met zondag.
function zondag() {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return isoDag(d);
}

function datumKort(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MAANDEN[m - 1]}`;
}

// te laat, deze week, later of geen
export function deadlineSoort(actie) {
  if (!actie.deadline || actie.status === 'klaar') return 'geen';
  if (actie.deadline < vandaag()) return 'laat';
  if (actie.deadline <= zondag()) return 'week';
  return 'later';
}

export function isTeLaat(actie) {
  return deadlineSoort(actie) === 'laat';
}

// Eerst doen: prioriteit hoog, een deadline deze week, of te laat.
export function isEerstDoen(actie) {
  if (!isOpen(actie)) return false;
  return actie.prioriteit === 'hoog' || ['laat', 'week'].includes(deadlineSoort(actie));
}

function rang(a) {
  const d = deadlineSoort(a);
  if (d === 'laat') return 0;
  if (d === 'week') return 1;
  if (a.prioriteit === 'hoog') return 2;
  return 3;
}

// Eerst te laat, dan deze week, dan hoog, dan de rest. Binnen elke groep
// hoog voor midden voor laag, dan op deadline (besluit Diane 16 dec 2026).
export function sorteerActies(lijst) {
  return lijst.slice().sort((x, y) => {
    const r = rang(x) - rang(y);
    if (r) return r;
    const p = (PRIORITEIT[x.prioriteit] ?? 1) - (PRIORITEIT[y.prioriteit] ?? 1);
    if (p) return p;
    if (x.deadline && y.deadline && x.deadline !== y.deadline) return x.deadline < y.deadline ? -1 : 1;
    if (x.deadline && !y.deadline) return -1;
    if (!x.deadline && y.deadline) return 1;
    if (x.aangemaakt_op !== y.aangemaakt_op) return x.aangemaakt_op < y.aangemaakt_op ? -1 : 1;
    return x.id < y.id ? -1 : 1;
  });
}

export function isOpen(actie) {
  return actie.status !== 'klaar';
}

export function useActies() {
  const [acties, setActies] = useState(null);
  const [collegas, setCollegas] = useState([]);
  const [laadFout, setLaadFout] = useState(false);
  const actiesRef = useRef(null);
  actiesRef.current = acties;
  const volgnummers = useRef({});

  const laad = useCallback(async () => {
    const [a, c] = await Promise.all([
      supabase.from('acties').select(VELDEN).eq('verwijderd', false),
      supabase.from('collegas').select('id, naam, email, actief'),
    ]);
    if (a.error || c.error) {
      setLaadFout(true);
      return false;
    }
    setLaadFout(false);
    setActies(a.data);
    setCollegas(c.data);
    return true;
  }, []);

  useEffect(() => {
    laad();
    // Opnieuw ophalen als je de app weer opent, zodat je ziet wat collega's deden.
    function zichtbaar() {
      if (document.visibilityState === 'visible') laad();
    }
    document.addEventListener('visibilitychange', zichtbaar);
    return () => document.removeEventListener('visibilitychange', zichtbaar);
  }, [laad]);

  // Wijziging meteen tonen, daarna opslaan. Lukt opslaan niet, dan terug.
  const wijzig = useCallback(async (id, velden) => {
    const vorige = {};
    const huidig = (actiesRef.current || []).find((a) => a.id === id);
    if (huidig) Object.keys(velden).forEach((k) => (vorige[k] = huidig[k]));
    // Tikt iemand snel achter elkaar, dan telt alleen het antwoord op de laatste tik.
    const nummer = (volgnummers.current[id] || 0) + 1;
    volgnummers.current[id] = nummer;
    setActies((lijst) => lijst.map((a) => (a.id === id ? { ...a, ...velden } : a)));
    const { data, error } = await supabase.from('acties').update(velden).eq('id', id).select(VELDEN).maybeSingle();
    const laatste = volgnummers.current[id] === nummer;
    if (error || !data) {
      if (laatste) setActies((lijst) => lijst.map((a) => (a.id === id ? { ...a, ...vorige } : a)));
      return false;
    }
    // Wat de database zelf invult (zoals de datum van afronden) meteen overnemen.
    if (laatste) setActies((lijst) => lijst.map((a) => (a.id === id ? data : a)));
    return true;
  }, []);

  const voegToe = useCallback(async (velden) => {
    const { data, error } = await supabase.from('acties').insert(velden).select(VELDEN).single();
    if (error) return null;
    setActies((lijst) => (lijst ? [...lijst, data] : [data]));
    return data;
  }, []);

  return { acties, collegas, laadFout, laad, wijzig, voegToe };
}

export function naamVan(collegas, id) {
  const c = collegas.find((x) => x.id === id);
  if (!c) return 'Onbekend';
  return c.naam || c.email;
}

// Opdrachtgever en project van een actie, als tekst: "Medlabs · Jaarplan".
export function plekVan(ctx, actie) {
  const project = ctx.projecten.find((p) => p.id === actie.project_id);
  if (!project) return '';
  const opdrachtgever = ctx.opdrachtgevers.find((o) => o.id === project.opdrachtgever_id);
  return opdrachtgever ? `${opdrachtgever.naam} · ${project.naam}` : project.naam;
}

function ActieKaart({ actie, ctx }) {
  const { collegas, wijzig, melding } = ctx;
  const d = deadlineSoort(actie);
  const trekker = naamVan(collegas, actie.trekker);
  const wachtOpties = collegas.filter((c) => c.actief && c.id !== actie.trekker);

  async function volgendeStatus() {
    const vorige = { status: actie.status, wacht_op: actie.wacht_op };
    const status = VOLGORDE[(VOLGORDE.indexOf(actie.status) + 1) % VOLGORDE.length];
    const ok = await wijzig(actie.id, { status, wacht_op: null });
    if (!ok) return melding(OPSLAAN_FOUT);
    if (status === 'klaar') klaarMelding(vorige);
  }

  async function afvinken() {
    const vorige = { status: actie.status, wacht_op: actie.wacht_op };
    const ok = await wijzig(actie.id, { status: 'klaar', wacht_op: null });
    if (!ok) return melding(OPSLAAN_FOUT);
    klaarMelding(vorige);
  }

  function klaarMelding(vorige) {
    melding(`"${actie.wat}" staat op Klaar`, async () => {
      const ok = await wijzig(actie.id, vorige);
      melding(ok ? '' : OPSLAAN_FOUT);
    });
  }

  async function kiesWachtOp(e) {
    const id = e.target.value;
    if (!id) return;
    if (!(await wijzig(actie.id, { wacht_op: id }))) melding(OPSLAAN_FOUT);
  }

  const extra = [];
  if (actie.status === 'wacht' && actie.wacht_op) extra.push(`Wacht op ${naamVan(collegas, actie.wacht_op)}`);

  return (
    <article className="actie">
      <div className="actie-boven">
        <h3 className="actie-wat">{actie.wat}</h3>
        {actie.prioriteit === 'hoog' && isOpen(actie) && (
          <span className="label-urgent">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 21V4h11l-2 4 2 4H5" />
            </svg>
            HOOG
          </span>
        )}
        {isOpen(actie) && (
          <button className="afvink" aria-label={`Afvinken als klaar: ${actie.wat}`} onClick={afvinken}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12l5 5L20 7" />
            </svg>
          </button>
        )}
      </div>
      <div className="actie-meta">
        {trekker} · {plekVan(ctx, actie)}
      </div>
      {extra.length > 0 && <div className="actie-extra">{extra.join(' · ')}</div>}
      {actie.status === 'wacht' && !actie.wacht_op && (
        <label className="wacht-vraag">
          Op wie wacht je?
          <select value="" onChange={kiesWachtOp}>
            <option value="">Kies…</option>
            {wachtOpties.map((c) => (
              <option key={c.id} value={c.id}>{c.naam || c.email}</option>
            ))}
          </select>
        </label>
      )}
      <div className="actie-onder">
        <button
          className="status-knop"
          aria-label={`Status ${STATUS[actie.status]}, tik voor de volgende status`}
          onClick={volgendeStatus}
        >
          <span className="status-pil">{STATUS[actie.status]}</span>
        </button>
        <span className={`deadline deadline-${d}`}>
          {d === 'laat'
            ? `Te laat · ${datumKort(actie.deadline)}`
            : d === 'week'
              ? `Deze week · ${datumKort(actie.deadline)}`
              : actie.deadline
                ? datumKort(actie.deadline)
                : 'Geen deadline'}
        </span>
        <span className="soort">{SOORT[actie.soort]}</span>
      </div>
    </article>
  );
}

// Alle acties van alle opdrachtgevers: open bovenaan, afgerond eronder.
export function AlleActies({ ctx }) {
  const [toonAfgerond, setToonAfgerond] = useState(false);
  const open = sorteerActies(ctx.acties.filter(isOpen));
  const afgerond = ctx.acties
    .filter((a) => !isOpen(a))
    .sort((x, y) => {
      const a = x.afgerond_op || '';
      const b = y.afgerond_op || '';
      if (a !== b) return a < b ? 1 : -1;
      return x.id < y.id ? -1 : 1;
    });

  async function terugzetten(actie) {
    const ok = await ctx.wijzig(actie.id, { status: 'open' });
    ctx.melding(ok ? `"${actie.wat}" staat weer open` : OPSLAAN_FOUT);
  }

  return (
    <>
      {open.map((a) => (
        <ActieKaart key={a.id} actie={a} ctx={ctx} />
      ))}
      {open.length === 0 && <p className="leeg">Er staan geen acties open.</p>}
      {afgerond.length > 0 && (
        <button className="knop-tekst" aria-expanded={toonAfgerond} onClick={() => setToonAfgerond((t) => !t)}>
          {toonAfgerond ? 'Verberg' : 'Toon'} afgeronde acties ({afgerond.length})
        </button>
      )}
      {toonAfgerond &&
        afgerond.map((a) => {
          return (
            <div key={a.id} className="afgerond">
              <div className="afgerond-tekst">
                <div className="afgerond-wat">{a.wat}</div>
                <div className="afgerond-label">
                  Klaar{a.afgerond_op ? ` op ${datumKort(isoDag(new Date(a.afgerond_op)))}` : ''} · {plekVan(ctx, a)}
                </div>
              </div>
              <button className="knop-terug" onClick={() => terugzetten(a)}>Terugzetten</button>
            </div>
          );
        })}
    </>
  );
}

const FILTERS = [
  { id: 'alles', label: 'Alles' },
  { id: 'gezamenlijk', label: 'Gezamenlijk' },
  { id: 'eigen', label: 'Eigen' },
];

export function ProjectActies({ ctx, project }) {
  const [filter, setFilter] = useState('alles');
  let lijst = ctx.acties.filter((a) => a.project_id === project.id);
  if (filter !== 'alles') lijst = lijst.filter((a) => a.soort === filter);

  const groepen = [{ id: 'voorrang', label: 'EERST DOEN', items: sorteerActies(lijst.filter(isEerstDoen)) }].concat(
    VOLGORDE.map((s) => ({ id: s, label: STATUS[s].toUpperCase(), items: sorteerActies(lijst.filter((a) => a.status === s && !isEerstDoen(a))) }))
  );
  const zichtbaar = groepen.filter((g) => g.items.length > 0);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter">
        {FILTERS.map((f) => (
          <button key={f.id} className="filter" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {zichtbaar.map((g) => (
        <section key={g.id} className="groep">
          <h2 className="blok-kop">{g.label} · {g.items.length}</h2>
          {g.items.map((a) => (
            <ActieKaart key={a.id} actie={a} ctx={ctx} />
          ))}
        </section>
      ))}
      {zichtbaar.length === 0 && (
        <p className="leeg">
          {filter === 'alles'
            ? `Nog geen acties in dit ${project.soort === 'doorlopend' ? 'onderwerp' : 'project'}.`
            : 'Nog geen acties in deze weergave.'}
        </p>
      )}
    </>
  );
}

const LAATSTE_PROJECT = 'done.laatsteProject';
const LAATSTE_SOORT = 'done.laatsteSoort';

function bewaard(sleutel) {
  try {
    return localStorage.getItem(sleutel);
  } catch {
    return null;
  }
}

function bewaar(sleutel, waarde) {
  try {
    localStorage.setItem(sleutel, waarde);
  } catch {
    // Niet erg: dan onthoudt de telefoon het alleen niet.
  }
}

// Projecten waar een nieuwe actie in mag: lopend, bij een lopende opdrachtgever.
function kiesbaar(ctx, opdrachtgeverId) {
  return ctx.opdrachtgevers
    .filter((o) => !o.gearchiveerd && (!opdrachtgeverId || o.id === opdrachtgeverId))
    .map((o) => ({
      opdrachtgever: o,
      projecten: ctx.projecten.filter((p) => p.opdrachtgever_id === o.id && !p.gearchiveerd),
    }))
    .filter((g) => g.projecten.length > 0);
}

export function Invoerbalk({ ctx, ik, huidigProject, huidigOpdrachtgever }) {
  const opdrachtgeverId = huidigOpdrachtgever ? huidigOpdrachtgever.id : '';
  const groepen = kiesbaar(ctx, opdrachtgeverId);
  const lopend = groepen.flatMap((g) => g.projecten);
  const [wat, setWat] = useState('');
  const [soort, setSoort] = useState(() => (bewaard(LAATSTE_SOORT) === 'gezamenlijk' ? 'gezamenlijk' : 'eigen'));
  const [projectId, setProjectId] = useState('');
  const [bezig, setBezig] = useState(false);
  const veld = useRef(null);

  // Project: waar je bent, anders het laatst gebruikte dat nog loopt.
  // Alleen opnieuw kiezen als je van scherm wisselt, niet als de lijst ververst.
  const huidigId = huidigProject ? huidigProject.id : '';
  // Bij een opdrachtgever: het laatst gebruikte project van die opdrachtgever
  // (besluit Diane 17 dec 2026).
  useEffect(() => {
    const laatste = opdrachtgeverId ? bewaard(`${LAATSTE_PROJECT}.${opdrachtgeverId}`) : bewaard(LAATSTE_PROJECT);
    setProjectId(huidigId || laatste || '');
  }, [huidigId, opdrachtgeverId]);
  // Hoort het gekozen project niet (meer) bij de keuze, dan bij een
  // opdrachtgever het eerste project op alfabet, en anders geen keuze.
  const gekozen = lopend.some((p) => p.id === projectId)
    ? projectId
    : opdrachtgeverId && lopend.length
      ? lopend[0].id
      : '';

  function wisselSoort() {
    const nieuw = soort === 'eigen' ? 'gezamenlijk' : 'eigen';
    setSoort(nieuw);
    bewaar(LAATSTE_SOORT, nieuw);
  }

  async function voegToe(e) {
    e.preventDefault();
    const tekst = wat.trim();
    if (!tekst || bezig) return;
    if (!gekozen) {
      ctx.melding(lopend.length ? 'Kies eerst een project.' : 'Maak eerst een project of onderwerp aan.');
      return;
    }
    setBezig(true);
    const actie = await ctx.voegToe({ wat: tekst, project_id: gekozen, soort });
    setBezig(false);
    if (!actie) {
      ctx.melding(OPSLAAN_FOUT);
      return;
    }
    setWat('');
    bewaar(LAATSTE_PROJECT, gekozen);
    const van = lopend.find((p) => p.id === gekozen);
    if (van) bewaar(`${LAATSTE_PROJECT}.${van.opdrachtgever_id}`, gekozen);
    bewaar(LAATSTE_SOORT, soort);
    ctx.melding(`Toegevoegd aan ${plekVan(ctx, actie) || 'het project'}`);
    if (veld.current) veld.current.focus();
  }

  return (
    <form className="invoer" onSubmit={voegToe} noValidate>
      <div className="invoer-rij">
        <label htmlFor="snel" className="vh">Nieuwe actie</label>
        <input
          id="snel"
          ref={veld}
          className="invoer-veld"
          value={wat}
          maxLength={300}
          enterKeyHint="send"
          autoComplete="off"
          onChange={(e) => setWat(e.target.value)}
          placeholder="Nieuwe actie typen of inspreken…"
        />
        <button className="invoer-knop" type="submit" aria-label="Actie toevoegen" disabled={bezig}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      <div className="invoer-onder">
        <span>Voor {naamVan(ctx.collegas, ik)} ·</span>
        <label className="invoer-project">
          <span className="vh">Project</span>
          <select value={gekozen} onChange={(e) => setProjectId(e.target.value)}>
            {!gekozen && <option value="">Kies project</option>}
            {groepen.map((g) => (
              <optgroup key={g.opdrachtgever.id} label={g.opdrachtgever.naam}>
                {g.projecten.map((p) => (
                  <option key={p.id} value={p.id}>{p.naam}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <span>·</span>
        <button type="button" className="status-knop" aria-label={`Soort wisselen, nu ${SOORT[soort]}`} onClick={wisselSoort}>
          <span className="status-pil">{SOORT[soort]}</span>
        </button>
        <span>Inspreken: microfoon op je toetsenbord.</span>
      </div>
    </form>
  );
}

// Een lijst kaarten in de vaste volgorde, zoals Eerst doen bij een opdrachtgever.
export function ActieLijst({ ctx, acties }) {
  return sorteerActies(acties).map((a) => <ActieKaart key={a.id} actie={a} ctx={ctx} />);
}

// Een melding onderin, vijf seconden, eventueel met "Ongedaan maken".
export function useMelding() {
  const [melding, setMelding] = useState(null);
  const timer = useRef(null);

  const toon = useCallback((tekst, ongedaan) => {
    clearTimeout(timer.current);
    if (!tekst) {
      setMelding(null);
      return;
    }
    setMelding({ tekst, ongedaan: ongedaan || null, sleutel: Date.now() });
    timer.current = setTimeout(() => setMelding(null), 5000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  return [melding, toon];
}

export function Melding({ melding }) {
  return (
    <div className="melding-plek" role="status" aria-live="polite">
      {melding && (
        <div className="melding" key={melding.sleutel}>
          <span className="melding-tekst">{melding.tekst}</span>
          {melding.ongedaan && (
            <button className="melding-knop" onClick={melding.ongedaan}>Ongedaan maken</button>
          )}
        </div>
      )}
    </div>
  );
}
