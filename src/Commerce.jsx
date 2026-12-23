import React, { useState, useRef } from "react";

function period(o, lang) {
  if (!o.starts) return "";
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    timeZone: "Europe/Paris",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return fmt.formatRange(new Date(o.starts), new Date(o.ends)) + " · Paris";
}
export function Market({ t, lang, info, load, page, money, api }) {
  const service = page === "booking";
  const kind = service ? "service" : "product";
  const offers = (info.offers || []).filter((o) => o.kind === kind);
  const [qty, update] = useState({}),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  const last = useRef();
  const selected = offers.filter((o) => qty[o.id] > 0);
  async function place(cart) {
    if (busy) return;
    wait(true);
    const lines = cart.map((o) => ({
      offer: o.id,
      quantity: qty[o.id],
      price: o.price,
    }));
    const signature = JSON.stringify(lines);
    if (last.current?.signature !== signature)
      last.current = { signature, key: crypto.randomUUID() };
    try {
      await api("place", { key: last.current.key, lines, kind });
      last.current = null;
      update({});
      say(
        t(
          "Submitted for review. Track it in My account.",
          "Demande envoyée. Suivi dans Mon compte.",
        ),
      );
    } catch (e) {
      say(
        e.message === "409"
          ? t(
              "Availability or price changed. Review the catalogue.",
              "Disponibilité ou tarif modifié. Vérifiez le catalogue.",
            )
          : t(
              "Submission failed. Check your account before retrying.",
              "Échec. Vérifiez votre compte avant de réessayer.",
            ),
      );
    }
    try {
      load(await api("public"));
    } catch {}
    wait(false);
  }
  return (
    <div className="market">
      <p>
        {t(
          "Sandbox only. No charges. Requests await staff confirmation.",
          "Test uniquement. Aucun débit. Les demandes attendent une confirmation.",
        )}
      </p>
      {!info.user && (
        <a href="#account">
          {t("Sign in to continue", "Se connecter pour continuer")}
        </a>
      )}
      {!offers.length && (
        <p>
          {service
            ? t("No dates published yet.", "Aucune date publiée.")
            : t("No products published yet.", "Aucun produit publié.")}
        </p>
      )}
      {offers.map((o) => (
        <section key={o.id}>
          <h4>{o.label[lang]}</h4>
          {o.starts && <p>{period(o, lang)}</p>}
          <strong>{money(o.price)}</strong> · {o.available}{" "}
          {t("available", "disponibles")}
          <label>
            {service ? t("Places", "Places") : t("Quantity", "Quantité")}
            <select
              disabled={busy || !o.available}
              value={qty[o.id] || 0}
              onChange={(e) =>
                update({ ...qty, [o.id]: Number(e.target.value) })
              }
            >
              {Array.from({ length: Math.min(o.available, 20) + 1 }, (_, i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          {service && (
            <button
              disabled={
                !info.user || !qty[o.id] || busy || qty[o.id] > o.available
              }
              onClick={() => place([o])}
            >
              {t("Book", "Réserver")} · {money(o.price * (qty[o.id] || 0))}
            </button>
          )}
        </section>
      ))}
      {!service && offers.length > 0 && (
        <div>
          <h4>
            {t("Basket", "Panier")} ·{" "}
            {money(selected.reduce((n, o) => n + qty[o.id] * o.price, 0))}
          </h4>
          <button
            disabled={
              !info.user ||
              busy ||
              !selected.length ||
              selected.some((o) => qty[o.id] > o.available)
            }
            onClick={() => place(selected)}
          >
            {t("Submit order", "Envoyer la commande")}
          </button>
        </div>
      )}
      <output aria-live="polite">{msg}</output>
    </div>
  );
}
export function Orders({ t, lang, money, data, run, admin = false }) {
  const states = {
    pending: t("Pending", "En attente"),
    confirmed: t("Confirmed", "Confirmé"),
    completed: t("Completed", "Terminé"),
    cancelled: t("Cancelled", "Annulé"),
  };
  return (
    <details>
      <summary>
        {t("Bookings and orders", "Réservations et commandes")} (
        {data.purchases.length})
      </summary>
      {data.purchases.map((p) => (
        <section key={p.id}>
          <strong>
            {states[p.state]} · {money(p.total)}
          </strong>
          <p>
            {p.created.slice(0, 10)} · {p.id.slice(0, 8)}
          </p>
          {admin && (
            <small>
              {data.profiles.find((u) => u.id === p.owner)?.display_name ||
                p.owner}
            </small>
          )}
          {p.lines.map((l) => (
            <p key={l.offer}>
              {l.quantity} × {l.label[lang]} · {money(l.price)}{" "}
              {period(l, lang)}
            </p>
          ))}
          {["pending", "confirmed"].includes(p.state) && (
            <>
              {admin && (
                <button
                  disabled={
                    p.kind === "service" &&
                    (p.state === "pending"
                      ? Date.parse(p.lines[0].starts) <= Date.now()
                      : Date.parse(p.lines[0].ends) > Date.now())
                  }
                  onClick={() =>
                    run("transition", {
                      key: p.id,
                      state: p.state === "pending" ? "confirmed" : "completed",
                    })
                  }
                >
                  {p.state === "pending"
                    ? t("Confirm", "Confirmer")
                    : t("Complete", "Terminer")}
                </button>
              )}
              <button
                onClick={() => {
                  if (
                    confirm(
                      t("Cancel this request?", "Annuler cette demande ?"),
                    )
                  )
                    run("transition", { key: p.id, state: "cancelled" });
                }}
              >
                {t("Cancel", "Annuler")}
              </button>
            </>
          )}
        </section>
      ))}
    </details>
  );
}
export function Management({ t, lang, data, run, user, money }) {
  return (
    <>
      <details>
        <summary>{t("Manage users", "Gérer les utilisateurs")}</summary>
        {data.profiles.map((p) => (
          <form
            key={p.id + p.role + String(p.suspended)}
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.target.elements;
              if (
                confirm(
                  t(
                    "Change access and end active sessions?",
                    "Modifier les droits et fermer les sessions ?",
                  ),
                )
              )
                run("access", {
                  id: p.id,
                  role: f.role.value,
                  suspended: f.suspended.checked,
                });
            }}
          >
            <strong>{p.display_name || p.role}</strong>
            <small>{p.id}</small>
            {p.erase_requested && (
              <strong>{t("Erasure requested", "Effacement demandé")}</strong>
            )}
            {p.role !== "admin" && p.id !== user.id && (
              <>
                <label>
                  {t("Role", "Rôle")}
                  <select name="role" defaultValue={p.role}>
                    <option value="donor">{t("Member", "Membre")}</option>
                    <option value="investor">
                      {t("Investor", "Investisseur")}
                    </option>
                    <option value="editor">{t("Editor", "Éditeur")}</option>
                    <option value="finance">Finance</option>
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="suspended"
                    defaultChecked={p.suspended}
                  />
                  {t("Suspend access", "Suspendre l’accès")}
                </label>
                <button>{t("Update access", "Modifier les droits")}</button>
              </>
            )}
          </form>
        ))}
      </details>
      <details>
        <summary>{t("Inventory and calendar", "Stocks et calendrier")}</summary>
        <Offer {...{ t, run }} />
        {data.offers.map((o) => (
          <details key={o.id + "-" + o.version}>
            <summary>
              {o.label[lang]} · {o.available} · {period(o, lang)}
            </summary>
            <Offer {...{ t, run, o }} />
          </details>
        ))}
      </details>
      <Orders {...{ t, lang, data, run, money }} admin />
    </>
  );
}
function Offer({ t, run, o }) {
  const [kind, pick] = useState(o?.kind || "product");
  async function save(e) {
    e.preventDefault();
    const form = e.target;
    const f = Object.fromEntries(new FormData(form));
    const item = {
      label: { en: f.en, fr: f.fr },
      price: Math.round(+f.price * 100),
      available: +f.available,
      listed: !!f.listed,
    };
    if (o) await run("inventory", { ...item, id: o.id, version: o.version });
    else if (
      await run("offer", {
        ...item,
        kind,
        code: f.code,
        ...(kind === "service"
          ? {
              starts: new Date(f.starts + "Z").toISOString(),
              ends: new Date(f.ends + "Z").toISOString(),
            }
          : {}),
      })
    ) {
      form.reset();
      pick("product");
    }
  }
  return (
    <form onSubmit={save}>
      {o ? (
        <strong>{o.code}</strong>
      ) : (
        <>
          <label>
            Type
            <select
              name="kind"
              value={kind}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="product">
                {t("Farm product", "Produit fermier")}
              </option>
              <option value="service">
                {t("Service slot", "Créneau de service")}
              </option>
            </select>
          </label>
          <label>
            {t(
              "Product or resource code",
              "Code du produit ou de la ressource",
            )}
            <input name="code" required pattern={"[a-z][a-z0-9_\\-]{0,49}"} />
          </label>
          {kind === "service" && (
            <>
              <label>
                {t("Start (UTC)", "Début (UTC)")}
                <input type="datetime-local" name="starts" required />
              </label>
              <label>
                {t("End (UTC)", "Fin (UTC)")}
                <input type="datetime-local" name="ends" required />
              </label>
            </>
          )}
        </>
      )}
      <label>
        English
        <input name="en" defaultValue={o?.label.en} required maxLength={80} />
      </label>
      <label>
        Français
        <input name="fr" defaultValue={o?.label.fr} required maxLength={80} />
      </label>
      <label>
        {t("Price (€)", "Prix (€)")}
        <input
          type="number"
          step=".01"
          min="0"
          max="10000"
          name="price"
          defaultValue={o ? o.price / 100 : ""}
          required
        />
      </label>
      <label>
        {t("Remaining units or places", "Unités ou places restantes")}
        <input
          type="number"
          min="0"
          max="100000"
          name="available"
          required
          defaultValue={o?.available}
        />
      </label>
      <label>
        <input type="checkbox" name="listed" defaultChecked={o?.listed} />
        {t("List in test catalogue", "Afficher au catalogue de test")}
      </label>
      <button>
        {o ? t("Update", "Modifier") : t("Create listing", "Créer une offre")}
      </button>
    </form>
  );
}
