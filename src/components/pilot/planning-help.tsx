import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { ModalLayer } from "@/components/modal-layer";
import s from "./pilot.module.css";

const slides = [
  {
    title: "O que é a lista de planejamento?",
    scene: "compra-sala-aula",
    sprite: "fernanda-apontando",
    content: (
      <>
        <p>
          Cada linha mostra uma habilidade da Base Nacional Comum Curricular (BNCC)
          prevista para a turma naquele bimestre. EF01MA13 e EF01MA14 são exemplos
          de códigos que identificam essas habilidades.
        </p>
        <p>Abra a linha e escolha a situação que corresponde à sua aula.</p>
        <p><strong>Pendente</strong> — Você ainda vai planejar como trabalhar essa habilidade.</p>
        <p><strong>Planejada</strong> — Você já preparou a aula ou atividade para trabalhar essa habilidade.</p>
        <p><strong>Trabalhada</strong> — Você já ensinou ou revisou essa habilidade com a turma.</p>
      </>
    ),
  },
  {
    title: "Por que manter os status atualizados?",
    scene: "horta-sala-projetos",
    sprite: "keven-apontando",
    content: (
      <>
        <p>
          Mantenha os status atualizados para facilitar o acompanhamento da turma
          pela coordenação e pela Secretaria. Assim fica claro quais habilidades
          estão pendentes, quais já foram planejadas e quais foram trabalhadas em sala.
        </p>
        <p>
          <strong>IMPORTANTE:</strong> além disso, ao marcar uma habilidade como
          <strong> Trabalhada</strong>, você libera fases do Vida Matemática para
          os alunos da turma praticarem o que aprenderam em sala.
        </p>
      </>
    ),
  },
  {
    title: "O que é o Vida Matemática?",
    scene: "feira-cenario",
    sprite: "fernanda-pensando",
    content: (
      <>
        <p>
          É um jogo que os alunos podem abrir na vitrine do Fluência Matemática.
          Com Souzinha ou Mariana, eles resolvem problemas para avançar na história.
          Na feira, por exemplo, calculam o preço das compras e conferem o troco.
        </p>
        <p>
          <strong>Exemplo de missão.</strong> Ao estudar figuras geométricas
          espaciais (EF01MA13), a turma ajuda Mariana a organizar uma entrega.
          O desafio é reconhecer a forma de uma esfera na bola e a de um bloco
          retangular na caixa.
        </p>
      </>
    ),
  },
];

export function PlanningHelp() {
  const [index, setIndex] = useState<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = index === null ? null : slides[index];
  const close = () => setIndex(null);
  const move = (step: number) => setIndex((current) => current === null ? null :
    Math.max(0, Math.min(slides.length - 1, current + step)));

  return (
    <>
      <button type="button" aria-label="Ajuda do planejamento" aria-haspopup="dialog"
        className={s.helpTrigger} onClick={() => setIndex(0)}>
        <Icon name="circle-question-mark" size={23} />
      </button>
      {slide && index !== null && (
        <ModalLayer label="Ajuda do planejamento" className={s.observationLayer} dismiss={close}>
          <section className={s.helpCard} onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              move(event.key === "ArrowRight" ? 1 : -1);
            }
          }}>
            <header className={s.helpHeader}>
              <strong>Guia do planejamento</strong>
              <button type="button" onClick={close} aria-label="Fechar ajuda">×</button>
            </header>
            <div className={s.helpBody} key={index}
              onTouchStart={(event) => {
                const point = event.touches[0];
                touch.current = { x: point.clientX, y: point.clientY };
              }}
              onTouchCancel={() => { touch.current = null; }}
              onTouchEnd={(event) => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const point = event.changedTouches[0];
                const dx = point.clientX - start.x;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(point.clientY - start.y)) move(dx < 0 ? 1 : -1);
              }}>
              <div className={s.helpScene}>
                <Image src={'/games/vida-matematica/' + slide.scene + '.webp'} alt="" fill sizes="(max-width: 640px) 95vw, 600px" />
                <Image src={'/games/vida-matematica/sprites/' + slide.sprite + '.webp'} alt="" width={150} height={170} />
              </div>
              <div className={s.helpCopy}>
                <h2>{slide.title}</h2>
                {slide.content}
              </div>
            </div>
            <footer className={s.helpFooter}>
              <span aria-live="polite" aria-atomic="true">{index + 1} de {slides.length}<span className={s.helpAnnouncement}> · {slide.title}</span></span>
              <button type="button" disabled={index === 0} onClick={() => move(-1)}>Anterior</button>
              <button type="button" className={s.primary} onClick={index === slides.length - 1 ? close : () => move(1)}>
                {index === slides.length - 1 ? "Concluir" : "Próximo"}
              </button>
            </footer>
          </section>
        </ModalLayer>
      )}
    </>
  );
}
