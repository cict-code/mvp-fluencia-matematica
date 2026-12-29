"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { StudentAvatar } from "@/components/avatar";
import { MunicipalFrame } from "@/components/municipal-frame";
import { vidaMatematicaPath } from "@/lib/game-catalog";

const nav: { label: string; href: string; icon: IconName }[] = [
  { label: "Início", href: "/aluno", icon: "home" },
  { label: "Vitrine de Jogos", href: "/aluno/vitrine", icon: "games" },
  { label: "Vida Matemática", href: vidaMatematicaPath, icon: "play" },
  { label: "Atividades", href: "/aluno/atividades", icon: "activities" },
  { label: "Ranking", href: "/aluno/ranking", icon: "ranking" },
  { label: "Perfil", href: "/aluno/perfil", icon: "profile" },
];

const mobileNav = nav.filter((item) => item.href !== "/aluno/perfil");

export function StudentShell({
  children,
  firstName,
  schoolName,
}: {
  children: React.ReactNode;
  firstName: string;
  schoolName: string;
}) {
  const pathname = usePathname();
  return (
    <div className="app-shell">
      <MunicipalFrame
        home="/aluno"
        area="Área do aluno"
        school={schoolName}
        account={
          <Link
            href="/aluno/perfil"
            className="topbar-user"
            aria-label={`Ir para o perfil de ${firstName}`}
          >
            <StudentAvatar size={42} />
            <span>{firstName}</span>
          </Link>
        }
        navigation={
          <nav className="sidebar-nav" aria-label="Navegação do aluno">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${pathname === item.href ? "active" : ""}`}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        }
        mobile={
          <nav className="bottom-nav" aria-label="Navegação do aluno">
            {mobileNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.href === vidaMatematicaPath
                    ? "bottom-link bottom-link-vida"
                    : "bottom-link"
                }
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.href === vidaMatematicaPath ? (
                  <span className="bottom-vida-play">
                    <Icon name="play" size={23} />
                  </span>
                ) : (
                  <Icon name={item.icon} size={21} />
                )}
                <span>
                  {item.label === "Vitrine de Jogos" ? "Jogos" : item.label}
                </span>
              </Link>
            ))}
          </nav>
        }
      >
        <div className="main-content">{children}</div>
      </MunicipalFrame>
    </div>
  );
}
