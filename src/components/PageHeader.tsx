import Image from 'next/image';

export function PageHeader(props: {
  eyebrow: string;
  title: string;
  lede: string;
  art:
    | 'calendar'
    | 'journal0'
    | 'astronaut'
    | 'pack'
    | 'trophy'
    | 'engineering0'
    | 'it0'
    | 'academic0'
    | 'mark';
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-sky">
      <div className="page-sky-copy">
        <span className="sky-label">{props.eyebrow}</span>
        <h1>{props.title}</h1>
        {props.lede && <p>{props.lede}</p>}
        {props.actions}
      </div>
      <div className="page-sky-art" aria-hidden="true">
        <Image src={`/pixel/${props.art}.png`} width={224} height={192} unoptimized alt="" />
      </div>
    </header>
  );
}
