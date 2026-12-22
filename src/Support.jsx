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
  const [page, id] = hash.slice(1).split("/");
  const open = [
    "donate",
    "invest",
    "sponsor",
    "account",
    "admin",
    "thanks",
    "transparency",
  ].includes(page);
  const box = useRef();
  const lang = fr ? "fr" : "en",
    t = (a, b) => (fr ? b : a);
  useEffect(() => {
    const update = () => set(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    api("public")
      .then(load)
      .catch(() => load({}));
  }, [open]);
  useEffect(() => {
    if (open) {
      box.current.showModal();
      box.current.scrollTop = 0;
      box.current.querySelector("h2")?.focus();
    } else box.current.close();
  }, [hash]);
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
    account: t("My account", "Mon compte"),
  };
  const progress = (c) => (
    <div>
      {c.target && c.raised != null ? (
        <>
          <strong>
            {money(c.raised)} / {money(c.target)} ·{" "}
            {Math.floor((c.raised * 100) / c.target)}%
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
      <dialog ref={box} className="fund" onCancel={() => (location.hash = "")}>
        <div className="fundTop">
          <button onClick={() => (location.hash = "")}>← Faverton</button>
          <button onClick={() => setFr(!fr)}>
            {fr ? "English" : "Français"}
          </button>
        </div>
        {nav}
        {open && (
          <div className="fundGrid">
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
              <h3>{tabs[page]}</h3>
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
              {page === "thanks" && (
                <p>
                  {t(
                    "Checkout closed. Confirmation follows payment verification by email.",
                    "Paiement terminé. Une confirmation sera envoyée par courriel après vérification.",
                  )}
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
                    <a href={"#donate/" + c.id}>{tabs.donate}</a>
                  </section>
                ))}
              {["account", "admin"].includes(page) && (
                <Account {...{ info, t, lang, money, page }} />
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
  const [amount, change] = useState("25"),
    [publicName, show] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      const fields = Object.fromEntries(new FormData(e.target));
      const data = await api(gift ? "checkout" : "leads", {
        ...fields,
        lang,
        campaign: item.id,
        ...(gift
          ? {
              amount: Math.round(Number(amount) * 100),
              key: crypto.randomUUID(),
            }
          : { channel: page }),
      });
      if (gift) location.assign(data.url);
      else say(t("Request recorded.", "Demande enregistrée."));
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
          {publicName && (
            <label>
              {t("Public name", "Nom public")}
              <input name="name" required maxLength={60} />
            </label>
          )}
          <a href={"#account/" + item.id}>
            {info.user
              ? t("My account", "Mon compte")
              : t(
                  "Optional account for history",
                  "Compte facultatif pour l’historique",
                )}
          </a>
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
function Account({ t }) {
  return t("Account setup pending", "Configuration du compte en attente");
}
