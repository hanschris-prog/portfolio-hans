import { type FormEvent, useState } from "react";
import iconMail from "../assets/figma/icon-mail.svg";
import iconPhone from "../assets/figma/icon-phone.svg";
import iconMapPin from "../assets/figma/icon-map-pin.svg";
import waves1 from "../assets/figma/waves-1.svg";
import waves2 from "../assets/figma/waves-2.svg";
import sendIcon from "../assets/figma/send-icon.svg";
import { InputField, PhoneField, TextareaField } from "./ui/FormField";
import { GlowButton } from "./ui/GlowButton";

const CONTACT_INFO = [
  { icon: iconMail, label: "Email", value: "doshans.designer@yahoo.com" },
  { icon: iconPhone, label: "Téléphone", value: "+229 0166869870" },
  { icon: iconMapPin, label: "Adresse", value: "Cotonou, Bénin" },
];

export function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Pas de backend branché pour l'instant : on ouvre le client mail avec le
    // message pré-rempli. Remplace par Formspree/EmailJS/API perso si besoin.
    const subject = encodeURIComponent(`Nouveau message de ${name || "un visiteur"}`);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${CONTACT_INFO[0].value}?subject=${subject}&body=${body}`;
  }

  return (
    <section
      id="contact"
      className="bg-primary-900 px-6 py-16 md:px-10 md:py-16 lg:px-16 lg:py-20 xl:px-[170px] xl:py-[70px]"
    >
      <div className="mx-auto flex max-w-[1580px] flex-col items-stretch gap-12 rounded-[24px] bg-primary-50 p-8 md:p-12 lg:flex-row lg:gap-12 lg:p-12 xl:p-20">
        {/* colonne gauche — coordonnées (pas de fond propre, transparente sur le bloc clair) */}
        <div className="flex flex-1 flex-col justify-between gap-12 lg:flex-[1.4]">
          <div className="flex flex-col gap-4 text-[#1a2734]">
            <p className="font-display text-2xl font-bold md:text-[31px] md:leading-[40px]">
              Vous pouvez me joindre à travers le formulaire ci-contre.
            </p>
            <p className="text-base text-[#1a2734]/80">ou contactez-moi par email ou par téléphone</p>
          </div>

          <ul className="flex flex-col gap-6">
            {CONTACT_INFO.map((item) => (
              <li key={item.label} className="flex items-center gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary-400">
                  <img src={item.icon} alt="" className="size-5" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#1a2734] uppercase">{item.label}</span>
                  <span className="text-base font-bold text-primary-900">{item.value}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="hidden flex-col gap-3 sm:flex">
            <img src={waves1} alt="" className="h-5 w-[380px] max-w-full" />
            <img src={waves2} alt="" className="h-[15px] w-[340px] max-w-full" />
          </div>
        </div>

        {/* colonne droite — carte formulaire, seule élévation blanche du bloc */}
        <div className="w-full rounded-2xl bg-white p-6 shadow-[0px_12px_16px_rgba(27,77,77,0.03)] md:p-8 lg:max-w-[580px] lg:flex-1">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <InputField
              id="name"
              label="Nom et prénom(s)"
              placeholder="Ex : John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <InputField id="email" type="email" label="Email" placeholder="Ex : johndoe@example.com" required />
            <PhoneField />
            <InputField id="subject" label="Objet du message" placeholder="Ex : Collaboration, Devis, Préoccupation..." />
            <TextareaField
              id="message"
              label="Message"
              placeholder="Entrer votre message ici..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <GlowButton className="mx-auto mt-2" icon={<img src={sendIcon} alt="" className="size-4" />}>
              Envoyer
            </GlowButton>
          </form>
        </div>
      </div>
    </section>
  );
}
