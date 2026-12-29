"use client";

import { ModalLayer } from "@/components/modal-layer";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import {
  QuestionEditor,
  QuestionPreview,
  TeacherPagination,
} from "@/components/teacher-questions";
import {
  blankQuestion,
  cloneQuestion,
  difficultyLabel,
  questionTypeLabel,
  useTeacher,
  type GlobalQuestion,
  type Question,
} from "@/lib/teacher-demo";

const pageSize = 9;
function valid(question: Question) {
  return (
    !!question.prompt.trim() &&
    !!question.topic.trim() &&
    (question.type !== "OBJECTIVE" ||
      (question.options.length >= 2 &&
        question.options.every((value) => value.trim()) &&
        question.correctOption >= 0 &&
        question.correctOption < question.options.length)) &&
    (question.type !== "TRUE_FALSE" || question.correctBoolean !== null)
  );
}
export default function QuestionBankPage() {
  const { identity, data, saveGlobal, deleteGlobal, ready } = useTeacher();
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [help, setHelp] = useState(false);
  const [publication, setPublication] = useState<
    GlobalQuestion | "editor" | null
  >(null);
  const [grade, setGrade] = useState("all");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<GlobalQuestion | null>(null);
  const [editing, setEditing] = useState<GlobalQuestion | null>(null);
  const [draftQuestion, setDraftQuestion] = useState<Question | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const mine = data.globals.filter((item) => item.authorId === identity.id);
  const visible = (
    tab === "mine"
      ? mine
      : data.globals.filter((item) => item.status === "PUBLISHED")
  ).filter(
    (item) => grade === "all" || item.question.gradeYear === Number(grade),
  );
  const topics = [...new Set(visible.map((item) => item.question.topic))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
  const filtered = visible
    .filter(
      (item) =>
        (!topic || item.question.topic === topic) &&
        (type === "all" || item.question.type === type) &&
        (!query.trim() ||
          `${item.question.topic} ${item.question.prompt} ${item.authorName} ${item.schoolName}`
            .toLocaleLowerCase("pt-BR")
            .includes(query.trim().toLocaleLowerCase("pt-BR"))),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageSize)),
  );
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const resetPage = () => setPage(1);
  const startCreate = () => {
    setEditing(null);
    setDraftQuestion(blankQuestion(2));
    setFormError("");
  };
  const startEdit = (item: GlobalQuestion) => {
    if (item.authorId !== identity.id) return;
    setEditing(item);
    setDraftQuestion(cloneQuestion(item.question));
    setFormError("");
    setDetail(null);
  };
  const save = async (status: GlobalQuestion["status"]) => {
    if (saving) return;
    if (!draftQuestion || !valid(draftQuestion)) {
      setFormError(
        "Complete enunciado e assunto; informe alternativas e marque o gabarito quando necessário.",
      );
      return;
    }
    const item: GlobalQuestion = {
      id: editing?.id ?? crypto.randomUUID(),
      authorId: identity.id,
      authorName: `${identity.firstName} ${identity.lastName}`,
      schoolName: identity.schoolName,
      status,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
      question: {
        ...draftQuestion,
        id: editing?.question.id ?? crypto.randomUUID(),
        sourceGlobalId: undefined,
      },
    };
    setSaving(true);
    setFormError("");
    try {
      await saveGlobal(item);
      setDraftQuestion(null);
      setEditing(null);
      toast.success(
        status === "PUBLISHED"
          ? "Questão publicada no banco global"
          : "Questão salva como rascunho",
      );
    } catch (cause) {
      setFormError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar a questão.",
      );
    } finally {
      setSaving(false);
    }
  };
  const updateStatus = async (
    item: GlobalQuestion,
    status: GlobalQuestion["status"],
  ) => {
    if (item.authorId !== identity.id || saving) return;
    setSaving(true);
    try {
      await saveGlobal({ ...item, status });
      setDetail(null);
      toast.success(
        status === "PUBLISHED"
          ? "Questão publicada"
          : "Questão voltou para rascunho",
      );
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Não foi possível alterar a publicação.",
      );
    } finally {
      setSaving(false);
    }
  };
  const askToPublishDraft = () => {
    if (!draftQuestion || !valid(draftQuestion)) {
      setFormError(
        "Complete enunciado e assunto; informe alternativas e marque o gabarito quando necessário.",
      );
      return;
    }
    setFormError("");
    setPublication("editor");
  };
  const togglePublication = (item: GlobalQuestion) => {
    if (item.status === "PUBLISHED") void updateStatus(item, "DRAFT");
    else setPublication(item);
  };
  const confirmPublication = () => {
    if (!publication || saving) return;
    setPublication(null);
    if (publication === "editor") void save("PUBLISHED");
    else void updateStatus(publication, "PUBLISHED");
  };
  const remove = async (item: GlobalQuestion) => {
    if (
      item.authorId !== identity.id ||
      saving ||
      !window.confirm(
        "Excluir esta questão do banco global? As cópias já usadas em atividades serão mantidas.",
      )
    )
      return;
    setSaving(true);
    try {
      await deleteGlobal(item.id);
      setDetail(null);
      toast.success("Questão excluída");
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Não foi possível excluir a questão.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="teacher-page">
      <div className="teacher-page-head">
        <div>
          <span className="teacher-eyebrow">COLABORAÇÃO ENTRE ESCOLAS</span>
          <h1>Banco de questões</h1>
          <p>Explore as questões publicadas e contribua com as suas.</p>
        </div>
        <div className="teacher-bank-head-actions">
          <button
            type="button"
            className="teacher-button teacher-button-primary"
            onClick={startCreate}
          >
            <Icon name="plus" size={17} /> Criar questão global
          </button>
          <button
            type="button"
            className="teacher-bank-help"
            aria-label="O que são questões globais?"
            aria-haspopup="dialog"
            onClick={() => setHelp(true)}
          >
            <Icon name="circle-question-mark" size={22} />
          </button>
        </div>
      </div>
      <div className="teacher-stat-grid">
        <div>
          <span>Questões publicadas</span>
          <strong>
            {data.globals.filter((item) => item.status === "PUBLISHED").length}
          </strong>
        </div>
        <div>
          <span>Minhas publicadas</span>
          <strong>
            {mine.filter((item) => item.status === "PUBLISHED").length}
          </strong>
        </div>
        <div>
          <span>Meus rascunhos</span>
          <strong>
            {mine.filter((item) => item.status === "DRAFT").length}
          </strong>
        </div>
      </div>
      <section className="teacher-panel">
        <div className="teacher-section-head">
          <div>
            <span className="teacher-eyebrow">EXPLORE E CONTRIBUA</span>
            <h2>Questões disponíveis</h2>
          </div>
        </div>
        <div
          className="teacher-tabs"
          role="tablist"
          aria-label="Visualizar questões"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "all"}
            className={tab === "all" ? "active" : ""}
            onClick={() => {
              setTab("all");
              setTopic("");
              resetPage();
            }}
          >
            Todas as questões
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "mine"}
            className={tab === "mine" ? "active" : ""}
            onClick={() => {
              setTab("mine");
              setTopic("");
              resetPage();
            }}
          >
            Minhas questões <span>{mine.length}</span>
          </button>
        </div>
        <div className="teacher-filter-row teacher-bank-filters">
          <label className="filter-field filter-query">
            Pesquisar questões
            <span className="teacher-search">
              <Icon name="search" size={17} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  resetPage();
                }}
                placeholder="Buscar assunto, enunciado ou autor"
                aria-label="Pesquisar questões"
              />
            </span>
          </label>
          <label className="filter-field">
            Filtrar série
            <select
              value={grade}
              onChange={(event) => {
                setGrade(event.target.value);
                setTopic("");
                resetPage();
              }}
              aria-label="Filtrar série"
            >
              <option value="all">Todas as séries</option>
              {[1, 2, 3, 4, 5].map((year) => (
                <option key={year} value={year}>
                  {year}º ano
                </option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            Filtrar assunto
            <select
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                resetPage();
              }}
            >
              <option value="">Todos os assuntos</option>
              {topics.map((subject) => (
                <option key={subject}>{subject}</option>
              ))}
              {topic && !topics.includes(topic) && <option>{topic}</option>}
            </select>
          </label>
          <label className="filter-field">
            Filtrar tipo
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                resetPage();
              }}
              aria-label="Filtrar tipo"
            >
              <option value="all">Todos os tipos</option>
              <option value="OBJECTIVE">Objetiva</option>
              <option value="SUBJECTIVE">Subjetiva</option>
              <option value="TRUE_FALSE">Verdadeiro ou falso</option>
            </select>
          </label>
        </div>
        <div className="teacher-bank-grid">
          {shown.map((item) => (
            <article className="teacher-bank-card" key={item.id}>
              <div className="teacher-bank-card-top">
                <span className="teacher-topic">{item.question.topic}</span>
                {tab === "mine" && (
                  <span
                    className={`teacher-status ${item.status === "PUBLISHED" ? "status-aberta" : "status-rascunho"}`}
                  >
                    {item.status === "PUBLISHED" ? "Publicada" : "Rascunho"}
                  </span>
                )}
              </div>
              <h3>{item.question.prompt}</h3>
              <div className="teacher-question-tags">
                <span>{questionTypeLabel[item.question.type]}</span>
                <span>{item.question.gradeYear}º ano</span>
                <span>{difficultyLabel[item.question.difficulty]}</span>
              </div>
              <div className="teacher-bank-card-foot">
                <small>
                  {item.authorName}
                  <br />
                  {item.schoolName}
                </small>
                <button
                  type="button"
                  className="teacher-text-button"
                  onClick={() => setDetail(item)}
                >
                  Ver questão <Icon name="arrow" size={15} />
                </button>
              </div>
              {item.authorId === identity.id && (
                <div className="teacher-bank-actions">
                  <button type="button" onClick={() => startEdit(item)}>
                    <Icon name="edit" size={15} /> Editar
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => togglePublication(item)}
                  >
                    {item.status === "PUBLISHED"
                      ? "Voltar a rascunho"
                      : "Publicar"}
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => remove(item)}
                  >
                    <Icon name="trash" size={15} /> Excluir
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
        {!ready ? (
          <p className="teacher-empty">Carregando questões...</p>
        ) : (
          filtered.length === 0 && (
            <p className="teacher-empty">
              Nenhuma questão encontrada. Ajuste os filtros ou crie uma questão.
            </p>
          )
        )}
        <TeacherPagination
          page={safePage}
          pageSize={pageSize}
          total={filtered.length}
          onPage={setPage}
        />
      </section>
      {detail && (
        <ModalLayer
          className="teacher-modal-backdrop"
          label="Detalhes da questão"
          dismiss={() => setDetail(null)}
        >
          <div className="teacher-modal">
            <div className="teacher-modal-head">
              <div>
                <span className="teacher-eyebrow">QUESTÃO GLOBAL</span>
                <h2>Detalhes da questão</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                aria-label="Fechar detalhes"
              >
                <Icon name="close" size={19} />
              </button>
            </div>
            <QuestionPreview question={detail.question} />
            <p className="teacher-modal-author">
              Criada por <strong>{detail.authorName}</strong> ·{" "}
              {detail.schoolName}
            </p>
            {detail.authorId === identity.id && (
              <div className="teacher-form-footer">
                <button
                  type="button"
                  className="teacher-button teacher-button-secondary"
                  onClick={() => startEdit(detail)}
                >
                  <Icon name="edit" size={16} /> Editar
                </button>
                <button
                  type="button"
                  className="teacher-button teacher-button-primary"
                  disabled={saving}
                  onClick={() => togglePublication(detail)}
                >
                  {detail.status === "PUBLISHED"
                    ? "Voltar a rascunho"
                    : "Publicar"}
                </button>
              </div>
            )}
          </div>
        </ModalLayer>
      )}
      {draftQuestion && (
        <ModalLayer
          className="teacher-modal-backdrop"
          label={editing ? "Editar questão global" : "Criar questão global"}
        >
          <div className="teacher-modal teacher-editor-modal">
            <div className="teacher-modal-head">
              <div>
                <span className="teacher-eyebrow">BANCO GLOBAL</span>
                <h2>{editing ? "Editar questão" : "Criar questão global"}</h2>
                <p>
                  Seu nome e escola aparecerão para outros professores quando
                  ela for publicada.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDraftQuestion(null)}
                aria-label="Fechar editor"
              >
                <Icon name="close" size={19} />
              </button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                save("DRAFT");
              }}
            >
              <QuestionEditor
                question={draftQuestion}
                number={1}
                onChange={setDraftQuestion}
                curricularTopics
              />
              {formError && (
                <p className="teacher-form-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="teacher-form-footer">
                <button
                  type="button"
                  className="teacher-button teacher-button-secondary"
                  onClick={() => setDraftQuestion(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="teacher-button teacher-button-secondary"
                  disabled={saving}
                >
                  {saving ? "Salvando..." : "Salvar rascunho"}
                </button>
                <button
                  type="button"
                  className="teacher-button teacher-button-primary"
                  disabled={saving}
                  onClick={askToPublishDraft}
                >
                  Publicar questão
                </button>
              </div>
            </form>
          </div>
        </ModalLayer>
      )}
      {help && (
        <ModalLayer
          className="teacher-modal-backdrop"
          label="O que são questões globais?"
          dismiss={() => setHelp(false)}
        >
          <div className="teacher-modal teacher-bank-info">
            <div className="teacher-modal-head">
              <h2>O que são questões globais?</h2>
              <button
                type="button"
                aria-label="Fechar ajuda"
                onClick={() => setHelp(false)}
              >
                <Icon name="close" size={19} />
              </button>
            </div>
            <p>
              São questões que você cadastra uma vez e pode reutilizar em suas
              atividades.
            </p>
            <dl>
              <dt>Rascunho</dt>
              <dd>
                Fica disponível só para você. Você pode reutilizá-lo nas suas
                atividades.
              </dd>
              <dt>Publicada</dt>
              <dd>
                Entra no banco compartilhado. Professores de outras escolas
                podem reutilizá-la, e a questão aparece com seu nome e sua
                escola.
              </dd>
            </dl>
          </div>
        </ModalLayer>
      )}
      {publication && (
        <ModalLayer
          className="teacher-modal-backdrop"
          label="Publicar questão no banco?"
          dismiss={() => setPublication(null)}
        >
          <div className="teacher-modal teacher-bank-info">
            <h2>Publicar questão no banco?</h2>
            <p>
              Outros professores, inclusive de outras escolas, poderão encontrar
              esta questão e usá-la em suas atividades. Seu nome e sua escola
              aparecerão nos créditos.
            </p>
            <p>
              Se você voltar a questão para rascunho depois, as cópias já usadas
              em atividades serão mantidas.
            </p>
            <div className="teacher-form-footer">
              <button
                type="button"
                className="teacher-button teacher-button-secondary"
                onClick={() => setPublication(null)}
                autoFocus
              >
                Cancelar
              </button>
              <button
                type="button"
                className="teacher-button teacher-button-primary"
                onClick={confirmPublication}
              >
                Confirmar publicação
              </button>
            </div>
          </div>
        </ModalLayer>
      )}
    </div>
  );
}
