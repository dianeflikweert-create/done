import { Beheer, NieuwItem, ProjectenLijst, Rij } from './Projecten.jsx';
import { ActieLijst, isEerstDoen } from './Acties.jsx';

// Beginscherm: alle opdrachtgevers op alfabet, met hun tellingen.
export function OpdrachtgeversLijst({ opdrachtgevers, laad, open, telling }) {
  const lopend = opdrachtgevers.filter((o) => !o.gearchiveerd);
  const archief = opdrachtgevers.filter((o) => o.gearchiveerd);

  return (
    <>
      {lopend.map((o) => (
        <Rij key={o.id} item={o} open={open} telling={telling} />
      ))}
      <NieuwItem tabel="opdrachtgevers" velden={{}} label="Nieuwe opdrachtgever" laad={laad} />

      {archief.length > 0 && (
        <details className="archief">
          <summary>Gearchiveerd · {archief.length}</summary>
          <div className="archief-lijst">
            {archief.map((o) => (
              <Rij key={o.id} item={o} open={open} telling={telling} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}

// Eén opdrachtgever: bovenaan wat eerst moet, daaronder de projecten en
// onderwerpen, onderaan naam wijzigen en archiveren.
export function OpdrachtgeverScherm({ ctx, opdrachtgever, laadOpdrachtgevers, laadProjecten, openProject, telling }) {
  const projectIds = new Set(ctx.projecten.filter((p) => p.opdrachtgever_id === opdrachtgever.id).map((p) => p.id));
  const eerst = ctx.acties.filter((a) => projectIds.has(a.project_id) && isEerstDoen(a));

  return (
    <>
      {!opdrachtgever.gearchiveerd && (
        <section className="groep">
          <h2 className="blok-kop">EERST DOEN · {eerst.length}</h2>
          {eerst.length > 0 ? (
            <ActieLijst ctx={ctx} acties={eerst} />
          ) : (
            <p className="uitleg-klein">Niets met prioriteit hoog, een deadline deze week of te laat.</p>
          )}
        </section>
      )}

      <ProjectenLijst
        projecten={ctx.projecten}
        opdrachtgever={opdrachtgever}
        laad={laadProjecten}
        open={openProject}
        telling={telling}
      />

      <div className="beheer-ruim">
        <Beheer
          tabel="opdrachtgevers"
          item={opdrachtgever}
          laad={laadOpdrachtgevers}
          archiveerbaar
          archiefUitleg="De opdrachtgever gaat naar de lijst Gearchiveerd op het beginscherm. Daar kun je hem terugzetten. Zolang hij gearchiveerd is, kun je er geen acties aan toevoegen. Acties die nog openstaan, blijven zichtbaar bij Alles."
        />
      </div>
    </>
  );
}
