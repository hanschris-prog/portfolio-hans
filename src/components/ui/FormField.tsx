import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { COUNTRY_CODES } from "../../data/countryCodes";

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

export function InputField({ label, id, ...props }: InputFieldProps) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="font-display text-sm font-semibold text-primary-500">{label}</span>
      <input
        id={id}
        className="h-12 w-full rounded-lg border border-primary-100 bg-white px-4 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:border-secondary-500 focus:outline-none"
        {...props}
      />
    </label>
  );
}

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export function TextareaField({ label, id, ...props }: TextareaFieldProps) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="font-display text-sm font-semibold text-primary-500">{label}</span>
      <textarea
        id={id}
        rows={4}
        className="w-full resize-none rounded-lg border border-primary-100 bg-white px-4 py-3.5 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:border-secondary-500 focus:outline-none"
        {...props}
      />
    </label>
  );
}

export function PhoneField({ id = "phone" }: { id?: string }) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="font-display text-sm font-semibold text-primary-500">N° de téléphone *</span>
      <div className="flex h-12 w-full items-center overflow-hidden rounded-lg border border-primary-100 bg-white">
        {/* Champ texte + <datalist> plutôt qu'un <select> : la personne peut taper le
            nom de son pays ou directement son indicatif et choisir dans les suggestions
            proposées par le navigateur, sans avoir à scroller une longue liste. */}
        <input
          type="text"
          name="phone_indicatif"
          list="country-dial-codes"
          defaultValue="+229"
          aria-label="Indicatif téléphonique du pays"
          placeholder="+229"
          className="h-full w-[92px] shrink-0 border-r border-primary-100 bg-white px-2 text-sm font-medium text-[#64748b] focus:outline-none"
        />
        <datalist id="country-dial-codes">
          {COUNTRY_CODES.map((country) => (
            <option key={`${country.name}-${country.dial}`} value={country.dial}>
              {country.name}
            </option>
          ))}
        </datalist>
        <input
          id={id}
          name="phone_numero"
          type="tel"
          required
          placeholder="Ex : 97000000"
          className="h-full w-full px-4 text-sm text-primary-900 placeholder:text-[#94a3b8] focus:outline-none"
        />
      </div>
    </label>
  );
}
