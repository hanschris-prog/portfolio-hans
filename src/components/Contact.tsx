import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "./motion/SplitReveal";
import { type FormEvent, useRef, useState } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import iconMail from "../assets/figma/icon-mail.svg";
import iconPhone from "../assets/figma/icon-phone.svg";
import iconMapPin from "../assets/figma/icon-map-pin.svg";
import waves1 from "../assets/figma/waves-1.svg";
import waves2 from "../assets/figma/waves-2.svg";
import sendIcon from "../assets/figma/send-icon.svg";
import { InputField, PhoneField, TextareaField } from "./ui/FormField";
import { useContent, whatsappUrl } from "../data/content";
import { GlowButton } from "./ui/GlowButton";
import { FitWidth } from "./ui/FitWidth";

// Clé d'accès web3forms (app.web3forms.com) liée à l'email doshans.designer@yahoo.com.
// Elle est publique par conception : web3forms l'attend côté client, le hCaptcha ci-dessous
// protège contre le spam.
const WEB3FORMS_ACCESS_KEY = "d4ea14aa-2ec9-488e-b5e9-93d1a9492931";

// Clé publique hCaptcha imposée par web3forms pour son intégration "zero-config"
// sur le plan gratuit (documentée sur docs.web3forms.com) — ce n'est pas une clé
// à moi, elle est identique pour tous les comptes web3forms free.
const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

type SubmitStatus = "idle" | "sending" | "success" | "error" | "captcha-required";

export function Contact() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const { settings } = useContent();
  // Email et téléphone cliquables (mailto:/tel:), pour ouvrir directement l'app mail ou le
  // composeur sur mobile. L'adresse n'a pas de lien.
  const contactInfo: Array<{ icon: string; label: string; value: string; href?: string }> = [
    { icon: iconMail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { icon: iconPhone, label: "Téléphone", value: settings.phone, href: `tel:${settings.phone.replace(/[^+\d]/g, "")}` },
    { icon: iconMapPin, label: "Adresse", value: settings.address },
  ];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Empêche l'envoi tant que le hCaptcha n'est pas résolu : web3forms le
    // rejetterait de toute façon côté serveur, mais autant éviter l'aller-retour
    // réseau et donner un message clair plutôt qu'une "erreur" générique.
    if (!captchaToken) {
      setStatus("captcha-required");
      return;
    }

    setStatus("sending");

    // `e.currentTarget` redevient `null` après un `await` (comportement standard du DOM :
    // currentTarget n'est valide que pendant la répartition synchrone de l'événement) — on le
    // capture donc tout de suite pour pouvoir appeler `.reset()` dessus après l'envoi, sans quoi
    // ça lève une exception silencieuse et affiche "erreur" même quand l'email part correctement.
    const form = e.currentTarget;

    // web3forms ne répond en JSON que pour une requête Content-Type: application/json —
    // en multipart/FormData (l'ancien code), l'API renvoie une page HTML de succès ; le
    // `response.json()` ci-dessous échouait donc systématiquement, même avec une clé valide,
    // et tombait dans le catch → message d'erreur affiché à chaque envoi.
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    // Le sélecteur d'indicatif (PhoneField) envoie l'indicatif et le numéro dans deux
    // champs séparés ("phone_indicatif" / "phone_numero") pour que le visiteur puisse
    // choisir son propre pays ; on les recombine ici en un seul champ "phone" lisible
    // avant l'envoi à web3forms.
    const phoneIndicatif = payload.phone_indicatif;
    const phoneNumero = payload.phone_numero;
    delete payload.phone_indicatif;
    delete payload.phone_numero;
    if (phoneNumero) {
      payload.phone = `${phoneIndicatif} ${phoneNumero}`;
    }

    payload.access_key = WEB3FORMS_ACCESS_KEY;
    payload["h-captcha-response"] = captchaToken;

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (result.success) {
        // Copie du message dans l'espace d'administration (backend/). Sans incidence pour le
        // visiteur : l'e-mail est déjà parti, un échec ici ne change pas le message affiché.
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nom_complet: payload.nom_complet,
            email: payload.email,
            phone: payload.phone,
            objet: payload.objet,
            message: payload.message,
          }),
          keepalive: true,
        }).catch(() => {});
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      // Un token hCaptcha est à usage unique : on réinitialise le widget après
      // chaque tentative (succès ou échec) pour que la personne puisse renvoyer
      // le formulaire sans recharger toute la page.
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    }
  }

  return (
    <section
      id="contact"
      className="bg-primary-900 px-4 py-16 sm:px-6 md:px-10 md:py-16 lg:px-16 lg:py-20 xl:px-[170px] xl:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 100, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        className="mx-auto flex max-w-[1580px] flex-col items-stretch gap-12 rounded-[24px] bg-primary-50 p-4 sm:p-8 md:p-12 lg:flex-row lg:gap-12 lg:p-12 xl:p-20">
        {/* colonne gauche — coordonnées */}
        <div className="flex flex-1 flex-col justify-between gap-12 lg:flex-[1.4]">
          <div className="flex flex-col gap-4 text-[#1a2734]">
            <p className="font-display text-2xl font-bold md:text-[31px] md:leading-[40px]">
              Vous pouvez me joindre à travers le formulaire ci-contre.
            </p>
            <p className="text-base text-[#1a2734]/80">ou contactez-moi par email ou par téléphone</p>
          </div>

          <ul className="flex flex-col gap-6">
            {contactInfo.map((item) => (
              <li key={item.label} className="flex items-center gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary-400">
                  <img src={item.icon} alt="" className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col gap-1 break-all">
                  <span className="text-xs font-semibold text-[#1a2734] uppercase">{item.label}</span>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-base font-bold text-primary-900 underline-offset-2 hover:text-secondary-500 hover:underline"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="text-base font-bold text-primary-900">{item.value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div className="hidden flex-col gap-3 sm:flex">
            <img src={waves1} alt="" className="h-5 w-[380px] max-w-full" />
            <img src={waves2} alt="" className="h-[15px] w-[340px] max-w-full" />
          </div>
        </div>

        {/* colonne droite — formulaire */}
        <div className="w-full rounded-2xl bg-white p-4 sm:p-6 shadow-[0px_12px_16px_rgba(27,77,77,0.03)] md:p-8 lg:max-w-[580px] lg:flex-1">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <input type="hidden" name="subject" value="Nouveau message depuis le portfolio" />

            <InputField id="name" name="nom_complet" label="Nom et prénom(s)" placeholder="Ex : John Doe" required />
            <InputField id="email" name="email" type="email" label="Email" placeholder="Ex : johndoe@example.com" required />
            <PhoneField />
            <InputField id="objet" name="objet" label="Objet du message" placeholder="Ex : Collaboration, Devis, Préoccupation..." />
            <TextareaField id="message" name="message" label="Message" placeholder="Entrer votre message ici..." required />

            <FitWidth width={303} height={78}>
              <HCaptcha
                ref={captchaRef}
                sitekey={HCAPTCHA_SITE_KEY}
                reCaptchaCompat={false}
                onVerify={(token) => {
                  setCaptchaToken(token);
                  if (status === "captcha-required") setStatus("idle");
                }}
                onExpire={() => setCaptchaToken(null)}
              />
            </FitWidth>

            {/* Zone live toujours présente dans le DOM : les lecteurs d'écran annoncent le
                message (succès, captcha manquant, erreur) dès qu'il y apparaît. */}
            {/* empty:-mt-5 : vide, la zone compenserait sinon le gap-5 du formulaire et
                ajouterait un espace inutile au-dessus du bouton. */}
            <div role="status" aria-live="polite" className="empty:-mt-5">
              {status === "success" && (
                <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                  Message envoyé ! Je vous réponds dès que possible.
                </p>
              )}
              {status === "captcha-required" && (
                <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
                  Merci de valider le captcha ci-dessus avant d'envoyer le message.
                </p>
              )}
              {status === "error" && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  Une erreur est survenue, réessayez ou contactez-moi directement par email.
                </p>
              )}
            </div>

            <GlowButton
              type="submit"
              disabled={status === "sending"}
              className="mx-auto mt-2"
              icon={<img src={sendIcon} alt="" className="size-4" />}
            >
              {status === "sending" ? "Envoi..." : "Envoyer"}
            </GlowButton>
          </form>

          <p className="mt-4 text-center text-xs text-primary-400">
            ou{" "}
            <a
              href={`${whatsappUrl(settings.whatsapp)}?text=${encodeURIComponent(
                "Bonjour Hans, je vous contacte depuis votre portfolio.",
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-secondary-500 underline-offset-2 hover:underline"
            >
              contactez-moi directement sur WhatsApp
            </a>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
