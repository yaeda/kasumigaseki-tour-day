"use client";

import { useMemo, useState } from "react";
import { EMPTY_FILTERS, matchesProgram, type Filters } from "./search";
import type {
  Program,
  ProgramData,
  ProgramFormat,
  RegistrationType,
} from "./types";

const PAGE_SIZE = 24;

const AUDIENCE_LABELS: Record<string, string> = {
  preschool: "未就学児",
  elementary: "小学生",
  "junior-high": "中学生",
  "high-school-plus": "高校生以上・大人",
  "guardian-family": "保護者・親子",
};

const REGISTRATION_LABELS: Record<RegistrationType, string> = {
  required: "事前申込が必要",
  "not-required": "申込不要",
  mixed: "一部申込が必要",
  check: "申込方法を確認",
};

const FORMAT_LABELS: Record<ProgramFormat, string> = {
  "in-person": "会場",
  online: "オンライン",
  hybrid: "会場＋オンライン",
};

const QUICK_FILTERS: Array<{
  label: string;
  key: keyof Filters;
  value: string;
}> = [
  { label: "申込なしで参加", key: "registration", value: "not-required" },
  { label: "小学生向け", key: "audience", value: "elementary" },
  { label: "7月29日", key: "day", value: "7/29" },
  { label: "7月30日", key: "day", value: "7/30" },
  { label: "オンライン", key: "format", value: "online" },
];

function Field({
  label,
  children,
  compact = false,
}: {
  label: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "program-field compact" : "program-field"}>
      <dt>{label}</dt>
      <dd>{children || "記載なし"}</dd>
    </div>
  );
}

function ProgramCard({ program }: { program: Program }) {
  return (
    <article className="program-card">
      <div className="card-topline">
        <span className="agency-badge">{program.agency}</span>
        <span
          className={`registration-badge registration-${program.registrationType}`}
        >
          {REGISTRATION_LABELS[program.registrationType]}
        </span>
      </div>

      <div className="category-row" aria-label="プログラムの分野">
        {program.categories.map((category) => (
          <span key={category} className="category-tag">
            {category}
          </span>
        ))}
      </div>

      <h3>{program.title}</h3>
      <p className="program-description">{program.description}</p>

      <dl className="program-summary">
        <Field label="いつ" compact>
          {program.date}
        </Field>
        <Field label="どこ" compact>
          {program.venue}
        </Field>
        <Field label="だれ" compact>
          {program.target}
        </Field>
      </dl>

      <details className="program-details">
        <summary>くわしい情報を見る</summary>
        <dl>
          <Field label="内容">{program.description}</Field>
          <Field label="事前申込み">{program.registration}</Field>
          {program.collaboration && (
            <Field label="共催・協力">{program.collaboration}</Field>
          )}
          {program.contact && <Field label="問合せ">{program.contact}</Field>}
          {program.notes && <Field label="備考">{program.notes}</Field>}
          <Field label="参加形式">{FORMAT_LABELS[program.format]}</Field>
          <Field label="PDF掲載ページ">{program.page}ページ</Field>
        </dl>
        {program.url && (
          <a
            className="detail-link"
            href={program.url}
            target="_blank"
            rel="noreferrer"
          >
            公式の参考ページを開く
            <span aria-hidden="true"> ↗</span>
          </a>
        )}
      </details>
    </article>
  );
}

export function ProgramFinder({ data }: { data: ProgramData }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredPrograms = useMemo(
    () => data.programs.filter((program) => matchesProgram(program, filters)),
    [data.programs, filters],
  );

  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setVisibleCount(PAGE_SIZE);
  };

  const toggleQuickFilter = (
    key: keyof Filters,
    value: string,
  ) => {
    updateFilter(key, filters[key] === value ? "" : value);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setVisibleCount(PAGE_SIZE);
  };

  const hasFilters = Object.values(filters).some(Boolean);
  const visiblePrograms = filteredPrograms.slice(0, visibleCount);

  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a className="site-mark" href="#top" aria-label="ページの先頭へ">
            <span className="mark-symbol" aria-hidden="true">
              霞
            </span>
            <span>
              <small>令和8年度</small>
              <strong>こども霞が関見学デー</strong>
            </span>
          </a>
          <a
            className="official-link"
            href={data.meta.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            文部科学省 公式ページ
            <span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-shape shape-one" aria-hidden="true" />
        <div className="hero-shape shape-two" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">7月29日（水）・30日（木）開催</p>
            <h1>
              やってみたい！を
              <br />
              <span>見つけよう。</span>
            </h1>
            <p className="hero-description">
              全{data.meta.totalPrograms}
              件のプログラムから、興味や学年にぴったりの体験をかんたんに探せます。
            </p>
          </div>

          <div className="event-note">
            <p className="note-label">イベント情報</p>
            <dl>
              <div>
                <dt>日にち</dt>
                <dd>2026年7月29日・30日</dd>
              </div>
              <div>
                <dt>対象</dt>
                <dd>幼児・小学生・中学生など</dd>
              </div>
              <div>
                <dt>参加</dt>
                <dd>会場・オンライン</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="search-section" aria-labelledby="search-heading">
        <div className="search-panel">
          <div className="section-heading">
            <div>
              <p className="section-number">PROGRAM SEARCH</p>
              <h2 id="search-heading">プログラムを探す</h2>
            </div>
            <p>気になる言葉や条件を組み合わせてください。</p>
          </div>

          <div className="search-box">
            <label htmlFor="program-search">キーワードで検索</label>
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true" />
              <input
                id="program-search"
                type="search"
                value={filters.query}
                onChange={(event) => updateFilter("query", event.target.value)}
                placeholder="例：宇宙、工作、警察、霞が関"
                autoComplete="off"
              />
              {filters.query && (
                <button
                  className="input-clear"
                  type="button"
                  onClick={() => updateFilter("query", "")}
                  aria-label="検索文字を消す"
                >
                  消す
                </button>
              )}
            </div>
            <p className="search-hint">
              タイトル・内容・場所・府省庁などをまとめて検索します。
            </p>
          </div>

          <div className="quick-filters">
            <p>すぐに探す</p>
            <div>
              {QUICK_FILTERS.map((item) => {
                const active = filters[item.key] === item.value;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={active ? "quick-chip active" : "quick-chip"}
                    aria-pressed={active}
                    onClick={() => toggleQuickFilter(item.key, item.value)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-grid" aria-label="絞り込み条件">
            <label>
              <span>府省庁</span>
              <select
                value={filters.agency}
                onChange={(event) => updateFilter("agency", event.target.value)}
              >
                <option value="">すべての府省庁</option>
                {data.agencies.map((agency) => (
                  <option key={agency} value={agency}>
                    {agency}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>日にち</span>
              <select
                value={filters.day}
                onChange={(event) => updateFilter("day", event.target.value)}
              >
                <option value="">すべての日程</option>
                <option value="7/29">7月29日（水）</option>
                <option value="7/30">7月30日（木）</option>
                <option value="online">オンライン・日程なし</option>
              </select>
            </label>

            <label>
              <span>対象</span>
              <select
                value={filters.audience}
                onChange={(event) =>
                  updateFilter("audience", event.target.value)
                }
              >
                <option value="">すべての対象</option>
                {Object.entries(AUDIENCE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>事前申込み</span>
              <select
                value={filters.registration}
                onChange={(event) =>
                  updateFilter("registration", event.target.value)
                }
              >
                <option value="">すべての申込方法</option>
                <option value="required">事前申込が必要</option>
                <option value="not-required">申込不要</option>
                <option value="mixed">一部申込が必要</option>
                <option value="check">申込方法を確認</option>
              </select>
            </label>

            <label>
              <span>参加形式</span>
              <select
                value={filters.format}
                onChange={(event) => updateFilter("format", event.target.value)}
              >
                <option value="">すべての参加形式</option>
                <option value="in-person">会場</option>
                <option value="online">オンライン</option>
                <option value="hybrid">会場＋オンライン</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="results-section" aria-labelledby="results-heading">
        <div className="results-toolbar">
          <div>
            <p className="result-count" aria-live="polite">
              <strong>{filteredPrograms.length}</strong>
              <span>件 見つかりました</span>
            </p>
            <h2 id="results-heading" className="sr-only">
              検索結果
            </h2>
          </div>
          {hasFilters && (
            <button className="clear-all" type="button" onClick={clearFilters}>
              条件をすべて解除
            </button>
          )}
        </div>

        {visiblePrograms.length > 0 ? (
          <>
            <div className="program-grid">
              {visiblePrograms.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
            {visibleCount < filteredPrograms.length && (
              <div className="load-more-wrap">
                <button
                  className="load-more"
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) => count + PAGE_SIZE)
                  }
                >
                  もっと見る
                  <small>
                    残り {filteredPrograms.length - visibleCount}件
                  </small>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">?</span>
            <h3>条件に合うプログラムがありませんでした</h3>
            <p>言葉を短くするか、絞り込みを減らしてみてください。</p>
            <button type="button" onClick={clearFilters}>
              すべてのプログラムを見る
            </button>
          </div>
        )}
      </section>

      <aside className="source-notice" aria-label="掲載情報について">
        <div>
          <span className="notice-mark" aria-hidden="true">
            i
          </span>
          <div>
            <h2>お出かけ前に、最新情報をご確認ください</h2>
            <p>
              このサイトは文部科学省公開の「各府省庁等のプログラム（2026年7月23日現在）」を検索しやすくしたものです。内容・開催方法・申込状況は変更される場合があります。
            </p>
          </div>
        </div>
        <a href={data.meta.sourceUrl} target="_blank" rel="noreferrer">
          公式ページで確認する
          <span aria-hidden="true"> ↗</span>
        </a>
      </aside>

      <footer>
        <div>
          <p className="footer-title">こども霞が関見学デー プログラム検索</p>
          <p>
            掲載データ：全{data.meta.totalPrograms}件・
            {data.meta.totalAgencies}府省庁等
          </p>
        </div>
        <a href="#top">ページの先頭へ ↑</a>
      </footer>
    </main>
  );
}
