import { useForm, useWatch } from "react-hook-form";
import { useState } from "react";
import {
  fields,
  goals,
  blank,
  steps,
  samples,
  names,
  access,
  validate,
  missing,
} from "../lib/intake";
import type { Intake, Client } from "../types";
import type { Workspace } from "../hooks/useWorkspace";
import { create } from "../services/engine";
import { Title } from "./shared";
export default function Wizard({
  w,
  edit,
  createOnly,
}: {
  w: Workspace;
  edit?: Client;
  createOnly?: boolean;
}) {
  const { db, save, go } = w,
    profile = !!edit || createOnly;
  const [i, set] = useState(profile ? 0 : db.step),
    [errors, show] = useState<Record<string, string>>({});
  const { register, control, getValues, reset, setValue } = useForm<Intake>({
    defaultValues: edit || (!profile && db.draft) || blank,
  });
  const c = useWatch({ control }) as Intake;
  function jump(j: number) {
    show({});
    set(j);
    if (!profile) {
      db.draft = getValues();
      db.step = j;
      save();
    }
  }
  function next() {
    for (const j of i === 4 ? [0, 1, 2, 3] : [i]) {
      const e = validate(getValues(), j);
      if (Object.keys(e).length) {
        set(j);
        show(e);
        return;
      }
    }
    if (!profile && i === 4 && !db.draft) return;
    if (!profile && i < 4) {
      jump(i + 1);
      return;
    }
    const client = {
      ...getValues(),
      name: c.name,
      id: c.id || crypto.randomUUID(),
      goals: c.goals || "",
    };
    db.clients = [client, ...db.clients.filter((x) => x.id !== client.id)];
    if (profile) {
      save("Client saved");
      go("/clients/" + client.id);
      return;
    }
    if (!db.draft) return;
    const a = create(client, String(1043 + db.audits.length));
    db.audits.unshift(a);
    db.draft = undefined;
    db.step = 0;
    save("Plan generated");
    go("/audits/" + a.id + "/plan");
  }
  function choices(key: string, items: string[]) {
    const selected = (c[key] || "").split("|").filter(Boolean);
    return (
      <div className="row my-4">
        {items.map((x) => (
          <label className="choice" key={x}>
            <input
              type="checkbox"
              checked={selected.includes(x)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...selected, x]
                  : selected.filter((y) => y !== x);
                setValue(key, next.join("|"));
                if (key === "goals" && !next.includes(c.primary))
                  setValue("primary", next[0] || "");
              }}
            />
            {x}
          </label>
        ))}
      </div>
    );
  }
  return (
    <>
      <Title
        title={profile ? (edit ? "Edit client" : "New client") : "New audit"}
        sub="Use fictional information only. Never enter credentials or confidential data."
      >
        {!profile && (
          <button
            className="outlineBtn"
            onClick={() => {
              jump(i);
              save("Draft saved");
            }}
          >
            Save draft
          </button>
        )}
      </Title>
      <article className="pad">
        {!profile && (
          <>
            <div className="steps">
              {steps.map((s, j) => (
                <button
                  key={s}
                  disabled={j > i}
                  className={j === i ? "selected" : ""}
                  onClick={() => jump(j)}
                >
                  {j + 1}. {s}
                </button>
              ))}
            </div>
            <div className="row my-5">
              Pre-fill demo client{" "}
              {samples.slice(0, 2).map((x) => (
                <button
                  key={x.id}
                  className="outlineBtn"
                  onClick={() => {
                    reset({ ...x });
                    jump(0);
                  }}
                >
                  {x.name}
                </button>
              ))}
            </div>
          </>
        )}
        <h2>{steps[i]}</h2>
        {i === 1 && (
          <>
            {choices("goals", [...goals, ...(c.custom ? [c.custom] : [])])}
            <label>
              Primary objective *
              <select {...register("primary")}>
                <option value="">Select objective</option>
                {c.goals?.split("|").map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {i === 3 && (
          <>
            Audit scope{choices("scope", names)}
            <p>
              The first four specialists are required. Excluding one prevents
              full approval.
            </p>
          </>
        )}
        <div className="grid2">
          {Object.entries(fields[i] || {}).map(([k, v]) => (
            <label key={k}>
              {v}
              {["name", "industry", "manager", "url"].includes(k) ? " *" : ""}
              {["ads", "analytics", "console", "priority"].includes(k) ? (
                <select {...register(k)}>
                  {(k === "priority"
                    ? ["Standard", "Urgent", "Low"]
                    : access
                  ).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={k === "deadline" ? "date" : "text"}
                  {...register(k)}
                />
              )}
              <span className="error">{errors[k]}</span>
            </label>
          ))}
        </div>
        {i === 4 && (
          <>
            <div className="notice">
              Limitations · {missing(c).join(" • ") || "None flagged"}
            </div>
            {fields.map((f, j) => (
              <section key={j}>
                <div className="between">
                  <h3>{steps[j]}</h3>
                  <button className="link" onClick={() => jump(j)}>
                    Edit
                  </button>
                </div>
                {j === 1 && (
                  <strong>
                    {c.goals} · Primary — {c.primary}
                  </strong>
                )}
                {j === 3 && <strong>{c.scope}</strong>}
                <div className="grid2">
                  {Object.entries(f).map(([k, v]) => (
                    <p key={k}>
                      {v} · {c[k] || "Not supplied"}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
        {Object.keys(errors).length > 0 && (
          <div className="error">
            Check required fields.{" "}
            {errors.primary && "Choose a primary objective."}
            {errors.scope && "Choose a scope."}
          </div>
        )}
        <div className="between mt-6">
          <button
            className="outlineBtn"
            onClick={() => (i ? jump(i - 1) : go("/clients"))}
          >
            {i ? "Back" : "Cancel"}
          </button>
          <button className="primary" onClick={next}>
            {profile ? "Save client" : i === 4 ? "Generate Audit Plan" : "Next"}
          </button>
        </div>
      </article>
    </>
  );
}
