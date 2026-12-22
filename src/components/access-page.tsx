import Image from "next/image";
import hero from "@/assets/hero-explorer.png";
import { MunicipalBrand } from "./municipal-brand";

export function AccessPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="access-page">
      <div className="access-brand">
        <MunicipalBrand />
        <div className="access-copy">
          <strong>Explore a matemática no seu ritmo.</strong>
          <p>Novas descobertas, jogos e conquistas esperam por você.</p>
        </div>
        <Image
          className="access-art"
          loading="eager"
          src={hero}
          alt=""
          sizes="(max-width: 800px) 0px, 440px"
        />
      </div>
      <div className="access-body">
        <section className="auth-form">{children}</section>
        <small>© 2026 Fluência Matemática</small>
      </div>
    </main>
  );
}
