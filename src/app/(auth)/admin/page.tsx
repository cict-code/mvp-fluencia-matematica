import { MunicipalBrand } from "@/components/municipal-brand";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export default function AdminPage() {
  return (
    <Suspense fallback={<p role="status">Carregando...</p>}>
      <AdminContent />
    </Suspense>
  );
}
async function AdminContent() {
  const user = await requireRole("ADMIN");
  return (
    <main className="account-page">
      <div>
        <header>
          <MunicipalBrand />
        </header>
        <h1>Olá, {user.firstName}</h1>
        <p>A área administrativa está em construção.</p>
        <LogoutButton className="button button-primary" />
      </div>
    </main>
  );
}
