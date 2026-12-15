import Image from "next/image";
import { ArrowUpRight, BarChart3, Check, CircleDollarSign, Network, Users } from "lucide-react";

export const projectVisuals: Record<string, { category: string; impact: string; alt?: string }> = {
  "battle-ship": { category: "Family games · Full stack", impact: "Pass-and-play Battleship with room codes", alt: "Battle Ship family game board" },
  micro1: { category: "AI talent · Full stack", impact: "Referrals, operations, and payouts" },
  aktusai: { category: "AI real estate · Web", impact: "Financial modeling and scenario analysis" },
  flipgive: { category: "Fintech · Web & mobile", impact: "Millions of page views", alt: "FlipGive team fundraising website" },
  autochek: { category: "Marketplace · Web", impact: "Frontend lead", alt: "Autochek Africa car marketplace" },
  podopolo: { category: "Social audio · Mobile", impact: "React Native and Storybook", alt: "Podopolo podcast discovery screen" },
  bundul: { category: "Product development · Mobile", impact: "Shipped to both app stores", alt: "Bundul mobile app screen" },
};

export function ProjectArtwork({ slug, caseStudy = false }: { slug: string; caseStudy?: boolean }) {
  const style = `${caseStudy ? "case-art" : "project-art"} brand-${slug}`;
  const alt = projectVisuals[slug]?.alt;

  if (slug === "battle-ship") {
    return (
      <div className={style}>
        <Image
          src="/portfolio/battle-ship.jpg"
          width={1200}
          height={720}
          alt={alt ?? "Battle Ship family game board"}
          sizes={caseStudy ? "(max-width: 760px) 92vw, 54vw" : "(max-width: 760px) 90vw, 32vw"}
          preload={caseStudy}
        />
      </div>
    );
  }

  if (alt) {
    return (
      <div className={style}>
        <Image
          src={`/portfolio/${slug}.webp`}
          width={800}
          height={520}
          alt={alt}
          sizes={caseStudy ? "(max-width: 760px) 92vw, 54vw" : "(max-width: 760px) 90vw, 32vw"}
          preload={caseStudy}
        />
      </div>
    );
  }

  return (
    <div className={`${style} illustrated-project`} aria-hidden="true">
      {slug === "micro1" ? (
        <div className="diagram-art">
          <div><Users size={25} /><span>Referral</span></div>
          <i /><div><Network size={25} /><span>Operations</span></div>
          <i /><div><CircleDollarSign size={25} /><span>Payout</span></div>
        </div>
      ) : (
        <div className="model-art">
          <div className="model-chart">
            <div><BarChart3 size={17} /> Cash flow <ArrowUpRight size={14} /></div>
            <div>{[37, 59, 48, 78, 66, 91, 83, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
          </div>
          <div className="model-note"><Check size={15} /> Scenario modeled</div>
        </div>
      )}
    </div>
  );
}
