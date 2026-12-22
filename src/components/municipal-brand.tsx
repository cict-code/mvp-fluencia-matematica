import Image from "next/image";
import mark from "@/assets/logo-branca.webp";

export function MunicipalBrand() {
  return (
    <span className="municipal-brand">
      <Image src={mark} width={80} height={80} alt="" loading="eager" />
      <span>
        Fluência <span>Matemática</span>
      </span>
    </span>
  );
}
