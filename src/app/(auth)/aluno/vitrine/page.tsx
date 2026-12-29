import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { getStudentData } from "@/lib/student-data";
import { showcaseGames, vidaMatematicaPath } from "@/lib/game-catalog";
import { roulettePath } from "@/lib/math-roulette";
import contra from "@/assets/minigame-banners/contra-o-tempo.png";
import tabuada from "@/assets/minigame-banners/tabuada-flash.png";
import styles from "./vitrine.module.css";

const banners = {
  "contra-o-tempo.png": contra,
  "tabuada-flash.png": tabuada,
};

export default function VitrinePage() {
  return (
    <div className={styles.showcase}>
      <h1>Vitrine de Jogos</h1>
      <Link href={vidaMatematicaPath} className={styles.featured}>
        <div className={styles.featuredCopy}>
          <h2>Vida Matemática</h2>
          <p>Pratique matemática em histórias do dia a dia.</p>
          <span className={styles.featuredAction}>
            Jogar <Icon name="arrow" size={16} />
          </span>
        </div>
        <div className={styles.featuredArt}>
          <Image
            src="/games/vida-matematica/feira-cenario.webp"
            alt=""
            fill
            loading="eager"
            sizes="(max-width: 680px) 36vw, (max-width: 1200px) 46vw, 540px"
          />
        </div>
      </Link>
      <section className={styles.otherGames} aria-labelledby="mais-jogos">
        <h2 id="mais-jogos">Mais jogos</h2>
        <Suspense fallback={<p role="status">Carregando jogos…</p>}>
          <Games />
        </Suspense>
      </section>
    </div>
  );
}

async function Games() {
  const { activities } = await getStudentData();

  return (
    <div className={styles.grid}>
      <GameCard
        title="Roleta Matemática"
        description="Gire as roletas e resolva dez contas."
        image="/games/roleta-matematica/operador.webp"
        action={{ href: roulettePath, label: "Jogar" }}
        portrait
      />
      {showcaseGames.map((game) => {
        const available = activities.filter(
          (activity) =>
            activity.game === game.id &&
            activity.state === "Aberta" &&
            !activity.submissionStatus,
        );
        const slug =
          game.id === "TABUADA_FLASH" ? "tabuada-flash" : "contra-o-tempo";
        const action =
          available.length > 1
            ? { href: "/aluno/atividades", label: "Escolher atividade" }
            : available.length === 1
              ? {
                  href: `/aluno/jogos/${slug}/${available[0].id}`,
                  label: "Jogar",
                }
              : undefined;

        return (
          <GameCard
            key={game.id}
            title={game.title}
            description={game.description}
            image={banners[game.bannerFileName]}
            action={action}
          />
        );
      })}
    </div>
  );
}

function GameCard({
  title,
  description,
  image,
  action,
  portrait = false,
}: {
  title: string;
  description: string;
  image: string | StaticImageData;
  action?: { href: string; label: string };
  portrait?: boolean;
}) {
  return (
    <article className={styles.card} data-locked={!action || undefined}>
      <div className={portrait ? styles.portrait : styles.thumbnail}>
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 680px) 112px, (max-width: 1100px) 30vw, 365px"
        />
      </div>
      <div className={styles.cardContent}>
        <h3>{title}</h3>
        <p>{description}</p>
        {action ? (
          <Link
            className={styles.cardAction}
            href={action.href}
            aria-label={`${action.label} · ${title}`}
          >
            {action.label} <Icon name="arrow" size={15} />
          </Link>
        ) : (
          <span className={styles.locked}>
            <Icon name="lock" size={14} /> Sem atividade aberta
          </span>
        )}
      </div>
    </article>
  );
}
