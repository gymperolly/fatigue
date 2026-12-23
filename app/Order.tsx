"use client";

import { imageRoot } from "./assets";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { type Product, whatsapp } from "./data";
import { rooms, walls, tones, choices, recommend, startPlan, summary, type Plan } from "./planner";

export type Panel =
  | { type: "product"; product: Product }
  | { type: "planner"; product?: Product; edit?: number }
  | { type: "bag" };

type Props = {
  panel: Panel;
  setPanel: (panel: Panel | null) => void;
  plans: Plan[];
  save: (plans: Plan[]) => void;
  note: string;
  setNote: (text: string) => void;
};

function Scheme({ plan, change }: { plan: Plan; change: (patch: Partial<Plan>) => void }) {
  const { result, valid } = recommend(plan);
  const w = +plan.width,
    l = +plan.length;
  const scale = valid ? Math.min(210 / w, 130 / l) : 0;
  const chooseWall = (wall: number) => {
    if (wall !== plan.wall) change({ wall, span: undefined, corner: false });
  };
  const depth = (result?.product.depth || 0) * scale;
  const span = (result?.span || 0) * scale;
  const arm = (result?.side || 0) * scale;
  const x = 130 - (arm && result ? result.along * scale : span) / 2;
  const y = 85 - ((result?.across || 0) * scale) / 2;
  const left = 130 - (w * scale) / 2;
  const top = 85 - (l * scale) / 2;
  return (
    <div className="scheme">
      <svg viewBox="0 0 260 170" role="img" aria-label="План комнаты сверху">
        {valid && (
          <>
            <rect
              x={left}
              y={top}
              width={w * scale}
              height={l * scale}
              fill="#fff"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            {result && (
              <g transform={"rotate(" + plan.wall * 90 + " 130 85)"} fill="#a58362">
                <rect x={x} y={y} width={span} height={depth} />
                {arm > 0 && <rect x={x} y={y} width={depth} height={arm} />}
              </g>
            )}
            <text x="130" y={top - 6} textAnchor="middle">
              {w} см
            </text>
            <text transform={"translate(" + (left - 6) + ",85) rotate(-90)"} textAnchor="middle">
              {l} см
            </text>
            {Math.min(w, l) * scale > 57 && (
              <text x="130" y="89" textAnchor="middle">
                {((w * l) / 10000).toLocaleString("ru-RU", { maximumFractionDigits: 2 })} м²
              </text>
            )}
            {walls.map((wall, i) => {
              const corners = [
                [left, top],
                [260 - left, top],
                [260 - left, 170 - top],
                [left, 170 - top],
              ];
              return (
                <polygon
                  key={wall}
                  points={[corners[i], corners[(i + 1) % 4], [130, 85]].join(" ")}
                  fill="transparent"
                  cursor="pointer"
                  onClick={() => chooseWall(i)}
                >
                  <title>{wall} стена</title>
                </polygon>
              );
            })}
          </>
        )}
      </svg>
      <div className="wall-options">
        {walls.map((wall, i) => (
          <button key={wall} type="button" aria-pressed={plan.wall === i} onClick={() => chooseWall(i)}>
            {wall}
          </button>
        ))}
      </div>
    </div>
  );
}

function Planner({
  product,
  initial,
  onSave,
}: {
  product?: Product;
  initial?: Plan;
  onSave: (p: Plan) => void;
}) {
  const [step, setStep] = useState(initial ? 1 : 0);
  const [plan, setPlan] = useState<Plan>(() => initial || startPlan(product));
  const change = (patch: Partial<Plan>) => setPlan((p) => ({ ...p, ...patch }));
  const { result, valid, alternative } = recommend(plan);
  const selection = choices(plan.room);
  const selected = selection.find((p) => p.id === plan.item);
  useEffect(() => {
    document.querySelector("dialog")?.scrollTo(0, 0);
  }, [step]);
  const dimensions =
    result &&
    (result.side
      ? result.span + " × " + result.side + " см в углу"
      : result.span + " × " + result.product.depth + " см");
  const title = ["Что подбираем?", "Размеры и размещение", "Ваш вариант"][step];

  return (
    <div className="planner">
      <div className="step-count">Подбор мебели &nbsp; / &nbsp; 0{step + 1} из 03</div>
      <div className="progress">
        <i style={{ width: ((step + 1) * 100) / 3 + "%" }} />
      </div>
      <h2 id="panel-title">{title}</h2>
      <div key={step} className="stage">
        {step === 0 && (
          <>
            <label>
              Помещение
              <select
                value={plan.room}
                onChange={(e) =>
                  change({ room: e.target.value, item: "auto", span: undefined, corner: false })
                }
              >
                {rooms.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              Тип мебели
              <select
                value={plan.item}
                onChange={(e) => change({ item: e.target.value, span: undefined, corner: false })}
              >
                <option value="auto">Подобрать автоматически</option>
                {selection.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="preview photo">
              <Image
                key={selected?.id || plan.room}
                fill
                alt={selected?.name || plan.room}
                src={imageRoot + (selected || selection[0]).id + ".webp"}
              />
            </div>
            <p className="hint">
              На следующем шаге укажите размеры комнаты и выберите стену, вдоль которой встанет мебель.
            </p>
          </>
        )}
        {step === 1 && (
          <>
            <div className="fields">
              {(["width", "length"] as const).map((field, i) => (
                <label key={field}>
                  {i === 0 ? "Ширина, см" : "Длина, см"}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={80}
                    max={2000}
                    step={1}
                    value={plan[field]}
                    onChange={(e) => change({ [field]: e.target.value, span: undefined, corner: false })}
                  />
                </label>
              ))}
            </div>
            <span className="caption">Выберите стену на плане</span>
            <Scheme plan={plan} change={change} />
            {result && result.maximum > result.product.min && (
              <label className="span-label">
                Ширина мебели <b>{result.span} см</b>
                <input
                  type="range"
                  value={result.span}
                  min={result.product.min}
                  max={result.maximum}
                  step="5"
                  onChange={(e) =>
                    change({ span: +e.target.value, corner: !!plan.corner && +e.target.value >= 210 })
                  }
                />
              </label>
            )}
            {result?.canTurn && (
              <div className="shapes">
                <button aria-pressed={!result.side} onClick={() => change({ corner: false })}>
                  Прямая
                </button>
                <button aria-pressed={!!result.side} onClick={() => change({ corner: true })}>
                  Угловая
                </button>
              </div>
            )}
            <div aria-live="polite" className="hint">
              {!valid ? (
                "Укажите обе стороны комнаты целыми числами от 80 до 2 000 см."
              ) : result ? (
                <>
                  <b>{result.product.name}</b> · {dimensions}
                  <br />
                  Место для прохода — {result.passage} см.
                </>
              ) : (
                <>
                  Для этого варианта мало места. Попробуйте другую стену или другой тип мебели.
                  {alternative && (
                    <button
                      className="simple"
                      onClick={() => change({ item: alternative.id, span: undefined, corner: false })}
                    >
                      Выбрать вариант «{alternative.name}» <ArrowRight />
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}
        {step === 2 && result && (
          <>
            <div className="result">
              <Image
                src={imageRoot + result.product.id + ".webp"}
                width={128}
                height={128}
                alt={result.product.name}
              />
              <div>
                <h3>{result.product.name}</h3>
                <p>{result.variant}</p>
                <b>{dimensions}</b>
              </div>
            </div>
            <p className="hint">
              {plan.room}, {plan.width} × {plan.length} см. {walls[plan.wall]} стена, {result.along} см.
              Глубина мебели — {result.product.depth} см. Для прохода останется {result.passage} см.
            </p>
            <span className="caption">Оттенок отделки</span>
            <div className="tones">
              {tones.map((tone, i) => (
                <button key={tone} aria-pressed={tone === plan.tone} onClick={() => change({ tone })}>
                  <i style={{ background: ["#c8a579", "#835334", "#d3cbc0", "#484849"][i] }} />
                  {tone}
                  {tone === plan.tone && <Check size={15} />}
                </button>
              ))}
            </div>
            <p className="hint">
              Предварительная схема для пустой комнаты. Двери, окна и коммуникации уточним при замере.
            </p>
          </>
        )}
      </div>
      <div className="actions">
        {step > 0 && (
          <button className="circle" aria-label="Назад" onClick={() => setStep(step - 1)}>
            <ArrowLeft />
          </button>
        )}
        <button
          className="pill"
          disabled={step !== 0 && !result}
          onClick={() => (step === 2 ? onSave(plan) : setStep(step + 1))}
        >
          {step === 2
            ? initial
              ? "Сохранить изменения"
              : "Добавить в заявку"
            : step === 1
              ? "Показать вариант"
              : "Далее"}{" "}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

export default function Order({ panel, setPanel, plans, save, note, setNote }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => setPanel(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = before;
    };
  }, []);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [panel]);
  const message = [
    "Здравствуйте! Прошу рассчитать мебель по размерам.",
    ...plans.map(summary),
    note.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <dialog
      aria-labelledby="panel-title"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog-body">
        <button className="close circle" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {panel.type === "product" && (
          <div className="details">
            <div className="photo">
              <Image fill src={imageRoot + panel.product.id + ".webp"} alt={panel.product.name} />
            </div>
            <h2 id="panel-title">{panel.product.name}</h2>
            <p>{panel.product.text}</p>
            <dl>
              <dt>Материалы</dt>
              <dd>{panel.product.finish}</dd>
              <dt>Ш × Г × В</dt>
              <dd>{panel.product.size} см</dd>
              <dt>Помещения</dt>
              <dd>{panel.product.rooms.join(", ")}</dd>
            </dl>
            <button
              className="pill"
              onClick={() => setPanel({ type: "planner", product: panel.product })}
            >
              Заказать по своим размерам <ArrowRight />
            </button>
          </div>
        )}
        {panel.type === "planner" && (
          <Planner
            product={panel.product}
            initial={panel.edit !== undefined ? plans[panel.edit] : undefined}
            onSave={(plan) => {
              save(
                panel.edit !== undefined
                  ? plans.map((p, i) => (i === panel.edit ? plan : p))
                  : [...plans, plan],
              );
              setPanel({ type: "bag" });
            }}
          />
        )}
        {panel.type === "bag" && (
          <div className="order">
            <h2 id="panel-title">Моя заявка</h2>
            {plans.length === 0 ? (
              <>
                <p>
                  Здесь появятся выбранные проекты. Начните с помещения и размеров, чтобы подобрать
                  мебель.
                </p>
                <button className="pill" onClick={() => setPanel({ type: "planner" })}>
                  Подобрать мебель <ArrowRight />
                </button>
              </>
            ) : (
              <>
                {plans.map((p, i) => (
                  <div className="order-item" key={i}>
                    <p>{summary(p)}</p>
                    <div>
                      <button
                        aria-label={"Изменить проект " + (i + 1)}
                        onClick={() => setPanel({ type: "planner", edit: i })}
                      >
                        <Pencil />
                      </button>
                      <button
                        aria-label={"Удалить проект " + (i + 1)}
                        onClick={() => save(plans.filter((_, j) => i !== j))}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                ))}
                <button className="simple" onClick={() => setPanel({ type: "planner" })}>
                  Добавить мебель <Plus />
                </button>
                <label>
                  Пожелания к заказу
                  <textarea
                    maxLength={500}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Например, нужна ниша для посудомоечной машины"
                  />
                </label>
                <p className="hint">
                  Откроется чат мастерской с готовой заявкой. Проверьте и отправьте сообщение, чтобы
                  узнать стоимость.
                </p>
                <a className="pill" href={whatsapp(message)} target="_blank" rel="noreferrer">
                  Перейти в WhatsApp <ArrowUpRight />
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
