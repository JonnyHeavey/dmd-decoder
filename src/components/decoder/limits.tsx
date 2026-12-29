import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";

const LIMITS = [
  {
    title: "It is a rule of thumb, not a diagnosis",
    body: "The reading-frame rule matches what doctors see in roughly nine out of ten people with a deletion. A diagnosis of Duchenne or Becker is made by a specialist from symptoms, examination and tests, not from the deletion alone.",
  },
  {
    title: "There are well-known exceptions",
    body: "Some out-of-frame deletions, such as exons 3–7, are often milder than the rule predicts. Some in-frame deletions are more severe, especially very large ones or those affecting the ends of the protein.",
  },
  {
    title: "It only covers whole-exon deletions",
    body: "Duplications, changes to single letters, and changes inside an exon or between exons are not covered here, even though they can also cause Duchenne or Becker.",
  },
  {
    title: "Exon numbers follow the standard reference",
    body: "Exons are numbered 1–79 for the full-length muscle form of dystrophin (Dp427m, NM_004006), which is the numbering genetic reports use.",
  },
] as const;

export function Limits() {
  return (
    <Panel id="limits" className="scroll-mt-20">
      <PanelHeader
        title="What this tool cannot tell you"
        description="This is an educational aid for understanding a genetic report. Please talk to your neuromuscular team or a genetic counsellor about what a result means for you or your child."
      />
      <PanelBody>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {LIMITS.map(({ title, body }) => (
            <div key={title}>
              <dt className="text-sm font-medium">{title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-pretty text-muted-foreground">
                {body}
              </dd>
            </div>
          ))}
        </dl>
      </PanelBody>
    </Panel>
  );
}
