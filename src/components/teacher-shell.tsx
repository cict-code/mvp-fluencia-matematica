"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { Icon, type IconName } from "@/components/icons";
import { rouletteReportPath } from "@/lib/math-roulette";
import { MunicipalFrame, StaffIdentity } from "@/components/municipal-frame";
import { TeacherProvider, type TeacherIdentity } from "@/lib/teacher-demo";

const baseNav: { href: string; label: string; icon: IconName }[] = [
  { href: "/professor/dashboard", label: "Dashboard", icon: "chart" },
  { href: rouletteReportPath, label: "Roleta Matemática", icon: "games" },
  { href: "/professor/atividades", label: "Atividades", icon: "activities" },
  {
    href: "/professor/banco-de-questoes",
    label: "Banco de questões",
    icon: "classes",
  },
  { href: "/professor/turmas", label: "Minhas turmas", icon: "users" },
];
export function TeacherShell({
  pilot,
  identity,
  children,
}: {
  pilot: boolean;
  identity: TeacherIdentity;
  children: React.ReactNode;
}) {
  const navigation = pilot
    ? [
        ...baseNav,
        {
          href: "/professor/matriz-curricular",
          label: "Matriz curricular",
          icon: "calendar" as const,
        },
      ]
    : baseNav;
  const pathname = usePathname();
  const content =
    pathname.startsWith("/professor/dashboard") ||
    pathname === rouletteReportPath ||
    pathname === "/professor/fluencia" ||
    pathname.startsWith("/professor/matriz-curricular") ? (
      children
    ) : (
      <TeacherProvider identity={identity}>{children}</TeacherProvider>
    );
  return (
    <div className="teacher-shell">
      <MunicipalFrame
        home="/professor/dashboard"
        area="Área do professor"
        school={identity.schoolName}
        account={<StaffIdentity {...identity} role="Professor(a)" />}
        navigation={
          <nav className="teacher-nav" aria-label="Navegação do professor">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname.startsWith(item.href) ? "active" : ""}
                aria-current={
                  pathname.startsWith(item.href) ? "page" : undefined
                }
              >
                <Icon name={item.icon} size={19} />
                {item.label}
              </Link>
            ))}
          </nav>
        }
        mobile={
          <nav
            className="teacher-bottom-nav"
            data-pilot={pilot || undefined}
            aria-label="Navegação do professor no celular"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={
                  pathname.startsWith(item.href) ? "page" : undefined
                }
                className={pathname.startsWith(item.href) ? "active" : ""}
              >
                <Icon name={item.icon} size={20} />
                <span>
                  {item.label === "Banco de questões"
                    ? "Questões"
                    : item.href === rouletteReportPath
                      ? "Roleta"
                      : item.icon === "calendar"
                        ? "Matriz"
                        : item.icon === "users" && pilot
                          ? "Turmas"
                          : item.label}
                </span>
              </Link>
            ))}
          </nav>
        }
      >
        {content}
      </MunicipalFrame>
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
