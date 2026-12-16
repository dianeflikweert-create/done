import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const sorteer = (a, b) => a.naam.localeCompare(b.naam, 'nl', { sensitivity: 'base' });

export function useProjecten() {
  const [projecten, setProjecten] = useState(null);
  const [laadFout, setLaadFout] = useState(false);

  const laad = useCallback(async () => {
    const { data, error } = await supabase
      .from('projecten')
      .select('id, naam, soort, gearchiveerd, gearchiveerd_op');
    if (error) {
      setLaadFout(true);
      return false;
    }
    setLaadFout(false);
    setProjecten(data.slice().sort(sorteer));
    return true;
  }, []);

  useEffect(() => {
    laad();
  }, [laad]);

  return { projecten, laadFout, laad };
}

function wijzigFout(error) {
  if (error.code === '23505') return 'Er is al een lopend project of thema met deze naam.';
  if (error.code === '23514' && (error.message || '').includes('naam')) return 'Geef een naam van hooguit 80 tekens.';
  return 'Opslaan lukte niet. Controleer je internetverbinding en probeer het opnieuw.';
}

const VERVERS_FOUT = 'Opgeslagen, maar Done kan de lijst nu niet verversen. Controleer je internetverbinding en open Projecten opnieuw.';

function datumTekst(iso) {
  return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ProjectenLijst({ projecten, laadFout, laad, open, telling }) {
  if (laadFout) {
    return (
      <>
        <p className="leeg">Done kan de projecten nu niet ophalen. Controleer je internetverbinding.</p>
        <button className="knop" onClick={laad}>Opnieuw proberen</button>
      </>
    );
  }
  if (!projecten) return null;

  const lopend = projecten.filter((p) => !p.gearchiveerd);
  const archief = projecten.filter((p) => p.gearchiveerd);

  return (
    <>
      <h2 className="blok-kop">TIJDELIJKE PROJECTEN</h2>
      {lopend.filter((p) => p.soort === 'tijdelijk').map((p) => (
        <ProjectRij key={p.id} project={p} open={open} telling={telling} />
      ))}
      <NieuwProject soort="tijdelijk" label="Nieuw tijdelijk project" laad={laad} />

      <h2 className="blok-kop blok-kop-ruim">DOORLOPENDE THEMA'S</h2>
      {lopend.filter((p) => p.soort === 'doorlopend').map((p) => (
        <ProjectRij key={p.id} project={p} open={open} telling={telling} />
      ))}
      <NieuwProject soort="doorlopend" label="Nieuw doorlopend thema" laad={laad} />

      {archief.length > 0 && (
        <details className="archief">
          <summary>Gearchiveerd · {archief.length}</summary>
          <div className="archief-lijst">
            {archief.map((p) => (
              <ProjectRij key={p.id} project={p} open={open} telling={telling} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}

function ProjectRij({ project, open, telling }) {
  const t = telling(project.id);
  return (
    <button className="project-rij" onClick={() => open(project.id)}>
      <span className="project-naam">{project.naam}</span>
      <span className="project-telling">
        {project.gearchiveerd ? `gearchiveerd ${datumTekst(project.gearchiveerd_op)}` : t.bekend ? `${t.open} open` : ''}
      </span>
      {!project.gearchiveerd && t.laat > 0 && <span className="project-laat">{t.laat} te laat</span>}
    </button>
  );
}

function NieuwProject({ soort, label, laad }) {
  const [naam, setNaam] = useState('');
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const id = `nieuw-${soort}`;

  async function voegToe(e) {
    e.preventDefault();
    const n = naam.trim();
    if (!n) return;
    setBezig(true);
    setFout('');
    const { error } = await supabase.from('projecten').insert({ naam: n, soort });
    setBezig(false);
    if (error) {
      setFout(wijzigFout(error));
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

export function ProjectScherm({ project, laad, children }) {
  const [modus, setModus] = useState('');
  const [naam, setNaam] = useState(project.naam);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  async function wijzig(velden) {
    setBezig(true);
    setFout('');
    const { error } = await supabase.from('projecten').update(velden).eq('id', project.id);
    setBezig(false);
    if (error) {
      setFout(wijzigFout(error));
      return false;
    }
    setModus('');
    if (!(await laad())) setFout(VERVERS_FOUT);
    return true;
  }

  async function bewaarNaam(e) {
    e.preventDefault();
    const n = naam.trim();
    if (!n || n === project.naam) {
      setModus('');
      setNaam(project.naam);
      return;
    }
    await wijzig({ naam: n });
  }

  return (
    <>
      {children}

      <div className="project-beheer">
        {modus === 'naam' ? (
          <form className="kaart" onSubmit={bewaarNaam} noValidate>
            <div className="veld">
              <label htmlFor="projectnaam">Naam</label>
              <input
                id="projectnaam"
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
                  setNaam(project.naam);
                  setFout('');
                }}
              >
                Annuleren
              </button>
            </div>
          </form>
        ) : modus === 'archiveren' ? (
          <div className="kaart">
            <p>Weet je het zeker? Het project gaat naar de lijst Gearchiveerd onder Projecten. Daar kun je het terugzetten.</p>
            {fout && <div className="fout" role="alert">{fout}</div>}
            <div className="knoppen">
              <button className="knop" disabled={bezig} onClick={() => wijzig({ gearchiveerd: true })}>Ja, archiveren</button>
              <button className="knop-wit" onClick={() => { setModus(''); setFout(''); }}>Annuleren</button>
            </div>
          </div>
        ) : (
          <>
            <button className="knop-tekst" onClick={() => { setNaam(project.naam); setModus('naam'); }}>Naam wijzigen</button>
            {project.gearchiveerd ? (
              <>
                <p className="uitleg">Gearchiveerd op {datumTekst(project.gearchiveerd_op)}.</p>
                <button className="knop" disabled={bezig} onClick={() => wijzig({ gearchiveerd: false })}>Terugzetten</button>
              </>
            ) : (
              project.soort === 'tijdelijk' && (
                <button className="knop-tekst" onClick={() => setModus('archiveren')}>Archiveren</button>
              )
            )}
            {fout && <div className="fout" role="alert">{fout}</div>}
          </>
        )}
      </div>
    </>
  );
}
