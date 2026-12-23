import { allowed } from "../shared/access.js";
import { Market, Orders, Management } from "./Commerce.jsx";
import React, { useEffect, useState, useRef } from "react";
import { campaigns } from "./campaigns.js";
import "./support.css";
export function SupportLink({ fr, id }) {
  return (
    <a
      className="give"
      href={
        "#donate/" + (campaigns.find((c) => c.nodes.includes(id))?.id || "farm")
      }
    >
      {fr ? "Soutenir le projet" : "Support the Project"}
    </a>
  );
}

export async function api(path, data) {
  const r = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!r.ok) throw Error(r.status);
  return r.json();
}
export function Funding({ fr, setFr }) {
  const [hash, set] = useState(location.hash),
    [info, load] = useState({});
  const [route, id] = hash.slice(1).split("/");
  const page = route === "login" ? "account" : route;
  const open = [
    "donate",
    "invest",
    "sponsor",
    "account",
    "admin",
    "thanks",
    "transparency",
    "shop",
    "booking",
  ].includes(page);
  const market = ["booking", "shop"].includes(page);
  const box = useRef();
  const lang = fr ? "fr" : "en",
    t = (a, b) => (fr ? b : a);
  useEffect(() => {
    const update = () => set(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    let active = true;
    api("public")
      .then((next) => {
        if (active) load(next);
      })
      .catch(() => {
        if (active) load({});
      });
    return () => {
      active = false;
    };
  }, [open, page]);
  useEffect(() => {
    if (open) {
      box.current.showModal();
      box.current.scrollTop = 0;
      box.current
        .querySelector(market || page === "admin" ? "h3" : "h2")
        ?.focus();
    } else box.current.close();
  }, [hash]);
  useEffect(() => {
    if (!info.user) return;
    let active = true;
    async function check() {
      const result = await api("session").catch(() => ({ user: null }));
      if (!active) return;
      if (
        result.user?.id !== info.user.id ||
        result.user?.role !== info.user.role
      ) {
        load((old) => ({ ...old, user: result.user }));
      }
    }
    const timer = setInterval(check, 30000);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, [info.user]);
  const list = info.campaigns?.length ? info.campaigns : campaigns;
  const item = list.find((c) => c.id === id) || list[0];
  const money = (n) =>
    new Intl.NumberFormat(fr ? "fr-FR" : "en-IE", {
      style: "currency",
      currency: "EUR",
    }).format(n / 100);
  const tabs = {
    donate: t("Donate", "Faire un don"),
    sponsor: t("Sponsorship", "Mécénat"),
    invest: t("Become an Investor", "Devenir investisseur"),
    transparency: t("Transparency", "Transparence"),
    booking: t("Bookings", "Réservations"),
    shop: t("Farm shop", "Boutique"),
    account: t("My account", "Mon compte"),
  };
  const progress = (c) => (
    <div>
      {c.target && c.raised != null ? (
        <>
          <strong>
            {t("Sandbox only", "Mode test")} · {money(c.raised)} /{" "}
            {money(c.target)} · {Math.floor((c.raised * 100) / c.target)}%
          </strong>
          <progress aria-label={c[lang]} value={c.raised} max={c.target} />
        </>
      ) : (
        t(
          "Verified figures pending publication.",
          "Chiffres vérifiés en attente de publication.",
        )
      )}
      <p>
        {c.update?.[lang] ||
          t(
            "Proposed milestones · feasibility review, pilot, impact assessment.",
            "Étapes envisagées · faisabilité, projet pilote, évaluation des impacts.",
          )}
      </p>
    </div>
  );
  const nav = (
    <div className="fundTabs">
      {Object.entries(tabs).map(([k, v]) => (
        <a
          aria-current={page === k ? "page" : undefined}
          key={k}
          href={"#" + k + "/" + item.id}
        >
          {v}
        </a>
      ))}
    </div>
  );
  return (
    <>
      <section className="fundHome">
        <small>FAVERTON · NORMANDIE</small>
        <h2>
          {t("Help shape the farm", "Participez à la création de la ferme")}
        </h2>
        {progress(list[0])}
        <SupportLink fr={fr} />
        {nav}
      </section>
      <dialog
        aria-label={t("Support the Project", "Soutenir le projet")}
        ref={box}
        className="fund"
        onCancel={() => (location.hash = "")}
      >
        {open && (
          <div className="fundTop">
            <button onClick={() => (location.hash = "")}>← Faverton</button>
            <button onClick={() => setFr(!fr)}>
              {fr ? "English" : "Français"}
            </button>
          </div>
        )}
        {open && nav}
        {open && (
          <div
            className={page === "admin" || market ? "consoleGrid" : "fundGrid"}
          >
            <div>
              <img src={item.image} alt={item[lang]} />
              <small>
                {t("CONCEPT VIEW · NORMANDY", "VUE DU PROJET · NORMANDIE")}
              </small>
              <h2 tabIndex="-1">{item[lang]}</h2>
              <p>{item.description[lang]}</p>
              {item.video && (
                <a href={item.video}>{t("Watch video", "Voir la vidéo")}</a>
              )}
              {progress(item)}
            </div>
            <div key={hash}>
              <h3 tabIndex="-1">
                {page === "admin" ? "Administration" : tabs[page]}
              </h3>
              {market && (
                <Market {...{ info, load, t, lang, page, money, api }} />
              )}
              {["donate", "sponsor", "invest"].includes(page) && (
                <>
                  <label>
                    {t("Initiative", "Initiative")}
                    <select
                      value={item.id}
                      onChange={(e) =>
                        (location.hash = page + "/" + e.target.value)
                      }
                    >
                      {list.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c[lang]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Contribution {...{ t, page, item, info, lang }} />
                </>
              )}
              {page === "thanks" && <Confirmation {...{ t, money }} />}
              {page === "thanks" && (
                <p>
                  {t(
                    "Checkout closed. Check your account for verified payments. Test emails are restricted.",
                    "Paiement terminé. Consultez votre compte après vérification. Courriels de test limités.",
                  )}
                </p>
              )}
              {page === "transparency" && info.names?.length > 0 && (
                <p>
                  {t("Thanks to", "Merci à")}{" "}
                  {info.names.map((n) => n.recognition).join(" · ")}
                </p>
              )}
              {page === "transparency" &&
                list.map((c) => (
                  <section key={c.id}>
                    <h4>{c[lang]}</h4>
                    {progress(c)}
                    {c.allocations?.map((a) => (
                      <p key={a.id}>
                        {money(a.amount)} · {a.note[lang]}
                      </p>
                    ))}
                    <button onClick={() => (location.hash = "donate/" + c.id)}>
                      {tabs.donate}
                    </button>
                  </section>
                ))}
              {["account", "admin"].includes(page) && (
                <Account
                  key={[page, info.user?.id, info.user?.role].join("-")}
                  {...{ load, item, info, t, lang, money, page }}
                />
              )}
              <details>
                <summary>
                  {t("Privacy & terms", "Confidentialité et conditions")}
                </summary>
                <p>
                  {t(
                    "Test only. Use fictitious data. Contact details are used for your request and confirmations. Stripe handles payment details. Contact requests are retained up to 12 months. Manage preferences and request erasure in your account. No tax receipt or financial return.",
                    "Test uniquement. Utilisez des données fictives. Les coordonnées servent aux demandes et confirmations. Stripe traite le paiement. Demandes conservées au maximum 12 mois. Gérez vos préférences et demandez l’effacement dans votre compte. Aucun reçu fiscal ni rendement financier.",
                  )}
                </p>
              </details>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
function Contribution({ page, item, info, t, lang }) {
  const gift = page === "donate",
    invest = page === "invest";
  const attempt = useRef(null);
  const [amount, change] = useState("25"),
    [publicName, show] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      const fields = Object.fromEntries(new FormData(e.target));
      const fingerprint = JSON.stringify([fields, amount, item.id, lang]);
      if (gift && attempt.current?.fingerprint !== fingerprint)
        attempt.current = { fingerprint, key: crypto.randomUUID() };
      const data = await api(gift ? "checkout" : "leads", {
        ...fields,
        lang,
        campaign: item.id,
        ...(gift
          ? {
              amount: Math.round(Number(amount) * 100),
              key: attempt.current.key,
            }
          : { channel: page }),
      });
      if (gift) {
        try {
          sessionStorage.setItem("faverton-test", data.receipt);
        } catch {}
        location.assign(data.url);
      } else say(t("Request recorded.", "Demande enregistrée."));
    } catch {
      say(
        t(
          "Could not submit. Check details and try again.",
          "Envoi impossible. Vérifiez vos données et réessayez.",
        ),
      );
      wait(false);
    }
  }
  const ready = gift ? info.checkout : info.leads;
  return (
    <form onSubmit={submit}>
      {gift ? (
        <>
          <p>
            {t(
              "Test donation only. No financial return or tax receipt.",
              "Don test uniquement. Aucun rendement ni reçu fiscal.",
            )}
          </p>
          <label>
            {t("Frequency", "Fréquence")}
            <select name="frequency">
              <option value="once">{t("Once", "Une fois")}</option>
              <option value="monthly">{t("Monthly", "Chaque mois")}</option>
            </select>
          </label>
          <div className="amounts">
            {[10, 25, 50, 100, 250, 500].map((n) => (
              <button
                type="button"
                aria-pressed={+amount === n}
                key={n}
                onClick={() => change(String(n))}
              >
                €{n}
              </button>
            ))}
          </div>
          <label>
            {t("Amount in euros", "Montant en euros")}
            <input
              type="number"
              step=".01"
              min="1"
              max="10000"
              required
              value={amount}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          {info.user && (
            <label>
              <input
                type="checkbox"
                name="recognize"
                checked={publicName}
                onChange={(e) => show(e.target.checked)}
              />
              {t(
                "Publish my chosen name (anonymous by default)",
                "Publier mon nom choisi (anonyme par défaut)",
              )}
            </label>
          )}
          {publicName && (
            <label>
              {t("Public name", "Nom public")}
              <input name="name" required maxLength={60} />
            </label>
          )}
          <button
            type="button"
            onClick={() => (location.hash = "account/" + item.id)}
          >
            {info.user
              ? t("My account", "Mon compte")
              : t(
                  "Optional account for history",
                  "Compte facultatif pour l’historique",
                )}
          </button>
        </>
      ) : (
        <>
          <p>
            {invest
              ? t(
                  "Explore the proposed model for farm stays, produce sales and training. Feasibility and pilot studies precede expansion. Discuss financing research and local jobs. No securities are offered or returns promised.",
                  "Découvrez le modèle envisagé de séjours, ventes agricoles et formations. Études et essais précèdent le développement. Échangeons sur le financement des études et de l’emploi local. Aucune offre de titres ni promesse de rendement.",
                )
              : t(
                  "Discuss facility sponsorship, environmental partnerships, education, cultural events or a long-term collaboration.",
                  "Parlons de mécénat, de partenariats environnementaux, éducatifs, culturels ou stratégiques.",
                )}
          </p>
          <label>
            {t("Name or organisation", "Nom ou organisme")}
            <input name="name" required maxLength={100} />
          </label>
          <label>
            Email
            <input type="email" name="email" required />
          </label>
          <label>
            {t("Proposal", "Proposition")}
            <textarea required name="message" maxLength={1500} />
          </label>
          {invest && (
            <label>
              <input type="checkbox" name="meeting" />
              {t("Request a meeting", "Demander un rendez-vous")}
            </label>
          )}
        </>
      )}
      <label>
        <input type="checkbox" required name="consent" />
        {t(
          "I agree to data use for this request. Test data only.",
          "J’accepte le traitement pour cette demande. Données de test uniquement.",
        )}
      </label>
      {!ready && (
        <small>
          {t(
            "Unavailable until sandbox setup is complete.",
            "Indisponible avant configuration du mode test.",
          )}
        </small>
      )}
      <button disabled={busy || !ready}>
        {gift
          ? t("Secure test checkout", "Paiement test sécurisé")
          : t("Send inquiry", "Envoyer la demande")}
      </button>
      <output>{msg}</output>
    </form>
  );
}
function download(name, text) {
  const url = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith(".csv") ? "text/csv" : "text/plain",
    }),
  );
  const link = document.createElement("a");
  link.download = name;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function Account({ info, item, load, t, lang, money, page }) {
  const [sent, set] = useState(false),
    [data, show] = useState(null),
    [msg, say] = useState("");
  const { auth, user } = info;
  const admin = page === "admin";
  const target = admin ? "dashboard" : "history";
  const access = allowed(user, target);
  const [pending, wait] = useState(false);
  const reload = () => api(target).then(show);
  const error = () =>
    say(
      t(
        "Request denied or unavailable. Check your session.",
        "Demande refusée ou indisponible. Vérifiez votre session.",
      ),
    );
  useEffect(() => {
    if (!access) return;
    let current = true;
    api(target)
      .then((d) => {
        if (current) show(d);
      })
      .catch((e) => {
        if (!current) return;
        show(null);
        if (["401", "403"].includes(e.message))
          load((old) => ({ ...old, user: null }));
        else error();
      });
    return () => {
      current = false;
    };
  }, [target, access]);
  async function login(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    try {
      wait(true);
      await api(sent ? "login" : "otp", fields);
      if (!sent) {
        set(true);
        say(
          t(
            "Check your email for the code.",
            "Consultez le code reçu par courriel.",
          ),
        );
        return;
      }
      const next = await api("public");
      if (!next.user) throw Error();
      load(next);
    } catch (e) {
      say(
        e.message === "429"
          ? t(
              "Too many attempts. Try later.",
              "Trop de tentatives. Réessayez plus tard.",
            )
          : t(
              "Sign-in failed. Check your email and code or request a new one.",
              "Connexion impossible. Vérifiez le courriel et le code ou demandez un nouveau code.",
            ),
      );
    } finally {
      wait(false);
    }
  }
  async function run(action, body) {
    try {
      const result = await api(action, body);
      if (result.url) {
        location.assign(result.url);
        return;
      }
      await reload();
      load(await api("public"));
      say(t("Saved", "Enregistré"));
      return true;
    } catch (e) {
      if (e.message === "409") {
        say(
          t(
            "Conflict. Refresh and check dates and stock.",
            "Conflit. Actualisez et vérifiez les dates et le stock.",
          ),
        );
        return;
      }
      if (["401", "403"].includes(e.message)) {
        show(null);
        load(await api("public"));
        return;
      }
      error();
    }
  }
  if (!user)
    return auth ? (
      <form onSubmit={login}>
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            readOnly={sent || pending}
            required
          />
        </label>
        {sent && (
          <label>
            Code
            <input
              name="token"
              inputMode="numeric"
              pattern="[0-9]{6,10}"
              autoComplete="one-time-code"
              required
            />
          </label>
        )}
        <button disabled={pending}>
          {sent
            ? t("Sign in", "Connexion")
            : t("Send sign-in code", "Envoyer le code de connexion")}
        </button>
        {sent && (
          <button
            disabled={pending}
            type="button"
            onClick={() => {
              set(false);
              say("");
            }}
          >
            {t("Use another email or resend", "Changer d’adresse ou renvoyer")}
          </button>
        )}
        <output>{msg}</output>
      </form>
    ) : (
      t(
        "Account access requires sandbox configuration.",
        "Accès au compte après configuration du mode test.",
      )
    );
  return (
    <>
      <button
        onClick={async () => {
          try {
            await api("logout", {});
          } catch {
            error();
            return;
          }
          show(null);
          load({});
          location.reload();
        }}
      >
        {t("Sign out", "Déconnexion")}
      </button>{" "}
      <a href={"#donate/" + item.id}>{t("Donate", "Faire un don")}</a>
      <output aria-live="polite">{msg}</output>
      {!access && (
        <p role="alert">
          {t(
            "Staff access required. Your account is still available.",
            "Accès réservé à l’équipe. Votre compte reste accessible.",
          )}{" "}
          <a href="#account">{t("Open my account", "Ouvrir mon compte")}</a>
        </p>
      )}
      {access &&
        data &&
        (admin ? (
          <Dashboard {...{ data, run, t, money, lang, user }} />
        ) : (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run("profile", {
                  displayName: e.target.elements.displayName.value,
                });
              }}
            >
              <label>
                {t("Profile name", "Nom du profil")}
                <input
                  name="displayName"
                  maxLength={80}
                  required
                  defaultValue={user.display_name}
                />
              </label>
              <button>{t("Save profile", "Enregistrer le profil")}</button>
            </form>
            <Orders {...{ data, t, lang, money, run }} />
            {allowed(user, "dashboard") && (
              <p>
                <a href="#admin">Administration</a>
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.target.elements;
                run("preferences", {
                  updates: f.updates.checked,
                  withdraw: f.withdraw.checked,
                  erase: f.erase.checked,
                });
              }}
            >
              <label>
                <input
                  type="checkbox"
                  name="updates"
                  defaultChecked={user.updates}
                />
                {t("Receive project updates", "Recevoir les actualités")}
              </label>
              <label>
                <input type="checkbox" name="withdraw" />
                {t("Remove my public names", "Retirer mes noms publics")}
              </label>
              <label>
                <input type="checkbox" name="erase" />
                {t("Request data erasure", "Demander l’effacement")}
              </label>
              <button>{t("Save preferences", "Enregistrer")}</button>
            </form>
            <Requests {...{ data, t, run }} />
            {data.documents.map((d) => (
              <button key={d.id} onClick={() => run("document", { id: d.id })}>
                {d.title} · PDF
              </button>
            ))}
            <h3>{t("Test payments", "Paiements de test")}</h3>
            {data.payments.map((p) => (
              <section key={p.id}>
                {p.campaign} · {money(p.amount - p.refunded)} ·{" "}
                {p.created.slice(0, 10)}
                <button
                  onClick={() =>
                    download(
                      p.id + ".txt",
                      [
                        "Faverton · TEST",
                        t(
                          "Payment confirmation · no tax receipt",
                          "Confirmation de paiement · aucun reçu fiscal",
                        ),
                        p.id,
                        p.created,
                        p.campaign,
                        money(p.amount),
                        t("Refunded", "Remboursé") + " " + money(p.refunded),
                      ].join("\n"),
                    )
                  }
                >
                  {t("Download confirmation", "Télécharger la confirmation")}
                </button>
                {p.active && (
                  <button onClick={() => run("portal", { id: p.donation })}>
                    {t("Manage subscription", "Gérer l’abonnement")}
                  </button>
                )}
              </section>
            ))}
          </>
        ))}
    </>
  );
}
function Dashboard({ data, run, t, money, lang, user }) {
  const [id, pick] = useState("farm");
  const selected = data.campaigns.find((c) => c.id === id);
  const c = selected?.content;
  const editor = ["admin", "editor"].includes(user.role);
  const sum = (a) => a.reduce((n, x) => n + x.amount - (x.refunded || 0), 0);
  function csv() {
    const list = data.payments;
    const keys = [
      "created",
      "id",
      "campaign",
      "frequency",
      "amount",
      "refunded",
    ];
    download(
      "faverton-test-eur-cents.csv",
      [
        keys.join(","),
        ...list.map((row) =>
          keys
            .map((k) => '"' + String(row[k]).replace(/"/g, '""') + '"')
            .join(","),
        ),
      ].join("\r\n"),
    );
  }
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    run("campaign", {
      id: f.id,
      en: f.en,
      fr: f.fr,
      description: { en: f.descEn, fr: f.descFr },
      update: { en: f.noteEn, fr: f.noteFr },
      image: f.image,
      ...(f.video ? { video: f.video } : {}),
      target: f.target ? Math.round(f.target * 100) : null,
      published: !!f.published,
    });
  }
  return (
    <div>
      <h2>Administration · TEST</h2>
      {data.profiles && <Management {...{ t, lang, data, run, user, money }} />}
      {data.payments && (
        <section>
          <h3>
            {t("Net funds", "Fonds nets")} · {money(sum(data.payments))}
          </h3>
          <p>
            {t("Active monthly commitments", "Engagements mensuels actifs")} ·{" "}
            {money(sum(data.recurring))}
          </p>
          <button onClick={csv}>CSV · EUR cents</button>
        </section>
      )}
      <label>
        {t("Campaign", "Campagne")}
        <select value={id} onChange={(e) => pick(e.target.value)}>
          {data.campaigns.map((x) => (
            <option key={x.id} value={x.id}>
              {x.content[lang]} · {money(x.raised)}
            </option>
          ))}
          {editor && <option value="">+ {t("New", "Nouvelle")}</option>}
        </select>
      </label>
      {editor && (
        <details>
          <summary>{t("Campaign editor", "Édition de campagne")}</summary>
          <form key={id} onSubmit={submit}>
            <label>
              ID
              <input
                name="id"
                required
                readOnly={!!id}
                defaultValue={id}
                pattern="[a-z][a-z0-9_\\-]*"
              />
            </label>
            {["en", "fr"].map((k) => (
              <fieldset key={k}>
                <legend>{k.toUpperCase()}</legend>
                <label>
                  {t("Title", "Titre")}
                  <input name={k} required defaultValue={c?.[k]} />
                </label>
                <label>
                  Description
                  <textarea
                    name={k === "en" ? "descEn" : "descFr"}
                    required
                    defaultValue={c?.description[k]}
                  />
                </label>
                <label>
                  {t("Milestones & updates", "Étapes et actualités")}
                  <textarea
                    name={k === "en" ? "noteEn" : "noteFr"}
                    required
                    defaultValue={c?.update?.[k]}
                  />
                </label>
              </fieldset>
            ))}
            <label>
              Image
              <input
                name="image"
                required
                defaultValue={c?.image || "/views/facilities/training.jpg"}
              />
            </label>
            <label>
              {t("Video", "Vidéo")}
              <input type="url" name="video" defaultValue={c?.video} />
            </label>
            <label>
              {t("Target (€)", "Objectif (€)")}
              <input
                type="number"
                step=".01"
                min=".01"
                name="target"
                defaultValue={selected?.target ? selected.target / 100 : ""}
              />
            </label>
            <label>
              <input
                type="checkbox"
                name="published"
                defaultChecked={selected?.published}
              />
              {t(
                "Publish verified test figures & updates",
                "Publier les chiffres de test vérifiés et les actualités",
              )}
            </label>
            <button>{t("Save campaign", "Enregistrer la campagne")}</button>
          </form>
        </details>
      )}
      {data.payments && id && (
        <details>
          <summary>
            {t("Allocation & payments", "Affectation et paiements")}
          </summary>
          {selected.allocations.map((a) => (
            <p key={a.id}>
              {money(a.amount)} · {a.note[lang]}
            </p>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.target.elements;
              run("allocation", {
                campaign: id,
                amount: Math.round(f.amount.value * 100),
                note: { en: f.en.value, fr: f.fr.value },
              });
            }}
          >
            <label>
              EUR
              <input
                type="number"
                name="amount"
                min=".01"
                step=".01"
                required
              />
            </label>
            <label>
              EN
              <input required name="en" />
            </label>
            <label>
              FR
              <input required name="fr" />
            </label>
            <button>{t("Record expenditure", "Enregistrer la dépense")}</button>
          </form>
          {data.payments
            .filter((p) => p.campaign === id)
            .map((p) => (
              <section key={p.id}>
                {p.created} · {p.frequency} · {p.id} ·{" "}
                {money(p.amount - p.refunded)}
                <button onClick={() => run("reconcile", { id: p.id })}>
                  {t("Reconcile", "Rapprocher")}
                </button>
                {!p.refunded && (
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          t(
                            "Refund this test payment?",
                            "Rembourser ce paiement test ?",
                          ),
                        )
                      )
                        run("refund", { id: p.id });
                    }}
                  >
                    {t("Refund", "Rembourser")}
                  </button>
                )}
              </section>
            ))}
        </details>
      )}
      {data.requests && <Requests {...{ data, t, run }} admin />}
      {data.observations && (
        <details>
          <summary>
            {t("Environmental readings", "Relevés environnementaux")}
          </summary>
          {data.observations.length === 0
            ? t("No recorded measurements.", "Aucune mesure enregistrée.")
            : data.observations.map((o) => (
                <p key={o.id}>
                  {o.node} · {o.measured} · {o.value} {o.metric} · {o.source}
                </p>
              ))}
        </details>
      )}
      {data.leads &&
        ["invest", "sponsor"].map((channel) => (
          <details key={channel}>
            <summary>
              {channel === "invest"
                ? t("Investors", "Investisseurs")
                : t("Sponsors", "Mécènes")}
            </summary>
            {data.leads
              .filter((l) => l.channel === channel)
              .map((l) => (
                <section key={l.id}>
                  {l.campaign} · {l.name} · {l.email} ·{" "}
                  {l.meeting && t("Meeting requested", "Rendez-vous demandé")}
                  <p>{l.message}</p>
                  <label>
                    {t("Status", "Statut")}
                    <select
                      value={l.status}
                      onChange={(e) =>
                        run("lead-status", { id: l.id, status: e.target.value })
                      }
                    >
                      <option value="new">{t("New", "Nouveau")}</option>
                      <option value="contacted">
                        {t("Contacted", "Contacté")}
                      </option>
                      <option value="closed">{t("Closed", "Clos")}</option>
                    </select>
                  </label>
                </section>
              ))}
          </details>
        ))}
      {["refunds", "failures", "events", "audit"].map(
        (k) =>
          data[k] && (
            <details key={k}>
              <summary>{k}</summary>
              {data[k].map((x) => (
                <p key={x.id}>
                  {Object.entries(x)
                    .map(([field, v]) => field + " · " + String(v))
                    .join(" / ")}
                </p>
              ))}
            </details>
          ),
      )}
    </div>
  );
}
function Requests({ t, data, run, admin }) {
  const options = {
    tiny: t("Tiny house", "Maisonnette"),
    yurts: t("Yurt", "Yourte"),
    herbs: t("Herbs", "Herbes"),
    teas: t("Herbal tea", "Tisane"),
    workshop: t("Workshop", "Atelier"),
    community: t("Community day", "Journée participative"),
  };
  const states = {
    pending: t("Pending", "En attente"),
    review: t("Under review", "En étude"),
    closed: t("Closed", "Fermé"),
  };
  return (
    <details>
      <summary>
        {t(
          "Stays, produce & community requests",
          "Demandes de séjours, produits et activités",
        )}
      </summary>
      {!admin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.target));
            run("request", { ...f, quantity: +f.quantity });
          }}
        >
          <p>
            {t(
              "Test inquiry only. Availability and prices are unconfirmed. No payment or reservation.",
              "Demande de test. Disponibilité et tarif à confirmer. Sans paiement ni réservation.",
            )}
          </p>
          <label>
            {t("Interest", "Intérêt")}
            <select name="item">
              {Object.entries(options).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Units or people", "Unités ou personnes")}
            <input
              type="number"
              required
              name="quantity"
              min="1"
              max="20"
              defaultValue="1"
            />
          </label>
          <label>
            Date
            <input
              type="date"
              name="requested"
              required
              min={new Date().toISOString().slice(0, 10)}
            />
          </label>
          <button>{t("Register interest", "Signaler mon intérêt")}</button>
        </form>
      )}
      {data.requests.map((r) => (
        <p key={r.id}>
          {options[r.item]} × {r.quantity} · {String(r.requested).slice(0, 10)}{" "}
          · {states[r.status]}
          {admin && r.status !== "closed" && (
            <button
              onClick={() =>
                run("review", {
                  id: r.id,
                  status: r.status === "pending" ? "review" : "closed",
                })
              }
            >
              {r.status === "pending"
                ? t("Review", "Examiner")
                : t("Close", "Clore")}
            </button>
          )}
        </p>
      ))}
    </details>
  );
}
function Confirmation({ t, money }) {
  const [p, show] = useState(null);
  useEffect(() => {
    let timer,
      active = true,
      count = 0;
    async function poll() {
      try {
        const receipt = sessionStorage.getItem("faverton-test");
        if (!receipt) return;
        const { payment } = await api("receipt", { receipt });
        if (!active) return;
        if (payment) show(payment);
        else if (++count < 8) timer = setTimeout(poll, 2500);
      } catch {}
    }
    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return p ? (
    <button
      onClick={() =>
        download(
          "faverton-test.txt",
          [
            "Faverton · TEST",
            t(
              "Payment confirmation · no tax receipt",
              "Confirmation de paiement · aucun reçu fiscal",
            ),
            p.campaign,
            p.created,
            money(p.amount),
            t("Refunded", "Remboursé") + " " + money(p.refunded),
          ].join("\n"),
        )
      }
    >
      {t(
        "Download guest confirmation",
        "Télécharger la confirmation sans compte",
      )}
    </button>
  ) : (
    <output>{t("Awaiting verification", "Vérification en attente")}</output>
  );
}
