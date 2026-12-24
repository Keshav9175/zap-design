import { useEffect, useRef, type ReactNode } from 'react';
import { BrowserRouter, Link, useLocation } from 'react-router';
import { ArrowRight, ChevronLeft, LockKeyhole } from 'lucide-react';
import { ButtonLink, Logo, ZapKartProvider } from '@/zapkart';
import { markSeen } from './seen';
import './start.css';

const WEB = 'zapkart-shop.vercel.app';
const ADMIN = 'zapkart-shop-admin.vercel.app';

const Shot = ({ name, className }: { name: string; className?: string }) => (
  <img className={className} src={`/images/start/${name}.webp`} alt="" width={1280} height={800} />
);

/** A screen inside a browser window, with its real address: this one is live. */
const LiveShot = ({ name, address }: { name: string; address: string }) => (
  <div className="st-window"><span className="st-address">{address}</span><Shot name={name} /></div>
);

const NeedsLogin = () => (
  <p className="st-note"><LockKeyhole aria-hidden />You need an ID and password to open the admin portal.</p>
);

interface ChoiceProps { title: string; text: string; art: ReactNode; tint: 'mint' | 'sky' | 'butter'; note?: ReactNode; children: ReactNode }

function Choice({ title, text, art, tint, note, children }: ChoiceProps) {
  return (
    <li className="st-card">
      <div className={`st-art st-art--${tint}`} aria-hidden>{art}</div>
      <div className="st-body">
        <h2>{title}</h2>
        <p>{text}</p>
        {note}
        <div className="st-actions">{children}</div>
      </div>
    </li>
  );
}

function VersionChoice() {
  return (
    <>
      <Choice
        title="ZapKart designs" text="Click through the screens with sample data. No password needed." tint="mint"
        art={<><Shot name="web" className="st-shot st-shot--back" /><Shot name="admin" className="st-shot st-shot--front" /></>}
      >
        <ButtonLink className="st-main" href="/" onClick={markSeen} variant="primary" size="lg" iconEnd={ArrowRight}>View designs</ButtonLink>
        <ButtonLink className="st-side" href="/admin" onClick={markSeen} variant="ghost" size="lg">Admin design</ButtonLink>
      </Choice>
      <Choice title="Developer version" text="Use the working website and admin portal." tint="sky" note={<NeedsLogin />} art={<LiveShot name="admin-login" address={ADMIN} />}>
        <ButtonLink className="st-main" as={Link} to="/start/developer" size="lg" iconEnd={ArrowRight}>View developer version</ButtonLink>
      </Choice>
    </>
  );
}

function DeveloperChoice() {
  return (
    <>
      <Choice title="ZapKart Web" text="The shop customers use to browse and order groceries." tint="butter" art={<LiveShot name="web" address={WEB} />}>
        <ButtonLink className="st-main" href={`https://${WEB}/`} variant="primary" size="lg" iconEnd={ArrowRight}>Open ZapKart Web</ButtonLink>
      </Choice>
      <Choice title="ZapKart Admin" text="The portal staff use to run orders, stock and stores." tint="sky" note={<NeedsLogin />} art={<LiveShot name="admin-login" address={ADMIN} />}>
        <ButtonLink className="st-main" href={`https://${ADMIN}/`} variant="primary" size="lg" iconEnd={ArrowRight}>Open ZapKart Admin</ButtonLink>
      </Choice>
    </>
  );
}

function Start() {
  const developer = useLocation().pathname.startsWith('/start/developer');
  const title = developer ? 'Which one do you want to open?' : 'What do you want to see?';
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef(developer);

  useEffect(() => {
    document.title = `${developer ? 'Developer version' : 'Start'} | ZapKart`;
    if (last.current === developer) return;
    // Moving between the two steps: start reading from the new title
    last.current = developer;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [developer]);

  return (
    <div className="st-page">
      <header className="st-top"><Logo size="lg" /></header>
      <main className="st-main-area">
        <div className="st-head">
          {developer && <Link className="st-back" to="/start"><ChevronLeft aria-hidden />Back</Link>}
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
        </div>
        <ul className="st-cards" key={String(developer)}>{developer ? <DeveloperChoice /> : <VersionChoice />}</ul>
      </main>
    </div>
  );
}

/** First screen of the site: the designs, or the live developer version. */
export default function StartPage() {
  return <ZapKartProvider defaultTheme="light"><BrowserRouter><Start /></BrowserRouter></ZapKartProvider>;
}
