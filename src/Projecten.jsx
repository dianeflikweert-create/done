import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

export const sorteerOpNaam = (a, b) => a.naam.localeCompare(b.naam, 'nl', { sensitivity: 'base' });

// Haalt een lijst met naam en archief op: projecten of opdrachtgevers.
function useLijst(tabel, velden) {
  const [lijst, setLijst] = useState(null);
  const [laadFout, setLaadFout] = useState(false);

  const laad = useCallback(async () => {
    const { data, error } = await supabase.from(tabel).select(velden);
    if (error) {
      setLaadFout(true);
      return false;
    }
    setLaadFout(false);
    setLijst(data.slice().sort(sorteerOpNaam));
    return true;
  }, [tabel, velden]);

  useEffect(() => {
    laad();
  }, [laad]);

  return { lijst, laadFout, laad };
}

export function useProjecten() {
  const { lijst, laadFout, laad } = useLijst('projecten', 'id, naam, soort, opdrachtgever_id, gearchiveerd, gearchiveerd_op');
  return { projecten: lijst, laadFout, laad };
}

export function useOpdrachtgevers() {
  const { lijst, laadFout, laad } = useLijst('opdrachtgevers', 'id, naam, gearchiveerd, gearchiveerd_op');
  return { opdrachtgevers: lijst, laadFout, laad };
}

const DUBBEL = {
  projecten: 'Deze opdrachtgever heeft al een lopend project of onderwerp met deze naam.',
  opdrachtgevers: 'Er is al een lopende opdrachtgever met deze naam.',
};

function wijzigFout(tabel, error) {
  if (error.code === '23505') return DUBBEL[tabel];
  if (error.code === '23514' && (error.message || '').includes('naam')) return 'Geef een naam van hooguit 80 tekens.';
  return 'Opslaan lukte niet. Controleer je internetverbinding en probeer het opnieuw.';
}

const VERVERS_FOUT = 'Opgeslagen, maar Done kan de lijst nu niet verversen. Controleer je internetverbinding en probeer het opnieuw.';

export function datumTekst(iso) {
  return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Een rij die je opent: naam, aantal open, en in rood hoeveel er te laat zijn.
export function Rij({ item, open, telling }) {
  const t = telling(item.id);
  return (
    <button className="project-rij" onClick={() => open(item.id)}>
      <span className="project-naam">{item.naam}</span>
      <span className="project-telling">
        {item.gearchiveerd
          ? `gearchiveerd ${datumTekst(item.gearchiveerd_op)}`
          : t.bekend
            ? `${t.open} open${t.uitgezet ? ` · ${t.uitgezet} uitgezet` : ''}`
            : ''}
      </span>
      {!item.gearchiveerd && t.laat > 0 && <span className="project-laat">{t.laat} te laat</span>}
    </button>
  );
}

// Een naam typen en toevoegen: een opdrachtgever, of een project of onderwerp.
export function NieuwItem({ tabel, velden, label, laad }) {
  const [naam, setNaam] = useState('');
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const id = `nieuw-${tabel}-${label.replace(/\W/g, '')}`;

  async function voegToe(e) {
    e.preventDefault();
    const n = naam.trim();
    if (!n) return;
    setBezig(true);
    setFout('');
    const { error } = await supabase.from(tabel).insert({ ...velden, naam: n });
    setBezig(false);
    if (error) {
      setFout(wijzigFout(tabel, error));
      return;
    }
    setNaam('');
    if (!(await laad())) setFout(VERVERS_FOUT);
  }

  return (
    <form onSubmit={voegToe} noValidate>
      <div className="nieuw-rij">
        <label htmlFor={id} className="vh">{label}</label>
        <input
          id={id}
          className="nieuw-veld"
          value={naam}
          maxLength={80}
          enterKeyHint="done"
          onChange={(e) => {
            setNaam(e.target.value);
            setFout('');
          }}
          placeholder={label}
        />
        <button className="knop-zacht" type="submit" disabled={bezig}>Toevoegen</button>
      </div>
      {fout && <div className="fout" role="alert">{fout}</div>}
    </form>
  );
}

// De projecten en onderwerpen van één opdrachtgever.
export function ProjectenLijst({ projecten, opdrachtgever, laad, open, telling }) {
  const van = projecten.filter((p) => p.opdrachtgever_id === opdrachtgever.id);
  const lopend = van.filter((p) => !p.gearchiveerd);
  const archief = van.filter((p) => p.gearchiveerd);
  const nieuw = !opdrachtgever.gearchiveerd;
  const tijdelijk = lopend.filter((p) => p.soort === 'tijdelijk');
  const doorlopend = lopend.filter((p) => p.soort === 'doorlopend');

  return (
    <>
      {(nieuw || tijdelijk.length > 0) && <h2 className="blok-kop blok-kop-ruim">PROJECTEN</h2>}
      {tijdelijk.map((p) => (
        <Rij key={p.id} item={p} open={open} telling={telling} />
      ))}
      {nieuw && (
        <NieuwItem tabel="projecten" velden={{ soort: 'tijdelijk', opdrachtgever_id: opdrachtgever.id }} label="Nieuw project" laad={laad} />
      )}

      {(nieuw || doorlopend.length > 0) && <h2 className="blok-kop blok-kop-ruim">ONDERWERPEN</h2>}
      {doorlopend.map((p) => (
        <Rij key={p.id} item={p} open={open} telling={telling} />
      ))}
      {nieuw && (
        <NieuwItem tabel="projecten" velden={{ soort: 'doorlopend', opdrachtgever_id: opdrachtgever.id }} label="Nieuw onderwerp" laad={laad} />
      )}

      {archief.length > 0 && (
        <details className="archief">
          <summary>Gearchiveerd · {archief.length}</summary>
          <div className="archief-lijst">
            {archief.map((p) => (
              <Rij key={p.id} item={p} open={open} telling={telling} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}

// Naam wijzigen, archiveren en terugzetten, onder de lijst van een
// opdrachtgever of een project.
export function Beheer({ tabel, item, laad, archiveerbaar, archiefUitleg }) {
  const [modus, setModus] = useState('');
  const [naam, setNaam] = useState(item.naam);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  async function wijzig(velden) {
    setBezig(true);
    setFout('');
    const { error } = await supabase.from(tabel).update(velden).eq('id', item.id);
    setBezig(false);
    if (error) {
      const terug = velden.gearchiveerd === false && error.code === '23505';
      setFout(wijzigFout(tabel, error) + (terug ? ' Wijzig eerst de naam, dan kun je terugzetten.' : ''));
      return false;
    }
    setModus('');
    if (!(await laad())) setFout(VERVERS_FOUT);
    return true;
  }

  async function bewaarNaam(e) {
    e.preventDefault();
    const n = naam.trim();
    if (!n || n === item.naam) {
      setModus('');
      setNaam(item.naam);
      return;
    }
    await wijzig({ naam: n });
  }

  return (
    <div className="project-beheer">
      {modus === 'naam' ? (
        <form className="kaart" onSubmit={bewaarNaam} noValidate>
          <div className="veld">
            <label htmlFor={`naam-${item.id}`}>Naam</label>
            <input
              id={`naam-${item.id}`}
              value={naam}
              maxLength={80}
              autoFocus
              onChange={(e) => {
                setNaam(e.target.value);
                setFout('');
              }}
            />
          </div>
          {fout && <div className="fout" role="alert">{fout}</div>}
          <div className="knoppen">
            <button className="knop" type="submit" disabled={bezig}>Opslaan</button>
            <button
              className="knop-wit"
              type="button"
              onClick={() => {
                setModus('');
                setNaam(item.naam);
                setFout('');
              }}
            >
              Annuleren
            </button>
          </div>
        </form>
      ) : modus === 'archiveren' ? (
        <div className="kaart">
          <p>Weet je het zeker? {archiefUitleg}</p>
          {fout && <div className="fout" role="alert">{fout}</div>}
          <div className="knoppen">
            <button className="knop" disabled={bezig} onClick={() => wijzig({ gearchiveerd: true })}>Ja, archiveren</button>
            <button className="knop-wit" onClick={() => { setModus(''); setFout(''); }}>Annuleren</button>
          </div>
        </div>
      ) : (
        <>
          <button className="knop-tekst" onClick={() => { setNaam(item.naam); setModus('naam'); }}>Naam wijzigen</button>
          {item.gearchiveerd ? (
            <>
              <p className="uitleg">Gearchiveerd op {datumTekst(item.gearchiveerd_op)}.</p>
              <button className="knop" disabled={bezig} onClick={() => wijzig({ gearchiveerd: false })}>Terugzetten</button>
            </>
          ) : (
            archiveerbaar && <button className="knop-tekst" onClick={() => setModus('archiveren')}>Archiveren</button>
          )}
          {fout && <div className="fout" role="alert">{fout}</div>}
        </>
      )}
    </div>
  );
}
