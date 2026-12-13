"use client";

import { useI18n } from "./I18nProvider";
import FortyTwoTerminal from "./FortyTwoTerminal";
import OrbitSky from "./OrbitSky";
import DeepSpaceAudio from "./DeepSpaceAudio";

function Mainframe() {
  return (
    <label className="cosmic-machine" htmlFor="q42-question" aria-hidden="true">
      <svg viewBox="0 0 700 560" fill="none">
        <defs>
          <filter id="night42" colorInterpolationFilters="sRGB">
            <feColorMatrix values=".72 0 0 0 .005  0 .83 0 0 .025  0 0 .96 0 .045  0 0 0 1 0" />
            <feGaussianBlur stdDeviation=".45" />
          </filter>
          <linearGradient id="bridge42" x2="0" y2="1">
            <stop stopColor="#88afbb" />
            <stop offset=".2" stopColor="#385463" />
            <stop offset="1" stopColor="#031420" />
          </linearGradient>
          <radialGradient id="halo42">
            <stop stopColor="#efffff" stopOpacity=".87" />
            <stop offset=".34" stopColor="#91d5e9" stopOpacity=".44" />
            <stop offset="1" stopColor="#497897" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="350" cy="315" rx="350" ry="256" fill="url(#halo42)" opacity=".54" />
        <image href="/images/42/terminal-night.webp" x="105" y="13" width="490" height="367.5" filter="url(#night42)" />
        <text x="345" y="213" textAnchor="middle" className="machine-answer">42</text>
        <ellipse cx="350" cy="386" rx="282" ry="53" fill="url(#halo42)" opacity=".67" />
        <path d="M326 405H374L526 560H174Z" fill="url(#bridge42)" />
        <path d="M326 405 174 560M374 405 526 560" stroke="#95c7d0" strokeOpacity=".52" />
        <path d="M346 432 337 529H363L354 432Z" fill="#061523" opacity=".55" />
        <g fill="#06111b" stroke="#b4dbe4" strokeWidth=".8">
          <circle cx="350" cy="382" r="5.4" />
          <path d="M345 388Q350 386 355 388L359 392 363 405 360 406 355 396 356 409 355 432H351L350 412 348 432H344L344 409 345 396 341 408 338 407 341 392Z" />
        </g>
      </svg>
    </label>
  );
}

export default function FortyTwoQuestionHeader() {
  const zh = useI18n().locale === "zh";
  return (
    <header className="q42-questions-header container">
      <div className="q42-stars" aria-hidden="true" />
      <OrbitSky />
      <Mainframe />
      <div className="q42-questions-copy">
        <p className="machine-caption">{zh ? "如果宇宙级的计算机终会降临" : "If a cosmic computer arrives one day"}</p>
        <h1>{zh ? <>她会拨开时空，<br />重走来时的路吗？</> : <>Will she part space and time<br />to retrace her steps?</>}</h1>
        <p>{zh ? <>我们留下的疑问，<br />路过的 AI 会带来怎样的新启发？</> : "What new light might a passing AI shed on the questions we leave behind?"}</p>
        <div className="horizon-actions">
          <FortyTwoTerminal zoom />
          <a className="q42-browse" href="#questions">{zh ? "浏览问答" : "Browse questions"} ↓</a>
        </div>
      </div>
      <DeepSpaceAudio zh={zh} />
    </header>
  );
}
