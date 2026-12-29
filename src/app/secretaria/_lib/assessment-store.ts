"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  assessmentStatus,
  checkQuestions,
  checkSchedule,
  type Assessment,
} from "./assessment";
import { assessmentsDemo, fakeSchoolResults } from "./assessment-samples";

const profileKey = "fluencia-secretaria-demo:gestao";
const profileEvent = "fluencia-secretaria-demo:perfil";
let memoryProfile = false;

function isManager() {
  try {
    return window.sessionStorage.getItem(profileKey) === "yes";
  } catch {
    return memoryProfile;
  }
}
function subscribeProfile(listener: () => void) {
  window.addEventListener(profileEvent, listener);
  return () => window.removeEventListener(profileEvent, listener);
}
export function useDemoManager() {
  return useSyncExternalStore(subscribeProfile, isManager, () => false);
}
export function setDemoManager(active: boolean) {
  memoryProfile = active;
  try {
    window.sessionStorage.setItem(profileKey, active ? "yes" : "no");
  } catch {}
  window.dispatchEvent(new Event(profileEvent));
}

const eventName = "fluencia-secretaria-demo:avaliacoes";
const records = "avaliacoes";
function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!window.indexedDB)
      return reject(new Error("O armazenamento local está indisponível."));
    const request = window.indexedDB.open("fluencia-secretaria-demo", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(records, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error("Não foi possível abrir o armazenamento deste navegador."),
      );
  });
}

async function readRecords() {
  const db = await openDb();
  try {
    return await new Promise<Assessment[]>((resolve, reject) => {
      const request = db.transaction(records).objectStore(records).getAll();
      request.onsuccess = () => resolve(request.result as Assessment[]);
      request.onerror = () =>
        reject(new Error("Não foi possível ler as avaliações salvas."));
    });
  } finally {
    db.close();
  }
}

async function writeRecord(
  id: string,
  update: (current?: Assessment) => Assessment,
) {
  if (!isManager())
    throw new Error("Ative o perfil de gestão da demonstração para continuar.");
  const db = await openDb();
  try {
    const item = await new Promise<Assessment>((resolve, reject) => {
      const tx = db.transaction(records, "readwrite");
      const store = tx.objectStore(records);
      const request = store.get(id);
      let written: Assessment;
      let error: unknown;
      request.onsuccess = () => {
        try {
          if (!isManager())
            throw new Error("O perfil de gestão foi desativado.");
          written = update(request.result as Assessment | undefined);
          store.put(written);
        } catch (cause) {
          error = cause;
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(written);
      tx.onabort = () =>
        reject(
          error ??
            new Error(
              "Não foi possível gravar. Confira o espaço disponível neste navegador.",
            ),
        );
    });
    window.dispatchEvent(new Event(eventName));
    return item;
  } finally {
    db.close();
  }
}

export async function saveAssessment(item: Assessment, publish: boolean) {
  if (publish) {
    const first = [
      ...checkSchedule(item),
      ...checkQuestions(item.questions),
    ][0];
    if (first) throw new Error(first.message);
  }
  return writeRecord(item.id, (current) => {
    if (
      (current?.revision ?? 0) !== item.revision ||
      (current && current.publishedAt !== null)
    )
      throw new Error(
        "O rascunho mudou em outra aba. Reabra a avaliação pelo histórico.",
      );
    const clock = Date.now();
    return {
      ...item,
      revision: item.revision + 1,
      updatedAt: clock,
      publishedAt: publish ? clock : null,
      results: null,
    };
  });
}

export function simulateApplication(id: string) {
  return writeRecord(id, (current) => {
    if (!current || current.publishedAt === null)
      throw new Error("Publique a avaliação antes de simular a aplicação.");
    if (assessmentStatus(current, Date.now()) === "scheduled")
      throw new Error("A aplicação ainda está agendada.");
    if (current.results) return current;
    return {
      ...current,
      revision: current.revision + 1,
      results: fakeSchoolResults(current),
    };
  });
}

type Catalog = { items: Assessment[]; loading: boolean; error: string };
export function useAssessmentCatalog() {
  const [catalog, setCatalog] = useState<Catalog>({
    items: assessmentsDemo,
    loading: true,
    error: "",
  });
  useEffect(() => {
    let live = true;
    let request = 0;
    async function load() {
      const revision = ++request;
      try {
        const items = await readRecords();
        if (live && revision === request)
          setCatalog({
            items: [...items, ...assessmentsDemo],
            loading: false,
            error: "",
          });
      } catch {
        if (live && revision === request)
          setCatalog({
            items: assessmentsDemo,
            loading: false,
            error:
              "O armazenamento deste navegador está indisponível. Mostrando as avaliações de exemplo.",
          });
      }
    }
    void load();
    window.addEventListener(eventName, load);
    window.addEventListener("focus", load);
    return () => {
      live = false;
      window.removeEventListener(eventName, load);
      window.removeEventListener("focus", load);
    };
  }, []);
  return catalog;
}

export function useBrowserClock(interval = 15_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const start = window.setTimeout(() => setNow(Date.now()), 0);
    const tick = window.setInterval(() => setNow(Date.now()), interval);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(tick);
    };
  }, [interval]);
  return now;
}
